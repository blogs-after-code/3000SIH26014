import Navbar from '../components/Navbar';

export default function Home() {
  return (
    <div>
      <Navbar />
      <div className="container">
        <h1>Land Stack</h1>
        <p>
          A unified digital platform for land governance — search parcels, view ownership
          and zoning records, and track service requests in one place.
        </p>
        <a className="btn" href="/search">Search a Parcel</a>
      </div>
    </div>
  );
}
