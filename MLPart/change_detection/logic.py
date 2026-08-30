"""
change_detection/logic.py — Satellite change-detection core logic.
(Same pipeline as before, just moved into its own subfolder and now using
the shared db.get_connection() helper instead of its own connection code.)
"""
from dataclasses import dataclass, field

import numpy as np
import rasterio
from rasterio.mask import mask as rio_mask
from rasterio.warp import transform_geom
import pystac_client
import planetary_computer

from db import get_connection

STAC_API_URL = "https://planetarycomputer.microsoft.com/api/stac/v1"
COLLECTION = "sentinel-2-l2a"

NDVI_LOSS_THRESHOLD = -0.15
NDBI_GAIN_THRESHOLD = 0.10
MIN_CHANGED_PIXEL_FRACTION = 0.05


@dataclass
class SceneResult:
    date: str
    ndvi: np.ndarray
    ndbi: np.ndarray
    valid_mask: np.ndarray


@dataclass
class ChangeReport:
    ulpin: str
    before_date: str
    after_date: str
    vegetation_loss_pct: float
    built_up_gain_pct: float
    flags: list = field(default_factory=list)
    summary: str = ""


def get_parcel_geometry(ulpin: str) -> dict:
    """Fetch the parcel polygon as GeoJSON (EPSG:4326) from Postgres."""
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT ST_AsGeoJSON(geom) AS geojson FROM parcels WHERE ulpin = %s", (ulpin,))
        row = cur.fetchone()
        if not row or row["geojson"] is None:
            raise ValueError(f"No geometry found for parcel {ulpin}")
        import json
        return json.loads(row["geojson"])
    finally:
        conn.close()


def _search_best_scene(catalog, geojson_geom: dict, start: str, end: str, max_cloud: int = 20):
    search = catalog.search(
        collections=[COLLECTION],
        intersects=geojson_geom,
        datetime=f"{start}/{end}",
        query={"eo:cloud_cover": {"lt": max_cloud}},
    )
    items = list(search.items())
    if not items:
        search = catalog.search(collections=[COLLECTION], intersects=geojson_geom, datetime=f"{start}/{end}")
        items = list(search.items())
    if not items:
        return None
    items.sort(key=lambda it: it.properties.get("eo:cloud_cover", 100))
    return planetary_computer.sign(items[0])


def _read_clipped_band(asset_href: str, geojson_geom: dict) -> np.ndarray:
    with rasterio.open(asset_href) as src:
        geom_in_raster_crs = transform_geom("EPSG:4326", src.crs, geojson_geom)
        out_image, _ = rio_mask(src, [geom_in_raster_crs], crop=True, filled=True, nodata=0)
    return out_image[0].astype("float32")


def _resize_nearest(arr: np.ndarray, target_shape: tuple) -> np.ndarray:
    row_idx = np.linspace(0, arr.shape[0] - 1, target_shape[0]).astype(int)
    col_idx = np.linspace(0, arr.shape[1] - 1, target_shape[1]).astype(int)
    return arr[row_idx][:, col_idx]


def _load_scene_indices(item, geojson_geom: dict, target_date: str) -> SceneResult:
    red = _read_clipped_band(item.assets["B04"].href, geojson_geom)
    nir = _read_clipped_band(item.assets["B08"].href, geojson_geom)
    swir = _read_clipped_band(item.assets["B11"].href, geojson_geom)
    scl = _read_clipped_band(item.assets["SCL"].href, geojson_geom)

    if swir.shape != red.shape:
        swir = _resize_nearest(swir, red.shape)
    if scl.shape != red.shape:
        scl = _resize_nearest(scl, red.shape)

    eps = 1e-6
    ndvi = (nir - red) / (nir + red + eps)
    ndbi = (swir - nir) / (swir + nir + eps)
    valid_mask = ~np.isin(scl, [0, 3, 8, 9, 10])  # exclude nodata/shadow/cloud/cirrus

    return SceneResult(date=target_date, ndvi=ndvi, ndbi=ndbi, valid_mask=valid_mask)


def analyze_parcel(
    ulpin: str,
    before_start: str,
    before_end: str,
    after_start: str,
    after_end: str,
    max_cloud: int = 20,
) -> ChangeReport:
    geom = get_parcel_geometry(ulpin)
    catalog = pystac_client.Client.open(STAC_API_URL)

    before_item = _search_best_scene(catalog, geom, before_start, before_end, max_cloud)
    if before_item is None:
        raise RuntimeError(f"No usable Sentinel-2 scene found for {before_start}..{before_end}")

    after_item = _search_best_scene(catalog, geom, after_start, after_end, max_cloud)
    if after_item is None:
        raise RuntimeError(f"No usable Sentinel-2 scene found for {after_start}..{after_end}")

    before = _load_scene_indices(before_item, geom, before_item.properties["datetime"][:10])
    after = _load_scene_indices(after_item, geom, after_item.properties["datetime"][:10])

    common_valid = before.valid_mask & after.valid_mask
    total_valid = int(common_valid.sum())
    if total_valid == 0:
        raise RuntimeError("No cloud-free overlapping pixels between the two dates — try wider date ranges")

    ndvi_diff = after.ndvi - before.ndvi
    ndbi_diff = after.ndbi - before.ndbi

    veg_loss_pixels = int(np.sum((ndvi_diff < NDVI_LOSS_THRESHOLD) & common_valid))
    built_gain_pixels = int(np.sum((ndbi_diff > NDBI_GAIN_THRESHOLD) & common_valid))

    veg_loss_pct = round(100 * veg_loss_pixels / total_valid, 2)
    built_gain_pct = round(100 * built_gain_pixels / total_valid, 2)

    flags = []
    if veg_loss_pct >= MIN_CHANGED_PIXEL_FRACTION * 100:
        flags.append("vegetation_loss")
    if built_gain_pct >= MIN_CHANGED_PIXEL_FRACTION * 100:
        flags.append("new_construction_suspected")
    if not flags:
        flags.append("no_significant_change")

    summary_parts = []
    if "vegetation_loss" in flags:
        summary_parts.append(f"{veg_loss_pct}% of the parcel shows vegetation loss")
    if "new_construction_suspected" in flags:
        summary_parts.append(f"{built_gain_pct}% shows a rise in built-up surface")
    if flags == ["no_significant_change"]:
        summary_parts.append("no significant land-cover change detected")
    summary = "; ".join(summary_parts) + f" between {before.date} and {after.date}."

    return ChangeReport(
        ulpin=ulpin,
        before_date=before.date,
        after_date=after.date,
        vegetation_loss_pct=veg_loss_pct,
        built_up_gain_pct=built_gain_pct,
        flags=flags,
        summary=summary,
    )