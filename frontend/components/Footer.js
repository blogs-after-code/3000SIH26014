export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-blurb">
          <div className="footer-brand">BhoomiGrid</div>
          <p>
            A parcel-centric digital public infrastructure for land governance — one
            schema, one API, every state. Built for the Ministry of Rural Development's
            Department of Land Resources.
          </p>
        </div>

        <div className="footer-col">
          <span className="footer-col-title">Platform</span>
          <a href="/search">Search a Parcel</a>
          <a href="/login">Citizen Login</a>
          <a href="/signup">Sign Up</a>
          <a href="/dashboard">Dashboard</a>
        </div>

        <div className="footer-col">
          <span className="footer-col-title">Resources</span>
          <a href="https://sih.gov.in/sih2026PS#ViewProblemStatement26014" target="_blank" rel="noreferrer">
            Problem Statement (SIH26014)
          </a>
          <a href="#standards">Standard Technical Document</a>
          <a href="#ecosystem">How It Works</a>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Use</a>
          <a href="#">Accessibility Statement</a>
          <span>© 2026 BhoomiGrid · Dept. of Land Resources</span>
        </div>
        <div className="footer-wordmark">BHOOMIGRID</div>
      </div>
    </footer>
  );
}
