import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="navbar">
      <Link href="/"><strong>Land Stack</strong></Link>
      <div>
        <Link href="/search">Search Parcel</Link>
        <Link href="/login">Login</Link>
      </div>
    </nav>
  );
}
