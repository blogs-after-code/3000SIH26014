import Head from 'next/head';
import '../styles/globals.css';
import GovBar from '../components/GovBar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AiAssistant from '../components/AiAssistant';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>BhoomiGrid — Unified Land Records Platform</title>
        <meta name="description" content="One parcel, one digital identity. BhoomiGrid links every department's land record to a single ULPIN." />
      </Head>
      <GovBar />
      <Navbar />
      <Component {...pageProps} />
      <Footer />
      <AiAssistant />
    </>
  );
}
