import React, { useState, useEffect } from 'react';
import { Github, ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from 'framer-motion';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Predict', path: '/predict' },
  { name: 'Glossary', path: '/glossary' },
  { name: 'Science', path: '/#how-it-works' },
  { name: 'Evaluation', path: '/evaluation' },
];

const REPO = 'https://github.com/Subham-KRLX/Wine-quality-predictor-';

const Navbar = () => {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', latest => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(latest > previous && latest > 200 && !menuOpen);
    setScrolled(latest > 40);
  });

  useEffect(() => {
    setMenuOpen(false);
    if (location.hash) {
      const element = document.getElementById(location.hash.replace('#', ''));
      if (element) {
        const timer = setTimeout(() => {
          element.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          });
        }, 100);
        return () => clearTimeout(timer);
      }
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    return undefined;
  }, [location]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = event => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const isActive = path => (path.includes('#') ? false : location.pathname === path);

  return (
    <>
      <motion.nav
        aria-label="Main navigation"
        animate={{ y: hidden ? '-110%' : '0%' }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${scrolled && !menuOpen ? 'bg-ink/70 backdrop-blur-md' : ''}`}
      >
        <div className="flex items-center justify-between px-6 py-5 md:px-16">
          <Link to="/" className="group flex items-baseline gap-3 text-charcoal-50">
            <span className="flex h-9 w-9 items-center justify-center self-center rounded-full border border-charcoal-50/40 font-serif text-lg italic transition-colors duration-500 group-hover:border-wine-400 group-hover:text-wine-400">V</span>
            <span className="font-serif text-2xl italic">VinoPredict</span>
          </Link>

          <ul className="hidden items-center gap-10 lg:flex">
            {navLinks.map(link => (
              <li key={link.name}>
                <Link
                  to={link.path}
                  aria-current={isActive(link.path) ? 'page' : undefined}
                  className={`link-line eyebrow transition-colors hover:text-charcoal-50 ${isActive(link.path) ? 'text-charcoal-50' : ''}`}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-6">
            <a href={REPO} target="_blank" rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full border border-charcoal-50/25 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-charcoal-100 transition-colors duration-500 hover:border-charcoal-50 hover:bg-charcoal-50 hover:text-ink lg:inline-flex">
              <Github className="h-3.5 w-3.5" /> Source
            </a>
            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(open => !open)}
              className="eyebrow flex items-center gap-3 text-charcoal-50 lg:hidden"
            >
              {menuOpen ? 'Close' : 'Menu'}
              <span className="flex w-6 flex-col gap-1.5" aria-hidden="true">
                <span className={`h-px w-full bg-current transition-transform duration-500 ${menuOpen ? 'translate-y-[3.5px] rotate-45' : ''}`} />
                <span className={`h-px w-full bg-current transition-transform duration-500 ${menuOpen ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
              </span>
            </button>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-wine-900 px-6 pb-10 pt-28 lg:hidden"
          >
            <ul className="space-y-2">
              {navLinks.map((link, i) => (
                <li key={link.name} className="overflow-hidden">
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: '0%' }}
                    transition={{ delay: 0.3 + i * 0.07, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link to={link.path} onClick={() => setMenuOpen(false)}
                      className="flex items-baseline gap-4 font-serif text-6xl text-charcoal-50">
                      <span className="font-sans text-xs text-wine-300">0{i + 1}</span>
                      <span className={isActive(link.path) ? 'italic text-wine-300' : ''}>{link.name}</span>
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
            <motion.a initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
              href={REPO} target="_blank" rel="noopener noreferrer"
              className="eyebrow flex items-center gap-2 text-charcoal-100">
              View the source on GitHub <ArrowUpRight className="h-4 w-4" />
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
