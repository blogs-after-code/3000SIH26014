const pool = require('./db');

/**
 * Raw Tamil Nadu land records, in TN's own format/terminology —
 * deliberately different from Uttar Pradesh's format (see docs/metadata-mapping.md).
 * This simulates what a real state ingestion feed would look like before normalization.
 */
const rawTNRecords = [
  {
    patta_number: 'TN-CHN-8821',
    taluk: 'Sholinganallur',
    extent_in_cents: 29.5,
    patta_holder: 'Lakshmi Narayanan',
    patta_type: 'single',
    land_classification: 'natham',
    master_plan_ref: 'CMDA-MP-2026-SHO-4',
    kist_status: 'paid',
    kist_last_paid: '2026-03-15',
    assessed_value: 1450000,
    doc_regn_type: 'sale_deed',
    doc_regn_date: '2025-09-02',
    doc_regn_parties: 'R. Venkatesan → Lakshmi Narayanan',
    doc_regn_no: 'TN-REG-SHO-2025-2210',
    planning_permit_status: 'granted',
    planning_permit_date: '2025-10-14',
    planning_permit_no: 'CMDA-BP-2025-6602',
    loan_status: 'nil',
    loan_bank: null,
    litigation_status: 'nil',
    litigation_ref: null,
    kudimaramathu_water: true,
    tangedco_power: true,
    ugd_sewerage: true,
    // approx coords near Sholinganallur, Chennai
    coords: [
      [80.22, 12.9, 80.221, 12.9, 80.221, 12.901, 80.22, 12.901, 80.22, 12.9],
    ],
  },
  {
    patta_number: 'TN-CHN-8822',
    taluk: 'Sholinganallur',
    extent_in_cents: 55.0,
    patta_holder: 'Murugan S',
    patta_type: 'joint',
    land_classification: 'nanjai',
    master_plan_ref: 'CMDA-MP-2026-SHO-7',
    kist_status: 'arrears',
    kist_last_paid: '2024-11-01',
    assessed_value: 610000,
    doc_regn_type: 'partition_deed',
    doc_regn_date: '2022-05-19',
    doc_regn_parties: 'Late S. Murugesan → Murugan S & family',
    doc_regn_no: 'TN-REG-SHO-2022-0847',
    planning_permit_status: 'not_applicable',
    planning_permit_date: null,
    planning_permit_no: null,
    loan_status: 'active',
    loan_bank: 'Indian Bank',
    litigation_status: 'active',
    litigation_ref: 'Civil Suit No. 214/2024, Chengalpattu District Court',
    kudimaramathu_water: true,
    tangedco_power: false,
    ugd_sewerage: false,
    coords: [
      [80.225, 12.905, 80.226, 12.905, 80.226, 12.906, 80.225, 12.906, 80.225, 12.905],
    ],
  },
];

const CENT_TO_SQM = 40.47;

const LAND_USE_MAP = {
  nanjai: 'agricultural',
  punjai: 'agricultural',
  natham: 'residential',
};

const OWNERSHIP_MAP = {
  single: 'individual',
  joint: 'joint',
};

const TAX_STATUS_MAP = {
  paid: 'paid',
  arrears: 'overdue',
};

/** Transforms one raw TN record into rows matching the canonical schema. */
function mapTNRecord(raw) {
  const flat = raw.coords[0];
  const points = [];
  for (let i = 0; i < flat.length; i += 2) points.push(`${flat[i]} ${flat[i + 1]}`);
  const wkt = `POLYGON((${points.join(', ')}))`;

  return {
    parcel: {
      ulpin: raw.patta_number,
      district: raw.taluk,
      state: 'Tamil Nadu',
      area: +(raw.extent_in_cents * CENT_TO_SQM).toFixed(2),
      wkt,
    },
    ror: {
      owner_name: raw.patta_holder,
      ownership_type: OWNERSHIP_MAP[raw.patta_type] || raw.patta_type,
      share: raw.patta_type === 'joint' ? 'joint' : '100%',
    },
    zoning: {
      land_use_type: LAND_USE_MAP[raw.land_classification] || raw.land_classification,
      master_plan_ref: raw.master_plan_ref,
    },
    tax: {
      assessed_value: raw.assessed_value,
      tax_status: TAX_STATUS_MAP[raw.kist_status] || raw.kist_status,
      last_paid: raw.kist_last_paid,
    },
    registration: {
      transaction_type: raw.doc_regn_type,
      transaction_date: raw.doc_regn_date,
      parties: raw.doc_regn_parties,
      doc_ref: raw.doc_regn_no,
    },
    building: {
      status: raw.planning_permit_status === 'granted' ? 'approved' : raw.planning_permit_status,
      approval_date: raw.planning_permit_date,
      doc_ref: raw.planning_permit_no,
    },
    encumbrance: {
      status: raw.loan_status === 'nil' ? 'none' : 'mortgaged',
      lender: raw.loan_bank,
      details: raw.loan_status === 'active' ? 'Active loan against this parcel' : null,
    },
    dispute: {
      status: raw.litigation_status === 'nil' ? 'none' : 'active',
      case_ref: raw.litigation_ref,
      details: raw.litigation_status === 'active' ? 'Ongoing litigation' : null,
    },
    utilities: {
      water: raw.kudimaramathu_water,
      electricity: raw.tangedco_power,
      sewerage: raw.ugd_sewerage,
    },
  };
}

