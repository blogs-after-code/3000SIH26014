const bcrypt = require('bcryptjs');
const pool = require('./db');

// 10 UP parcels spread across districts, with deliberately varied statuses
// (paid/pending/overdue tax, mortgaged/clear encumbrance, active/none disputes,
// approved/pending/rejected building permissions, joint/individual ownership)
// so the dashboard, analytics, and search results all have something real to
// show instead of one uniform "everything is fine" case. Same shape as the
// TN feed in seed-tn.js — this is what a real state-government CSV export
// would map onto once it goes through the normalizer described in
// docs/metadata-mapping.md.
const parcels = [
  {
    ulpin: 'UP-VAR-0001', district: 'Varanasi', state: 'Uttar Pradesh', area: 1200,
    poly: '83.00 25.30, 83.01 25.30, 83.01 25.31, 83.00 25.31, 83.00 25.30',
    owner: 'Ram Prasad', ownershipType: 'individual', share: '100%',
    landUse: 'residential', masterPlan: 'MP-2031-VAR-12',
    txnType: 'sale', txnDate: '2025-06-12', parties: 'Mahesh Kumar → Ram Prasad', regDoc: 'REG-VAR-2025-4471',
    bpStatus: 'approved', bpDate: '2025-07-20', bpDoc: 'BP-VAR-2025-0891',
    encStatus: 'none', lender: null, encDetails: null,
    disputeStatus: 'none', caseRef: null, disputeDetails: null,
    water: true, electricity: true, sewerage: true,
    assessedValue: 850000, taxStatus: 'paid', lastPaid: '2026-04-01',
  },
  {
    ulpin: 'UP-VAR-0002', district: 'Varanasi', state: 'Uttar Pradesh', area: 800,
    poly: '83.02 25.32, 83.03 25.32, 83.03 25.33, 83.02 25.33, 83.02 25.32',
    owner: 'Sunita Devi', ownershipType: 'individual', share: '100%',
    landUse: 'agricultural', masterPlan: 'MP-2031-VAR-07',
    txnType: 'inheritance', txnDate: '2024-02-03', parties: 'Late Gopal Devi → Sunita Devi', regDoc: 'REG-VAR-2024-1183',
    bpStatus: 'not_applicable', bpDate: null, bpDoc: null,
    encStatus: 'mortgaged', lender: 'State Bank of India', encDetails: 'Agricultural loan, sanctioned 2023',
    disputeStatus: 'none', caseRef: null, disputeDetails: null,
    water: true, electricity: true, sewerage: false,
    assessedValue: 320000, taxStatus: 'pending', lastPaid: '2025-04-01',
  },
  {
    ulpin: 'UP-LKO-0014', district: 'Lucknow', state: 'Uttar Pradesh', area: 2450,
    poly: '80.94 26.84, 80.95 26.84, 80.95 26.85, 80.94 26.85, 80.94 26.84',
    owner: 'Anjali Verma', ownershipType: 'individual', share: '100%',
    landUse: 'commercial', masterPlan: 'MP-2031-LKO-19',
    txnType: 'sale', txnDate: '2023-11-08', parties: 'Deepak Traders Pvt Ltd → Anjali Verma', regDoc: 'REG-LKO-2023-8820',
    bpStatus: 'approved', bpDate: '2023-12-01', bpDoc: 'BP-LKO-2023-1150',
    encStatus: 'none', lender: null, encDetails: null,
    disputeStatus: 'active', caseRef: 'CASE-LKO-2025-0092', disputeDetails: 'Boundary dispute with adjoining plot UP-LKO-0015, filed by neighbouring owner',
    water: true, electricity: true, sewerage: true,
    assessedValue: 4200000, taxStatus: 'paid', lastPaid: '2026-03-15',
  },
  {
    ulpin: 'UP-LKO-0015', district: 'Lucknow', state: 'Uttar Pradesh', area: 1800,
    poly: '80.95 26.84, 80.96 26.84, 80.96 26.85, 80.95 26.85, 80.95 26.84',
    owner: 'Farhan Ali & Nasreen Ali', ownershipType: 'joint', share: '50% / 50%',
    landUse: 'residential', masterPlan: 'MP-2031-LKO-19',
    txnType: 'gift', txnDate: '2021-05-30', parties: 'Iqbal Ali → Farhan Ali & Nasreen Ali', regDoc: 'REG-LKO-2021-3345',
    bpStatus: 'pending', bpDate: null, bpDoc: null,
    encStatus: 'none', lender: null, encDetails: null,
    disputeStatus: 'active', caseRef: 'CASE-LKO-2025-0092', disputeDetails: 'Boundary dispute with adjoining plot UP-LKO-0014',
    water: true, electricity: true, sewerage: true,
    assessedValue: 2650000, taxStatus: 'overdue', lastPaid: '2023-04-01',
  },
  {
    ulpin: 'UP-KNP-0031', district: 'Kanpur Nagar', state: 'Uttar Pradesh', area: 950,
    poly: '80.34 26.46, 80.35 26.46, 80.35 26.47, 80.34 26.47, 80.34 26.46',
    owner: 'Vikram Singh Chauhan', ownershipType: 'individual', share: '100%',
    landUse: 'industrial', masterPlan: 'MP-2031-KNP-04',
    txnType: 'sale', txnDate: '2022-08-19', parties: 'UP State Industrial Corp → Vikram Singh Chauhan', regDoc: 'REG-KNP-2022-5567',
    bpStatus: 'approved', bpDate: '2022-09-30', bpDoc: 'BP-KNP-2022-0410',
    encStatus: 'mortgaged', lender: 'Punjab National Bank', encDetails: 'Term loan for factory construction, sanctioned 2022',
    disputeStatus: 'none', caseRef: null, disputeDetails: null,
    water: true, electricity: true, sewerage: false,
    assessedValue: 1900000, taxStatus: 'paid', lastPaid: '2026-01-10',
  },
  {
    ulpin: 'UP-GKP-0006', district: 'Gorakhpur', state: 'Uttar Pradesh', area: 1350,
    poly: '83.36 26.75, 83.37 26.75, 83.37 26.76, 83.36 26.76, 83.36 26.75',
    owner: 'Meera Yadav', ownershipType: 'individual', share: '100%',
    landUse: 'residential', masterPlan: 'MP-2031-GKP-02',
    txnType: 'sale', txnDate: '2025-01-22', parties: 'Rajesh Yadav → Meera Yadav', regDoc: 'REG-GKP-2025-1102',
    bpStatus: 'rejected', bpDate: '2025-03-05', bpDoc: 'BP-GKP-2025-0077',
    encStatus: 'none', lender: null, encDetails: null,
    disputeStatus: 'none', caseRef: null, disputeDetails: null,
    water: true, electricity: false, sewerage: false,
    assessedValue: 610000, taxStatus: 'pending', lastPaid: '2024-04-01',
  },
  {
    ulpin: 'UP-PRG-0028', district: 'Prayagraj', state: 'Uttar Pradesh', area: 3100,
    poly: '81.83 25.44, 81.84 25.44, 81.84 25.45, 81.83 25.45, 81.83 25.44',
    owner: 'Trust: Sangam Educational Society', ownershipType: 'trust', share: '100%',
    landUse: 'institutional', masterPlan: 'MP-2031-PRG-11',
    txnType: 'sale', txnDate: '2019-06-14', parties: 'Uttar Pradesh Awas Vikas Parishad → Sangam Educational Society', regDoc: 'REG-PRG-2019-2290',
    bpStatus: 'approved', bpDate: '2019-08-01', bpDoc: 'BP-PRG-2019-0334',
    encStatus: 'none', lender: null, encDetails: null,
    disputeStatus: 'none', caseRef: null, disputeDetails: null,
    water: true, electricity: true, sewerage: true,
    assessedValue: 7800000, taxStatus: 'paid', lastPaid: '2026-02-01',
  },
  {
    ulpin: 'UP-AGR-0042', district: 'Agra', state: 'Uttar Pradesh', area: 700,
    poly: '78.00 27.17, 78.01 27.17, 78.01 27.18, 78.00 27.18, 78.00 27.17',
    owner: 'Shabana Khan', ownershipType: 'individual', share: '100%',
    landUse: 'residential', masterPlan: 'MP-2031-AGR-08',
    txnType: 'inheritance', txnDate: '2020-10-02', parties: 'Late Yusuf Khan → Shabana Khan', regDoc: 'REG-AGR-2020-6631',
    bpStatus: 'not_applicable', bpDate: null, bpDoc: null,
    encStatus: 'none', lender: null, encDetails: null,
    disputeStatus: 'active', caseRef: 'CASE-AGR-2024-0511', disputeDetails: 'Succession dispute among legal heirs, pending civil court hearing',
    water: true, electricity: true, sewerage: true,
    assessedValue: 480000, taxStatus: 'overdue', lastPaid: '2022-04-01',
  },
  {
    ulpin: 'UP-NDA-0059', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', area: 5200,
    poly: '77.32 28.53, 77.33 28.53, 77.33 28.54, 77.32 28.54, 77.32 28.53',
    owner: 'Skyline Realty LLP', ownershipType: 'company', share: '100%',
    landUse: 'commercial', masterPlan: 'MP-2031-NDA-01',
    txnType: 'sale', txnDate: '2024-04-11', parties: 'Noida Authority → Skyline Realty LLP', regDoc: 'REG-NDA-2024-9012',
    bpStatus: 'approved', bpDate: '2024-06-20', bpDoc: 'BP-NDA-2024-2245',
    encStatus: 'mortgaged', lender: 'HDFC Bank', encDetails: 'Construction finance, sanctioned 2024',
    disputeStatus: 'none', caseRef: null, disputeDetails: null,
    water: true, electricity: true, sewerage: true,
    assessedValue: 21500000, taxStatus: 'paid', lastPaid: '2026-04-05',
  },
  {
    ulpin: 'UP-JHS-0003', district: 'Jhansi', state: 'Uttar Pradesh', area: 1600,
    poly: '78.57 25.44, 78.58 25.44, 78.58 25.45, 78.57 25.45, 78.57 25.44',
    owner: 'Om Prakash Tiwari', ownershipType: 'individual', share: '100%',
    landUse: 'agricultural', masterPlan: 'MP-2031-JHS-05',
    txnType: 'sale', txnDate: '2018-03-27', parties: 'Bundelkhand Land Cooperative → Om Prakash Tiwari', regDoc: 'REG-JHS-2018-1187',
    bpStatus: 'not_applicable', bpDate: null, bpDoc: null,
    encStatus: 'none', lender: null, encDetails: null,
    disputeStatus: 'none', caseRef: null, disputeDetails: null,
    water: false, electricity: true, sewerage: false,
    assessedValue: 275000, taxStatus: 'pending', lastPaid: '2025-04-01',
  },
];

