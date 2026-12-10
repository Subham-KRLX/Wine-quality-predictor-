import React from 'react';
import { Github, Linkedin, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const columns = [
  {
    title: 'Explore',
    links: [
      { name: 'Home', to: '/' },
      { name: 'Predict quality', to: '/predict' },
      { name: 'Our model', to: '/#how-it-works' },
      { name: 'Chemical glossary', to: '/glossary' },
      { name: 'Model evaluation', to: '/evaluation' },
    ],
  },
  {
    title: 'Built with',
    items: ['React & Vite', 'Three.js', 'Framer Motion', 'FastAPI', 'scikit-learn'],
  },
];

const Footer = () => (
  <footer className="relative overflow-hidden border-t border-charcoal-50/10 px-6 pt-20 md:px-16">
    <div className="grid grid-cols-1 gap-16 md:grid-cols-12">
      <div className="md:col-span-6">
        <p className="eyebrow">Ready when you are</p>
        <Link to="/predict" className="group mt-6 inline-flex items-center gap-4 font-serif text-5xl text-charcoal-50 md:text-6xl">
          <span className="italic transition-colors duration-500 group-hover:text-wine-400">Analyse a sample</span>
          <ArrowUpRight className="h-10 w-10 transition-transform duration-500 group-hover:rotate-45" />
        </Link>
        <div className="mt-10 flex gap-3">
          <a href="https://github.com/Subham-KRLX/Wine-quality-predictor-" target="_blank" rel="noopener noreferrer"
            aria-label="View source code on GitHub"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-charcoal-50/20 transition-colors duration-500 hover:border-charcoal-50 hover:bg-charcoal-50 hover:text-ink">
            <Github className="h-4 w-4" />
          </a>
          <a href="https://www.linkedin.com/in/subham-sangwan-592a0a316/" target="_blank" rel="noopener noreferrer"
            aria-label="Subham Sangwan on LinkedIn"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-charcoal-50/20 transition-colors duration-500 hover:border-charcoal-50 hover:bg-charcoal-50 hover:text-ink">
            <Linkedin className="h-4 w-4" />
          </a>
        </div>
      </div>

      {columns.map(column => (
        <div key={column.title} className="md:col-span-3">
          <h2 className="eyebrow mb-6">{column.title}</h2>
          <ul className="space-y-3 text-sm text-charcoal-300">
            {column.links?.map(link => (
              <li key={link.name}><Link to={link.to} className="link-line hover:text-charcoal-50">{link.name}</Link></li>
            ))}
            {column.items?.map(item => <li key={item}>{item}</li>)}
          </ul>
        </div>
      ))}
    </div>

    <div className="mt-20 flex flex-col justify-between gap-4 border-t border-charcoal-50/10 py-6 text-xs text-charcoal-500 md:flex-row">
      <p>© {new Date().getFullYear()} VinoPredict. Estimates, not certainties.</p>
      <p>
        Made by{' '}
        <a href="https://github.com/Subham-KRLX" target="_blank" rel="noopener noreferrer" className="link-line text-charcoal-300">Subham-KRLX</a>
      </p>
    </div>

    <p aria-hidden="true"
      className="pointer-events-none select-none whitespace-nowrap text-center font-serif text-[19vw] italic leading-[0.75] text-charcoal-50/[0.04]">
      VinoPredict
    </p>
  </footer>
);

export default Footer;
