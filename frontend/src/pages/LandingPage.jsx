import React, { Suspense, lazy, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import SplitText from '../components/ui/SplitText';
import CountUp from '../components/ui/CountUp';
import report from '../data/evaluation.json';
import goodWine from '../data/good-wine-report.json';
import { IntroContext } from '../introContext';

const loadBottleScene = () => import('../components/three/BottleScene');
const BottleScene = lazy(loadBottleScene);

const MEASUREMENTS = [
  'Fixed acidity', 'Volatile acidity', 'Citric acid', 'Residual sugar', 'Chlorides', 'Free SO₂',
  'Total SO₂', 'Density', 'pH', 'Sulphates', 'Alcohol',
];
const CHAPTERS = ['Vision', 'Measure', 'Learn', 'Predict', 'Pour'];
const MARQUEE = ['Acidity', 'Sulphates', 'Alcohol', 'Density', 'pH', 'Chlorides', 'Residual sugar', 'Citric acid'];

const fadeUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-15% 0px' },
  transition: { duration: 1, ease: [0.22, 1, 0.36, 1] },
};

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

const StaticBottle = () => (
  <svg viewBox="0 0 200 520" className="absolute right-[12%] top-1/2 h-[70vh] -translate-y-1/2 opacity-80" aria-hidden="true">
    <defs>
      <linearGradient id="sb-glass" x1="0" x2="1">
        <stop offset="0" stopColor="#0e140d" />
        <stop offset="0.35" stopColor="#2c3b29" />
        <stop offset="0.5" stopColor="#14200f" />
        <stop offset="1" stopColor="#070a06" />
      </linearGradient>
    </defs>
    <path d="M78 10h44v12h-4v70c0 20 50 40 50 90v320c0 10-6 16-16 16H48c-10 0-16-6-16-16V182c0-50 50-70 50-90V22h-4z" fill="url(#sb-glass)" />
    <rect x="34" y="250" width="132" height="150" fill="#efe5d3" />
    <text x="100" y="320" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontStyle="italic" fontSize="26" fill="#2e0912">VinoPredict</text>
  </svg>
);

const Chapter = ({ number, title }) => (
  <p className="eyebrow flex items-center gap-4 text-charcoal-300">
    <span className="font-serif text-base italic normal-case tracking-normal text-wine-400">{number}</span>
    <span className="h-px w-10 bg-charcoal-50/30" />
    {title}
  </p>
);

const Panel = ({ children, align = 'left', bottom = false }) => (
  <div className={`relative flex h-screen items-end px-6 pb-16 md:px-16 ${bottom ? 'md:pb-20' : 'md:items-center md:pb-0'} ${align === 'right' ? 'md:justify-end lg:pr-56' : ''}`}>
    <div className={`relative w-full ${align === 'right' ? 'max-w-lg' : 'max-w-xl'}`}>{children}</div>
  </div>
);

const ChapterTick = ({ name, index, progress }) => {
  const centre = index / (CHAPTERS.length - 1);
  const opacity = useTransform(progress, [centre - 0.15, centre, centre + 0.15], [0.3, 1, 0.3]);
  return (
    <motion.li style={{ opacity }} className="eyebrow text-charcoal-100">
      {String(index).padStart(2, '0')} · {name}
    </motion.li>
  );
};

const ProgressRail = ({ progress }) => {
  const opacity = useTransform(progress, [0, 0.86, 0.94], [1, 1, 0]);
  return (
  <motion.div style={{ opacity }} className="absolute right-8 top-1/2 hidden -translate-y-1/2 items-center gap-5 lg:flex" aria-hidden="true">
    <ol className="space-y-6 text-right">
      {CHAPTERS.map((name, i) => <ChapterTick key={name} name={name} index={i} progress={progress} />)}
    </ol>
    <div className="relative h-56 w-px bg-charcoal-50/15">
      <motion.div className="absolute inset-0 origin-top bg-wine-400" style={{ scaleY: progress }} />
    </div>
  </motion.div>
  );
};