// Demo login accounts for the judging round — one per role, so evaluators
// can switch perspectives without signing up manually.
const demoUsers = [
  { name: 'Ram Prasad', email: 'citizen.demo@bhoomigrid.gov.in', password: 'Demo@1234', role: 'citizen', department: null },
  { name: 'Anjali Verma', email: 'official.demo@bhoomigrid.gov.in', password: 'Demo@1234', role: 'official', department: 'Revenue Department, Lucknow' },
  { name: 'Admin User', email: 'admin.demo@bhoomigrid.gov.in', password: 'Demo@1234', role: 'admin', department: 'State Land Records Directorate' },
];

// A spread of service requests in every status the analytics dashboard
// tracks (pending/approved/rejected/resolved), against the citizen demo user.
const serviceRequests = [
  { ulpin: 'UP-VAR-0001', type: 'mutation', status: 'resolved' },
  { ulpin: 'UP-VAR-0002', type: 'encumbrance_clearance', status: 'pending' },
  { ulpin: 'UP-LKO-0015', type: 'building_permission', status: 'pending' },
  { ulpin: 'UP-KNP-0031', type: 'tax_reassessment', status: 'approved' },
  { ulpin: 'UP-GKP-0006', type: 'building_permission', status: 'rejected' },
  { ulpin: 'UP-AGR-0042', type: 'dispute_status_check', status: 'pending' },
  { ulpin: 'UP-NDA-0059', type: 'ownership_transfer', status: 'resolved' },
];

