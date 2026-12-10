import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import CountUp from '../ui/CountUp';

const LABEL_STYLES = {
  good: 'border-emerald-400/50 text-emerald-300',
  medium: 'border-cream-400/50 text-cream-300',
  poor: 'border-red-400/50 text-red-300',
};

// A wine glass whose wine rises to the score (0 to 10).
const ScoreGlass = ({ score }) => {
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, '');
  const bowl = 'M30 20 C30 120 50 150 100 152 C150 150 170 120 170 20 Z';
  const top = 152 - (score / 10) * 132;
  return (
    <svg viewBox="0 0 200 300" className="h-72 w-auto md:h-96" aria-hidden="true">
      <defs>
        <clipPath id={`bowl-${id}`}><path d={bowl} /></clipPath>
        <linearGradient id={`wine-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#b8304b" />
          <stop offset="1" stopColor="#2e0912" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#bowl-${id})`}>
        <motion.rect
          x="0" width="200" height="200" fill={`url(#wine-${id})`}
          initial={{ y: reduce ? top : 152 }}
          animate={{ y: top }}
          transition={{ duration: 2, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        />
      </g>
      <path d={bowl} fill="none" stroke="rgba(242,234,221,0.35)" strokeWidth="1.5" />
      <path d="M100 152 V262 M60 270 Q100 258 140 270" fill="none" stroke="rgba(242,234,221,0.35)" strokeWidth="1.5" />
      {[2, 4, 6, 8].map(mark => (
        <g key={mark}>
          <line x1="176" x2="186" y1={152 - (mark / 10) * 132} y2={152 - (mark / 10) * 132} stroke="rgba(242,234,221,0.3)" />
          <text x="192" y={156 - (mark / 10) * 132} fill="rgba(242,234,221,0.4)" fontSize="10" fontFamily="Inter, sans-serif">{mark}</text>
        </g>
      ))}
    </svg>
  );
};

const ChanceRing = ({ chance }) => {
  const reduce = useReducedMotion();
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg viewBox="0 0 128 128" className="h-36 w-36 -rotate-90" aria-hidden="true">
      <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(242,234,221,0.1)" strokeWidth="2" />
      <motion.circle
        cx="64" cy="64" r={radius} fill="none" stroke="#d46a7e" strokeWidth="2" strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: reduce ? circumference * (1 - chance) : circumference }}
        animate={{ strokeDashoffset: circumference * (1 - chance) }}
        transition={{ duration: 2, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
      />
    </svg>
  );
};

const ResultSection = ({ result }) => {
  if (!result) return null;

  const { quality_score, quality_label, good_probability } = result;
  const labelStyle = LABEL_STYLES[quality_label?.toLowerCase()] || 'border-charcoal-50/30 text-charcoal-100';
  const chance = Number.isFinite(good_probability) ? good_probability : null;

  return (
    <motion.section
      aria-label="Predicted quality"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="border-t border-charcoal-50/10 pt-16"
    >
      <p className="eyebrow mb-12 flex items-center gap-4"><span className="font-serif text-xl normal-case italic tracking-normal text-wine-400">IV</span> The verdict</p>

      <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-12">
        <div className="flex justify-center md:col-span-4">
          <ScoreGlass score={Math.min(10, Math.max(0, quality_score))} />
        </div>

        <div className="md:col-span-8">
          <h3 className="eyebrow">Predicted quality</h3>
          <p className="mt-4 flex items-baseline gap-4 font-serif text-charcoal-50">
            <CountUp value={quality_score} decimals={2} className="text-[clamp(5rem,14vw,11rem)] font-light leading-none" />
            <span className="text-3xl italic text-charcoal-500">/ 10</span>
          </p>
          <span className={`mt-6 inline-block rounded-full border px-6 py-2 font-serif text-2xl italic ${labelStyle}`}>
            {quality_label}
          </span>

          {chance !== null && (
            <div className="mt-12 flex flex-col gap-6 border-t border-charcoal-50/10 pt-10 sm:flex-row sm:items-center">
              <div className="relative flex-shrink-0">
                <ChanceRing chance={chance} />
                <span className="absolute inset-0 flex items-center justify-center font-serif text-4xl text-charcoal-50">
                  <CountUp value={Math.round(chance * 100)} suffix="%" />
                </span>
              </div>
              <div>
                <p id="good-chance-label" className="font-serif text-3xl text-charcoal-50">Chance of a good wine <span className="italic text-wine-400">(7+)</span></p>
                <div
                  role="meter"
                  aria-labelledby="good-chance-label"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(chance * 100)}
                  className="sr-only"
                />
                <p className="mt-3 max-w-md text-sm leading-relaxed text-charcoal-300">
                  A separate model estimates this chance. It decides the Good label, so a wine can be Good with a score below 7.
                </p>
              </div>
            </div>
          )}

          <p className="mt-10 max-w-xl text-sm leading-relaxed text-charcoal-400">
            Estimated quality: <strong className="font-medium text-charcoal-100">{quality_score.toFixed(2)}/10</strong> ({quality_label}).
            {' '}Decimal places show small model changes, not guaranteed measurement precision.
          </p>
          {result.context?.rangeWarnings?.length > 0 && <p role="status" className="mt-4 text-sm text-cream-300">
            This sample includes readings outside the reference training range. Treat the estimate with caution.
          </p>}
          {result.context?.sample && <p className="mt-4 text-sm text-charcoal-300">
            Recorded dataset rating: {result.context.sample.actual_quality}/10.
            {' '}Difference from this prediction: {Math.abs(quality_score - result.context.sample.actual_quality).toFixed(2)} points.
            {' '}One example does not measure overall accuracy.
          </p>}
        </div>
      </div>
    </motion.section>
  );
};

export default ResultSection;