async function seedTN() {
  for (const raw of rawTNRecords) {
    const mapped = mapTNRecord(raw);

    await pool.query(
      `INSERT INTO parcels (ulpin, district, state, area, geom)
       VALUES ($1, $2, $3, $4, ST_GeomFromText($5, 4326))
       ON CONFLICT (ulpin) DO NOTHING`,
      [mapped.parcel.ulpin, mapped.parcel.district, mapped.parcel.state, mapped.parcel.area, mapped.parcel.wkt]
    );

    await pool.query(
      `INSERT INTO ror (parcel_ulpin, owner_name, ownership_type, share) VALUES ($1, $2, $3, $4)`,
      [mapped.parcel.ulpin, mapped.ror.owner_name, mapped.ror.ownership_type, mapped.ror.share]
    );

    await pool.query(
      `INSERT INTO zoning_info (parcel_ulpin, land_use_type, master_plan_ref) VALUES ($1, $2, $3)`,
      [mapped.parcel.ulpin, mapped.zoning.land_use_type, mapped.zoning.master_plan_ref]
    );

    await pool.query(
      `INSERT INTO tax_records (parcel_ulpin, assessed_value, tax_status, last_paid) VALUES ($1, $2, $3, $4)`,
      [mapped.parcel.ulpin, mapped.tax.assessed_value, mapped.tax.tax_status, mapped.tax.last_paid]
    );

    await pool.query(
      `INSERT INTO registration (parcel_ulpin, transaction_type, transaction_date, parties, doc_ref) VALUES ($1, $2, $3, $4, $5)`,
      [mapped.parcel.ulpin, mapped.registration.transaction_type, mapped.registration.transaction_date, mapped.registration.parties, mapped.registration.doc_ref]
    );

    await pool.query(
      `INSERT INTO building_permissions (parcel_ulpin, status, approval_date, doc_ref) VALUES ($1, $2, $3, $4)`,
      [mapped.parcel.ulpin, mapped.building.status, mapped.building.approval_date, mapped.building.doc_ref]
    );

    await pool.query(
      `INSERT INTO encumbrance (parcel_ulpin, status, lender, details) VALUES ($1, $2, $3, $4)`,
      [mapped.parcel.ulpin, mapped.encumbrance.status, mapped.encumbrance.lender, mapped.encumbrance.details]
    );

    await pool.query(
      `INSERT INTO disputes (parcel_ulpin, status, case_ref, details) VALUES ($1, $2, $3, $4)`,
      [mapped.parcel.ulpin, mapped.dispute.status, mapped.dispute.case_ref, mapped.dispute.details]
    );

    await pool.query(
      `INSERT INTO utilities (parcel_ulpin, water, electricity, sewerage) VALUES ($1, $2, $3, $4)`,
      [mapped.parcel.ulpin, mapped.utilities.water, mapped.utilities.electricity, mapped.utilities.sewerage]
    );

    console.log(`Mapped + inserted ${raw.patta_number} (${raw.taluk}, TN)`);
  }

  console.log('Tamil Nadu seed complete — same canonical tables as UP, different source format.');
  process.exit(0);
}

seedTN().catch((err) => {
  console.error(err);
  process.exit(1);
});