const LandingPage = () => {
  const story = useRef(null);
  const reduce = useReducedMotion();
  const webgl = useMemo(supportsWebGL, []);
  const introActive = useContext(IntroContext);
  const [sceneReady, setSceneReady] = useState(!introActive);

  // Setting up the 3D scene blocks the page briefly, so during the intro the code
  // downloads straight away but the scene is built once the title has played.
  useEffect(() => {
    if (sceneReady) return undefined;
    loadBottleScene();
    const timer = setTimeout(() => setSceneReady(true), 1900);
    return () => clearTimeout(timer);
  }, [sceneReady]);
  const { scrollYProgress } = useScroll({ target: story, offset: ['start start', 'end end'] });
  const heroFade = useTransform(scrollYProgress, [0, 0.05], [1, 0]);

  return (
    <div>
      {/* Scroll story: the bottle stays on screen while the chapters move past */}
      <section ref={story} className="relative" style={{ height: '600vh' }} aria-label="How VinoPredict works">
        <div className="sticky top-0 h-screen overflow-hidden">
          {webgl && !reduce ? (
            sceneReady && (
              <Suspense fallback={null}>
                <BottleScene progress={scrollYProgress} />
              </Suspense>
            )
          ) : <StaticBottle />}
          {/* Soft, wide glows laid over the scene as light, low contrast so the background stays calm */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_62%_45%,rgba(92,24,38,0.28),rgba(92,24,38,0.08)_45%,transparent_75%)] mix-blend-screen" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_15%_95%,rgba(201,166,107,0.05),transparent_70%)] mix-blend-screen" />
          {/* Keeps text readable over the scene on phones */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-ink via-ink/85 to-transparent md:hidden" />
          <ProgressRail progress={scrollYProgress} />
          <motion.div style={{ opacity: heroFade }}
            className="absolute bottom-8 right-8 hidden flex-col items-center gap-3 md:flex" aria-hidden="true">
            <span className="eyebrow">Scroll</span>
            <span className="relative h-12 w-px overflow-hidden bg-charcoal-50/15">
              <span className="absolute inset-0 animate-scroll-line bg-charcoal-50" />
            </span>
          </motion.div>
        </div>

        <div className="absolute inset-0">
          {/* 00 · Vision */}
          <Panel>
            <p className="eyebrow mb-8 hidden text-wine-300 sm:block">
              <SplitText text="N° 00 — Wine quality, read from chemistry" by="word" stagger={0.06} delay={0.2} />
            </p>
            <h1 className="font-serif text-[clamp(4rem,11vw,10rem)] font-light leading-[0.85] tracking-tight text-charcoal-50">
              <SplitText text="Taste," delay={0.35} className="block" />
              <SplitText text="measured." delay={0.6} className="block pl-[0.6em] italic text-wine-400" />
            </h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 1 }}
              className="mt-10 max-w-md text-base leading-relaxed text-charcoal-300">
              Eleven laboratory readings. Two trained models. One honest estimate of how tasters would rate your wine.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 1 }}
              className="mt-10 flex flex-wrap items-center gap-8">
              <Link to="/predict"
                className="group inline-flex items-center gap-3 rounded-full bg-charcoal-50 px-7 py-4 text-sm font-medium text-ink transition-colors duration-500 hover:bg-wine-500 hover:text-charcoal-50">
                Analyse a sample
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
              </Link>
              <a href="#how-it-works" className="link-line text-sm text-charcoal-200">How it works</a>
            </motion.div>
            <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8, duration: 1 }}
              className="mt-16 hidden grid-cols-3 gap-8 border-t border-charcoal-50/10 pt-6 md:grid">
              {[[report.sample_count.toLocaleString(), 'wines rated'], ['11', 'measurements'], ['2', 'models']].map(([value, label]) => (
                <div key={label}>
                  <dt className="eyebrow">{label}</dt>
                  <dd className="mt-2 font-serif text-3xl text-charcoal-50">{value}</dd>
                </div>
              ))}
            </motion.dl>
          </Panel>

          {/* I · Measure */}
          <Panel align="right">
            <Chapter number="I" title="Measure" />
            <h2 className="mt-6 font-serif text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95] text-charcoal-50">
              <SplitText text="Eleven readings," inView className="block" />
              <SplitText text="one signature." inView delay={0.2} className="block italic text-wine-400" />
            </h2>
            <motion.p {...fadeUp} className="mt-8 max-w-md leading-relaxed text-charcoal-300">
              Every wine leaves a chemical fingerprint. Acidity gives it structure, sulphates keep it fresh,
              alcohol gives it warmth. Watch the label fill in as you read.
            </motion.p>
            <motion.ol {...fadeUp} className="mt-10 hidden grid-cols-2 gap-x-8 border-t border-charcoal-50/10 text-sm md:grid">
              {MEASUREMENTS.map((name, i) => (
                <li key={name} className="group flex items-baseline gap-3 border-b border-charcoal-50/10 py-2.5 text-charcoal-300 transition-colors hover:text-charcoal-50">
                  <span className="font-serif text-xs italic text-wine-400">{String(i + 1).padStart(2, '0')}</span>
                  <span className="transition-transform duration-500 group-hover:translate-x-1">{name}</span>
                </li>
              ))}
            </motion.ol>
          </Panel>

          {/* II · Learn */}
          <div id="how-it-works" className="relative grid h-screen grid-cols-1 items-end gap-10 px-6 pb-16 md:grid-cols-2 md:items-center md:px-16 md:pb-0 lg:pr-56">
                    <div className="relative max-w-sm">
              <Chapter number="II" title="Learn" />
              <h2 className="mt-6 font-serif text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95] text-charcoal-50">
                <SplitText text="Taught by" inView className="block" />
                <SplitText text={`${report.sample_count.toLocaleString()} ratings.`} inView delay={0.15} className="block italic text-wine-400" />
              </h2>
              <motion.p {...fadeUp} className="mt-6 leading-relaxed text-charcoal-300">
                A Random Forest learns the score. A separate Extra Trees classifier looks for the wines tasters rated 7 or higher.
              </motion.p>
            </div>
            <div className="relative hidden space-y-10 justify-self-end text-right md:block">
              <div>
                <p className="font-serif text-[clamp(4rem,8vw,7.5rem)] leading-none text-charcoal-50">
                  <CountUp value={Math.round(goodWine.test.recall * 100)} suffix="%" />
                </p>
                <p className="eyebrow mt-2">of good wines found · {goodWine.test.correct} of {goodWine.test.good_wines}</p>
              </div>
              <div>
                <p className="font-serif text-[clamp(4rem,8vw,7.5rem)] italic leading-none text-wine-400">
                  <CountUp value={Math.round(goodWine.test.precision * 100)} suffix="%" />
                </p>
                <p className="eyebrow mt-2">of Good labels correct · {goodWine.test.correct} of {goodWine.test.labelled_good}</p>
              </div>
              <Link to="/evaluation" className="link-line inline-block text-sm text-charcoal-200">Read the full evaluation</Link>
            </div>
          </div>

          {/* III · Predict */}
          <Panel>
            <Chapter number="III" title="Predict" />
            <h2 className="mt-6 font-serif text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95] text-charcoal-50">
              <SplitText text="Pour in" inView className="block" />
              <SplitText text="a sample." inView delay={0.15} className="block italic text-wine-400" />
            </h2>
          </Panel>

          {/* IV · Pour */}
          <Panel bottom>
            <ol className="max-w-md space-y-6">
              {[
                ['I', 'Enter the readings', 'Eleven lab measurements and the wine type, or start from a real sample.'],
                ['II', 'Two models judge', 'One estimates the score from 0 to 10. The other estimates the chance of a 7+ rating.'],
                ['III', 'Read the glass', 'The glass fills to the score. The ring shows the chance it is a good wine.'],
              ].map(([n, title, text], i) => (
                <motion.li key={n} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.12 }}
                  className="grid grid-cols-[3rem_1fr] gap-4 border-t border-charcoal-50/10 pt-6">
                  <span className="font-serif text-3xl italic text-wine-400">{n}</span>
                  <div>
                    <h3 className="font-serif text-3xl text-charcoal-50">{title}</h3>
                    <p className="mt-2 hidden text-sm leading-relaxed text-charcoal-300 sm:block">{text}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </Panel>

          {/* Ending */}
          <Panel>
            <p className="eyebrow">Your turn</p>
            <Link to="/predict" className="group mt-6 block w-fit">
              <span className="block font-serif text-[clamp(3.5rem,9vw,8.5rem)] leading-[0.9] text-charcoal-50">Pour your</span>
              <span className="flex items-center gap-6 font-serif text-[clamp(3.5rem,9vw,8.5rem)] italic leading-[1] text-wine-400">
                own.
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-wine-400 transition-colors duration-500 group-hover:bg-wine-400 group-hover:text-ink md:h-24 md:w-24">
                  <ArrowUpRight className="h-8 w-8 transition-transform duration-500 group-hover:rotate-45" />
                </span>
              </span>
              <span className="sr-only">Open the predictor</span>
            </Link>
            <p className="mt-8 max-w-sm text-sm leading-relaxed text-charcoal-400">
              Estimates come from patterns in the UCI Wine Quality dataset. They do not replace a lab test or a tasting.
            </p>
          </Panel>
        </div>
      </section>

      {/* Marquee */}
      <section aria-hidden="true" className="overflow-hidden border-y border-charcoal-50/10 py-10">
        <div className="flex w-max animate-marquee motion-reduce:animate-none">
          {[0, 1].map(copy => (
            <div key={copy} className="flex shrink-0 items-center">
              {MARQUEE.map(word => (
                <span key={word} className="flex items-center font-serif text-[clamp(3rem,8vw,7rem)] italic leading-none">
                  <span className="outline-text px-8 transition-colors duration-500 hover:text-wine-400">{word}</span>
                  <span className="text-2xl text-wine-400">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Quote */}
      <section className="px-6 py-32 md:px-16 md:py-48">
        <figure className="mx-auto max-w-5xl">
          <blockquote className="font-serif text-[clamp(2rem,4.5vw,4rem)] font-light leading-[1.1] text-charcoal-50">
            <SplitText inView by="word" stagger={0.03}
              text="“Wine is one of the most civilized things in the world and one of the most natural things of the world that has been brought to the greatest perfection.”" />
          </blockquote>
          <figcaption className="eyebrow mt-10 flex items-center gap-4 text-wine-300">
            <span className="h-px w-12 bg-wine-400" /> Ernest Hemingway
          </figcaption>
        </figure>
      </section>
    </div>
  );
};

export default LandingPage;
