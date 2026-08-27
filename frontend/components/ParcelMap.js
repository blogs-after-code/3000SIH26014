import { useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import api from '../lib/api';

// Free OSM raster basemap — no API key needed. Fine for a prototype/demo;
// swap for a proper tile provider (MapTiler, etc.) before any real deployment,
// per OpenStreetMap's tile usage policy.
const OSM_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
};

// Computes a [minX, minY, maxX, maxY] bounding box from a GeoJSON FeatureCollection
// of polygons, without pulling in a turf dependency.
function bboxOf(featureCollection) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const feature of featureCollection.features) {
    const rings = feature.geometry.type === 'Polygon' ? feature.geometry.coordinates : [];
    for (const ring of rings) {
      for (const [x, y] of ring) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  return minX === Infinity ? null : [minX, minY, maxX, maxY];
}

export default function ParcelMap({ query }) {
  const router = useRouter();
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    mapRef.current = new maplibregl.Map({
      container: containerRef.current,
      style: OSM_STYLE,
      center: [83.0, 25.31], // Varanasi
      zoom: 11,
    });
    mapRef.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    let cancelled = false;

    function loadParcels() {
      api
        .get('/parcels/geojson', { params: query ? { query } : {} })
        .then((res) => {
          if (cancelled) return;
          const data = res.data;

          if (map.getSource('parcels')) {
            map.getSource('parcels').setData(data);
          } else {
            map.addSource('parcels', { type: 'geojson', data });
            map.addLayer({
              id: 'parcels-fill',
              type: 'fill',
              source: 'parcels',
              paint: { 'fill-color': '#c97a1a', 'fill-opacity': 0.28 },
            });
            map.addLayer({
              id: 'parcels-outline',
              type: 'line',
              source: 'parcels',
              paint: { 'line-color': '#a8630f', 'line-width': 2 },
            });

            map.on('click', 'parcels-fill', (e) => {
              const ulpin = e.features?.[0]?.properties?.ulpin;
              if (ulpin) router.push(`/parcel/${ulpin}`);
            });
            map.on('mouseenter', 'parcels-fill', () => {
              map.getCanvas().style.cursor = 'pointer';
            });
            map.on('mouseleave', 'parcels-fill', () => {
              map.getCanvas().style.cursor = '';
            });
          }

          const bbox = bboxOf(data);
          if (bbox) {
            map.fitBounds(
              [[bbox[0], bbox[1]], [bbox[2], bbox[3]]],
              { padding: 40, maxZoom: 16, duration: 500 }
            );
          }
        })
        .catch(console.error);
    }

    if (map.isStyleLoaded()) loadParcels();
    else map.once('load', loadParcels);

    return () => {
      cancelled = true;
    };
  }, [query, router]);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: 420, borderRadius: 0, border: '1px solid var(--slate-light)', overflow: 'hidden', marginBottom: 24 }}
    />
  );
}
