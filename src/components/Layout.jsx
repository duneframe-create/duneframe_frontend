import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useLocation, useOutlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import Preloader, { SESSION_KEY } from './Preloader';
import PageTransition from './PageTransition';

function AnimatedOutlet() {
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <PageTransition key={location.pathname}>{outlet}</PageTransition>
    </AnimatePresence>
  );
}

export default function Layout() {
  const [ready, setReady] = useState(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem(SESSION_KEY) === '1';
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.classList.remove('has-custom-cursor');
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-ink text-bone">
      <Preloader onDone={() => setReady(true)} />
      <Navbar />
      <main className="flex-1">{ready ? <AnimatedOutlet /> : null}</main>
      {ready ? <Footer /> : null}
    </div>
  );
}
