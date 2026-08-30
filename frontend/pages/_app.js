import Head from 'next/head';
import '../styles/globals.css';
import GovBar from '../components/GovBar';
import Footer from '../components/Footer';
import AiAssistant from '../components/AiAssistant';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>BhoomiGrid — Unified Land Records Platform</title>
        <meta name="description" content="One parcel, one digital identity. BhoomiGrid links every department's land record to a single ULPIN." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </Head>
      <GovBar />
      <Component {...pageProps} />
      <Footer />
      <AiAssistant />
    </>
  );
}