async function seed() {
  for (const p of parcels) {
    await pool.query(
      `INSERT INTO parcels (ulpin, district, state, area, geom) VALUES
       ($1, $2, $3, $4, ST_GeomFromText($5, 4326))
       ON CONFLICT (ulpin) DO NOTHING`,
      [p.ulpin, p.district, p.state, p.area, `POLYGON((${p.poly}))`]
    );

    await pool.query(
      `INSERT INTO ror (parcel_ulpin, owner_name, ownership_type, share) VALUES ($1, $2, $3, $4)`,
      [p.ulpin, p.owner, p.ownershipType, p.share]
    );

    await pool.query(
      `INSERT INTO zoning_info (parcel_ulpin, land_use_type, master_plan_ref) VALUES ($1, $2, $3)`,
      [p.ulpin, p.landUse, p.masterPlan]
    );

    await pool.query(
      `INSERT INTO registration (parcel_ulpin, transaction_type, transaction_date, parties, doc_ref) VALUES ($1, $2, $3, $4, $5)`,
      [p.ulpin, p.txnType, p.txnDate, p.parties, p.regDoc]
    );

    await pool.query(
      `INSERT INTO building_permissions (parcel_ulpin, status, approval_date, doc_ref) VALUES ($1, $2, $3, $4)`,
      [p.ulpin, p.bpStatus, p.bpDate, p.bpDoc]
    );

    await pool.query(
      `INSERT INTO encumbrance (parcel_ulpin, status, lender, details) VALUES ($1, $2, $3, $4)`,
      [p.ulpin, p.encStatus, p.lender, p.encDetails]
    );

    await pool.query(
      `INSERT INTO disputes (parcel_ulpin, status, case_ref, details) VALUES ($1, $2, $3, $4)`,
      [p.ulpin, p.disputeStatus, p.caseRef, p.disputeDetails]
    );

    await pool.query(
      `INSERT INTO utilities (parcel_ulpin, water, electricity, sewerage) VALUES ($1, $2, $3, $4)`,
      [p.ulpin, p.water, p.electricity, p.sewerage]
    );

    await pool.query(
      `INSERT INTO tax_records (parcel_ulpin, assessed_value, tax_status, last_paid) VALUES ($1, $2, $3, $4)`,
      [p.ulpin, p.assessedValue, p.taxStatus, p.lastPaid]
    );
  }

  for (const u of demoUsers) {
    const hashed = await bcrypt.hash(u.password, 10);
    await pool.query(
      `INSERT INTO users (name, email, password, role, department) VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      [u.name, u.email, hashed, u.role, u.department]
    );
  }

  const citizen = await pool.query('SELECT id FROM users WHERE email = $1', ['citizen.demo@bhoomigrid.gov.in']);
  const citizenId = citizen.rows[0]?.id;

  if (citizenId) {
    for (const r of serviceRequests) {
      await pool.query(
        `INSERT INTO service_requests (parcel_ulpin, citizen_id, type, status) VALUES ($1, $2, $3, $4)`,
        [r.ulpin, citizenId, r.type, r.status]
      );
    }
  }

  console.log(`Seed complete: ${parcels.length} parcels, ${demoUsers.length} demo users, ${serviceRequests.length} service requests.`);
  console.log('Demo logins (password for all: Demo@1234):');
  demoUsers.forEach((u) => console.log(`  ${u.role.padEnd(9)} ${u.email}`));
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
