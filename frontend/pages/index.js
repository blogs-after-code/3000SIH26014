import Navbar from '../components/Navbar';
import { useLang } from '../lib/i18n';

export default function Home() {
  const { t } = useLang();
  return (
    <div>
      <Navbar />

      {/* ---------- Hero ---------- */}
      <div className="hero">
        <div className="hero-grid" />
        <div className="hero-inner">
          <div className="eyebrow">{t('heroEyebrow')}</div>
          <h1>{t('heroTitle')}</h1>
          <p className="lede">{t('heroLede')}</p>
          <a className="btn" href="/search">{t('heroCta')}</a>
          <a className="btn btn-outline" href="#sources" style={{ marginLeft: 12 }}>See connected systems</a>

          <div className="hero-stats">
            <div className="hero-stat">
              <span className="num">8</span>
              <span className="label">departmental layers<br />unified per parcel</span>
            </div>
            <div className="hero-stat">
              <span className="num">2</span>
              <span className="label">states onboarded<br />(UP · Tamil Nadu)</span>
            </div>
            <div className="hero-stat">
              <span className="num">1</span>
              <span className="label">canonical schema<br />across all states</span>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- The problem ---------- */}
      <div className="container">
        <section>
          <span className="eyebrow">The Problem</span>
          <div className="problem-block">
            <p>Revenue holds the RoR. Registration holds the sale deed. Planning holds zoning.
            Building Authority holds the permit. Banks hold the mortgage. Courts hold the
            dispute. Utilities and the municipality hold connections and tax — for the
            same piece of land.</p>
            <p>None of them talk to each other — so a citizen re-proves the same facts to
            eight offices, and a dispute takes months to resolve because no one can see
            the full picture.</p>
          </div>

          <div className="solution-steps">
            <div className="solution-step">
              <span className="step-num">01</span>
              <h3>One identity per parcel</h3>
              <p>Every department's record is linked by the same ULPIN — not merged into one database, just connected by it.</p>
            </div>
            <div className="solution-step">
              <span className="step-num">02</span>
              <h3>Search once, see every layer</h3>
              <p>Ownership, registration, zoning, permits, mortgage, disputes, utilities, tax — on one parcel page.</p>
            </div>
            <div className="solution-step">
              <span className="step-num">03</span>
              <h3>Raise and track requests</h3>
              <p>Mutation, certificates, or clearances — one dashboard, full audit trail across departments.</p>
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Integrated systems / data sources ---------- */}
      <div className="section-alt">
      <div className="container" id="sources">
        <section>
          <div className="section-header">
            <span className="eyebrow">Not A Database. An Integration Layer.</span>
            <h2>Eight departmental systems, connected by one parcel ID</h2>
            <p>BhoomiGrid doesn't store what each department already owns — it links to it.
            Every layer below is a real, separately-owned record type, joined only by
            ULPIN. This is what makes the platform an integration layer rather than
            a single property database.</p>
          </div>

          <div className="sources-grid">
            <div className="source-card"><span>✓</span> Revenue Records <small>Record of Rights</small></div>
            <div className="source-card"><span>✓</span> Registration <small>Sale / transfer deeds</small></div>
            <div className="source-card"><span>✓</span> Planning Dept. <small>Zoning &amp; master plan</small></div>
            <div className="source-card"><span>✓</span> Building Authority <small>Permits &amp; approvals</small></div>
            <div className="source-card"><span>✓</span> Banking <small>Encumbrance / mortgage</small></div>
            <div className="source-card"><span>✓</span> Courts <small>Dispute status</small></div>
            <div className="source-card"><span>✓</span> Utilities <small>Water, power, sewerage</small></div>
            <div className="source-card"><span>✓</span> Municipal Tax <small>Assessment &amp; payment</small></div>
          </div>
        </section>
      </div>
      </div>

      {/* ---------- The canonical layers ---------- */}
      <div className="container">
        <section>
          <div className="section-header">
            <span className="eyebrow">One Schema, Any State's Format</span>
            <h2>Built to absorb whatever a state already has</h2>
            <p>Land is a state subject — every state names and structures its records
            differently. BhoomiGrid normalizes each state's raw data into one canonical
            schema at ingestion, so the same API and UI work everywhere without a rewrite.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <div className="card">
              <span className="eyebrow" style={{ marginBottom: 8 }}>Base layer</span>
              <h3 style={{ fontSize: 16 }}>Cadastral parcel</h3>
              <p style={{ color: 'var(--slate)', fontSize: 14 }}>Georeferenced boundary, unique <span className="code">ULPIN</span>.</p>
            </div>
            <div className="card">
              <span className="eyebrow" style={{ marginBottom: 8 }}>Essential layer</span>
              <h3 style={{ fontSize: 16 }}>Record of Rights</h3>
              <p style={{ color: 'var(--slate)', fontSize: 14 }}>Ownership, share, and type — normalized across states.</p>
            </div>
            <div className="card">
              <span className="eyebrow" style={{ marginBottom: 8 }}>Essential layer</span>
              <h3 style={{ fontSize: 16 }}>Zoning &amp; Land Use</h3>
              <p style={{ color: 'var(--slate)', fontSize: 14 }}>Master plan reference, permitted use.</p>
            </div>
            <div className="card">
              <span className="eyebrow" style={{ marginBottom: 8 }}>Use-case layer</span>
              <h3 style={{ fontSize: 16 }}>Taxation</h3>
              <p style={{ color: 'var(--slate)', fontSize: 14 }}>Assessed value, payment status.</p>
            </div>
      </div>
        </section>
      </div>

      {/* ---------- Ecosystem ---------- */}
      <div className="section-alt" id="ecosystem">
        <div className="container">
          <section className="ecosystem">
            <div className="section-header">
              <span className="eyebrow">The Interoperability Layer</span>
              <h2>Every stakeholder, one parcel record</h2>
              <p>BhoomiGrid doesn't replace departmental systems — it sits underneath them,
              normalizing whatever format each state or department already uses.</p>
            </div>

            <div className="ecosystem-nodes">
              <div className="ecosystem-node">
                <div className="ecosystem-node-icon">◈</div>
                <strong>Citizens</strong>
                <span>Search, verify, request services</span>
              </div>
              <div className="ecosystem-node">
                <div className="ecosystem-node-icon">▣</div>
                <strong>Officials</strong>
                <span>Approve, resolve, act on requests</span>
              </div>
              <div className="ecosystem-node">
                <div className="ecosystem-node-icon">⬡</div>
                <strong>Departments</strong>
                <span>Revenue, registration, planning, tax</span>
              </div>
            </div>

            <div className="ecosystem-lines" aria-hidden="true">
              <svg viewBox="0 0 500 40" preserveAspectRatio="none">
                <line x1="90" y1="0" x2="250" y2="40" stroke="#7c93a3" strokeWidth="1" />
                <line x1="250" y1="0" x2="250" y2="40" stroke="#7c93a3" strokeWidth="1" />
                <line x1="410" y1="0" x2="250" y2="40" stroke="#7c93a3" strokeWidth="1" />
              </svg>
            </div>

            <div className="ecosystem-layer">
              <div>
                <strong>BhoomiGrid canonical layer</strong>
                <span>PostGIS · WGS84 · ULPIN-keyed · RBAC-scoped</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ---------- Real numbers ---------- */}
      <div className="container">
        <section>
          <span className="eyebrow" style={{ textAlign: 'center', display: 'block' }}>Prototype Scope, Today</span>
          <div className="impact-stats">
            <div className="impact-stat">
              <span className="num">2</span>
              <span className="label">state data formats normalized into one schema</span>
            </div>
            <div className="impact-stat">
              <span className="num">7</span>
              <span className="label">request types trackable end-to-end</span>
            </div>
            <div className="impact-stat">
              <span className="num">100%</span>
              <span className="label">of status changes written to the audit log</span>
            </div>
            <div className="impact-stat">
              <span className="num">3</span>
              <span className="label">roles with distinct, scoped access</span>
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Before / after ---------- */}
      <div className="section-alt">
        <div className="container">
          <section>
            <div className="section-header">
              <span className="eyebrow">See The Transformation</span>
              <h2>What changes for a citizen</h2>
            </div>

            <div className="transformation-grid">
              <div className="card transformation-card">
                <span className="tag">Case · Mutation</span>
                <h3>Ownership Transfer</h3>
                <p>Updating the Record of Rights after a sale.</p>
                <div className="before-after">
                  <div className="before-box">
                    <span className="tag-label">Before</span>
                    Multiple visits to the registrar's office, paper applications
                  </div>
                  <div className="after-box">
                    <span className="tag-label">After</span>
                    Raised from the parcel page, tracked on a dashboard
                  </div>
                </div>
              </div>

              <div className="card transformation-card">
                <span className="tag">Case · Verification</span>
                <h3>Ownership Verification</h3>
                <p>Checking who legally owns a parcel before a transaction.</p>
                <div className="before-after">
                  <div className="before-box">
                    <span className="tag-label">Before</span>
                    Manual RoR lookup at the local revenue office
                  </div>
                  <div className="after-box">
                    <span className="tag-label">After</span>
                    Instant parcel search, ownership shown alongside zoning &amp; tax
                  </div>
                </div>
              </div>

              <div className="card transformation-card">
                <span className="tag">Case · Taxation</span>
                <h3>Tax Clearance</h3>
                <p>Proving property tax is paid up to date.</p>
                <div className="before-after">
                  <div className="before-box">
                    <span className="tag-label">Before</span>
                    Physical receipts, separate municipal counter
                  </div>
                  <div className="after-box">
                    <span className="tag-label">After</span>
                    Certificate requested and tracked with the same parcel record
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ---------- How it works ---------- */}
      <div className="container">
        <section>
          <div className="section-header">
            <span className="eyebrow">How It Works</span>
            <h2>From search to resolution</h2>
          </div>
          <div className="workflow-steps">
            <div className="workflow-step">
              <span className="step-index">01</span>
              <h3>Search a parcel</h3>
              <p>By ULPIN or district, with results on a live map.</p>
            </div>
            <div className="workflow-step">
              <span className="step-index">02</span>
              <h3>Review every layer</h3>
              <p>Ownership, zoning, and tax status on one parcel page.</p>
            </div>
            <div className="workflow-step">
              <span className="step-index">03</span>
              <h3>Raise a request</h3>
              <p>Mutation, certificates, or clearances — logged instantly.</p>
            </div>
            <div className="workflow-step">
              <span className="step-index">04</span>
              <h3>Track to resolution</h3>
              <p>Citizen dashboard shows status; officials act with a full audit trail.</p>
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Standards ---------- */}
      <div className="section-alt" id="standards">
        <div className="container">
          <section>
            <div className="section-header">
              <span className="eyebrow">Built On Open Standards</span>
              <h2>Not a black box</h2>
              <p>Every claim above is backed by an actual architectural decision, documented
              in the project's Standard Technical Document.</p>
            </div>
            <div className="standards-grid">
              <div className="standard-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--marigold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="12 2 2 7 12 12 22 7 12 2" />
                    <polyline points="2 17 12 22 22 17" />
                    <polyline points="2 12 12 17 22 12" />
                  </svg>
                  PostGIS geometry
                </h3>
                <p>Parcel boundaries stored as WGS84 polygons — the same CRS the API returns,
                so what you see on the map is what's in the database.</p>
              </div>
              <div className="standard-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--marigold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  Role-based access
                </h3>
                <p>Citizens, officials, and admins see different, server-enforced views —
                never a client-side check alone.</p>
              </div>
              <div className="standard-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--marigold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                  Full audit trail
                </h3>
                <p>Every request status change is written to an audit log: who, what, when —
                visible to officials and admins.</p>
              </div>
              <div className="standard-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--marigold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="16 3 21 3 21 8" />
                    <line x1="4" y1="20" x2="21" y2="3" />
                    <polyline points="21 16 21 21 16 21" />
                    <line x1="15" y1="15" x2="21" y2="21" />
                  </svg>
                  Interoperable by design
                </h3>
                <p>New states onboard via a mapping layer into one canonical schema — proven
                with Uttar Pradesh and Tamil Nadu's different formats.</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ---------- CTA ---------- */}
      <div className="cta-banner">
        <h2>Find out what's on record for a parcel</h2>
        <p>No login required to search — sign up to raise and track a service request.</p>
        <a className="btn" href="/search">Search a Parcel →</a>
      </div>
    </div>
  );
}
