import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import SplitText from '../components/ui/SplitText';

const glossaryData = [
  {
    category: "Acidity & Ions",
    items: [
      {
        name: "Fixed Acidity",
        desc: "Non-volatile acids that do not evaporate readily. They are fundamental to the wine's structure and aging potential."
      },
      {
        name: "Volatile Acidity",
        desc: "The amount of acetic acid in wine, which at too high of levels can lead to an unpleasant, vinegar taste."
      },
      {
        name: "Citric Acid",
        desc: "Found in small quantities, citric acid can add 'freshness' and flavor to wines."
      },
      {
        name: "pH",
        desc: "Describes how acidic or basic a wine is on a scale from 0 (very acidic) to 14 (very basic); most wines are between 3-4."
      },
      {
        name: "Chlorides",
        desc: "The amount of salt in the wine. It can affect the perception of 'saltiness' and body."
      }
    ]
  },
  {
    category: "Preservatives",
    items: [
      {
        name: "Free Sulfur Dioxide",
        desc: "The free form of SO2 exists in equilibrium between molecular SO2 and bisulfite ion; it prevents microbial growth and oxidation."
      },
      {
        name: "Total Sulfur Dioxide",
        desc: "The sum of the free and bound forms of SO2. High concentrations can become evident in the nose and taste of wine."
      },
      {
        name: "Sulphates",
        desc: "A wine additive that can raise sulfur dioxide (SO₂) levels, which act as an antimicrobial and antioxidant."
      }
    ]
  },
  {
    category: "Texture & Composition",
    items: [
      {
        name: "Residual Sugar",
        desc: "The amount of sugar remaining after fermentation stops, it's rare to find wines with less than 1 gram/liter."
      },
      {
        name: "Density",
        desc: "Wine's density is close to that of water; it shifts with the alcohol and sugar content."
      },
      {
        name: "Alcohol",
        desc: "The percent alcohol content of the wine. High alcohol content contributes to the body and 'warmth' of the wine."
      }
    ]
  }
];

const NUMERALS = ['I', 'II', 'III'];

const GlossaryPage = () => {
  let entry = 0;
  return (
    <div className="px-6 pb-32 pt-36 md:px-16 md:pt-44">
      <header className="mb-24 grid grid-cols-1 gap-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="eyebrow mb-8 text-wine-300">N° 02 — A short lexicon</p>
          <h1 className="font-serif text-[clamp(3.5rem,9vw,8rem)] font-light leading-[0.88] text-charcoal-50">
            <SplitText text="The chemistry" className="block" />
            <SplitText text="of a glass." delay={0.2} className="block pl-[0.5em] italic text-wine-400" />
          </h1>
        </div>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 1 }}
          className="max-w-md leading-relaxed text-charcoal-300 md:col-span-5 md:justify-self-end">
          The eleven measurements the models read, and what each one says about the wine in your glass.
        </motion.p>
      </header>

      <div className="space-y-28">
        {glossaryData.map((group, groupIdx) => (
          <section key={group.category} aria-labelledby={`glossary-${groupIdx}`} className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <h2 id={`glossary-${groupIdx}`} className="md:sticky md:top-28 md:col-span-4 md:self-start">
              <span className="block font-serif text-7xl italic text-wine-400/80">{NUMERALS[groupIdx]}</span>
              <span className="mt-2 block font-serif text-4xl text-charcoal-50">{group.category}</span>
            </h2>
            <dl className="border-t border-charcoal-50/10 md:col-span-8">
              {group.items.map(item => {
                entry += 1;
                return (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-10% 0px' }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="group relative grid grid-cols-[3rem_1fr] gap-x-4 gap-y-3 border-b border-charcoal-50/10 py-8 sm:grid-cols-[3rem_14rem_1fr]"
                  >
                    <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px origin-top scale-y-0 bg-wine-400 transition-transform duration-700 group-hover:scale-y-100" />
                    <span aria-hidden="true" className="pl-4 pt-2 font-sans text-xs text-charcoal-500">{String(entry).padStart(2, '0')}</span>
                    <dt className="font-serif text-3xl leading-tight text-charcoal-50 transition-transform duration-500 group-hover:translate-x-2 group-hover:italic">{item.name}</dt>
                    <dd className="col-start-2 text-sm leading-relaxed text-charcoal-300 sm:col-start-3 sm:pt-2">{item.desc}</dd>
                  </motion.div>
                );
              })}
            </dl>
          </section>
        ))}
      </div>

      <Link to="/predict" className="group mt-32 flex flex-col justify-between gap-8 border-y border-charcoal-50/10 py-16 md:flex-row md:items-center">
        <span>
          <span className="eyebrow block">Ready to see it in action?</span>
          <span className="mt-4 block font-serif text-[clamp(2.5rem,6vw,5rem)] leading-none text-charcoal-50">
            Start <span className="italic text-wine-400">analysing</span>
          </span>
        </span>
        <span className="flex h-20 w-20 items-center justify-center rounded-full border border-wine-400 text-wine-400 transition-colors duration-500 group-hover:bg-wine-400 group-hover:text-ink">
          <ArrowUpRight className="h-8 w-8 transition-transform duration-500 group-hover:rotate-45" />
        </span>
      </Link>
    </div>
  );
};

export default GlossaryPage;
