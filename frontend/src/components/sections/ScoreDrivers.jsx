import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const READINGS = {
  'fixed acidity': { label: 'Fixed acidity', unit: 'g/L' },
  'volatile acidity': { label: 'Volatile acidity', unit: 'g/L' },
  'citric acid': { label: 'Citric acid', unit: 'g/L' },
  'residual sugar': { label: 'Residual sugar', unit: 'g/L' },
  chlorides: { label: 'Chlorides', unit: 'g/L', digits: 3 },
  'free sulfur dioxide': { label: 'Free SO₂', unit: 'mg/L' },
  'total sulfur dioxide': { label: 'Total SO₂', unit: 'mg/L' },
  density: { label: 'Density', unit: 'g/cm³', digits: 4 },
  pH: { label: 'pH', unit: '' },
  sulphates: { label: 'Sulphates', unit: 'g/L' },
  alcohol: { label: 'Alcohol', unit: '% vol' },
};

// Effects smaller than this barely move the score, so they are shown as neutral
const NOTICEABLE = 0.02;

const AGREEMENT_TEXT = {
  high: 'The model’s trees closely agree on this wine. On similar wines its estimates have been the most reliable.',
  medium: 'The model’s trees broadly agree on this wine.',
  low: 'The model’s trees disagree on this wine, so treat the estimate as rough. Unusual readings often cause this.',
};

const reading = feature => READINGS[feature] || { label: feature, unit: '' };

// Enough decimals to tell wines apart: density differs only in the third and fourth places
const format = (value, feature) => {
  const fixed = reading(feature).digits;
  if (fixed) return value.toFixed(fixed);
  const abs = Math.abs(value);
  return value.toFixed(abs >= 100 ? 0 : abs >= 10 ? 1 : abs >= 0.1 ? 2 : 3);
};

const withUnit = (feature, value) => `${format(value, feature)}${reading(feature).unit ? ` ${reading(feature).unit}` : ''}`;

// Where a reading sits compared with the middle half of wines rated 7 or higher
const position = driver => (
  driver.value < driver.good_low ? 'below' : driver.value > driver.good_high ? 'above' : 'within'
);

function summarise(result) {
  const drivers = [...result.drivers].sort((a, b) => a.effect - b.effect);
  const down = drivers.filter(d => d.effect <= -NOTICEABLE);
  const up = drivers.filter(d => d.effect >= NOTICEABLE).reverse();
  // Lower-case only a leading capital, so chemical names like SO₂ and pH stay intact
  const names = list => list.map(d => reading(d.feature).label.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()));
  const join = items => (items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : items[0]);

  const sentences = [];
  if (up.length) {
    const lifted = join(names(up.slice(0, 2)));
    sentences.push(`${lifted.charAt(0).toUpperCase()}${lifted.slice(1)} ${up.length === 1 ? 'lifts' : 'lift'} the estimate most.`);
  }
  if (down.length) {
    const main = down[0];
    const where = position(main);
    const comparison = where === 'within'
      ? ''
      : ` Wines rated 7 or higher usually have ${withUnit(main.feature, main.good_low)} to ${withUnit(main.feature, main.good_high)}; this one has ${withUnit(main.feature, main.value)}.`;
    const held = join(names(down.slice(0, 3)));
    sentences.push(`${held.charAt(0).toUpperCase()}${held.slice(1)} ${down.length > 1 ? 'hold' : 'holds'} it back most.${comparison}`);
  }
  if (!sentences.length) sentences.push('No single reading moves the estimate much: it sits close to a typical wine of its type.');
  return sentences.join(' ');
}

const DriverRow = ({ driver, scale, index }) => {
  const reduce = useReducedMotion();
  const { feature, value, typical, effect, good_low: goodLow, good_high: goodHigh } = driver;
  const noticeable = Math.abs(effect) >= NOTICEABLE;
  const width = `${Math.min(100, (Math.abs(effect) / scale) * 100)}%`;
  const where = position(driver);

  // Mini scale showing this reading against the good-wine band and the typical value
  const lo = Math.min(value, typical, goodLow);
  const hi = Math.max(value, typical, goodHigh);
  const pad = (hi - lo) * 0.12 || Math.abs(hi) * 0.05 || 1;
  const at = v => `${((v - (lo - pad)) / (hi - lo + 2 * pad)) * 100}%`;

  return (
    <li className="grid grid-cols-1 items-center gap-x-8 gap-y-4 border-b border-charcoal-50/10 py-6 md:grid-cols-12">
      <div className="md:col-span-3">
        <p className="font-serif text-2xl text-charcoal-50">{reading(feature).label}</p>
        <p className="mt-1 text-sm text-charcoal-400">
          {withUnit(feature, value)} <span className="text-charcoal-600">· typical {format(typical, feature)}</span>
        </p>
      </div>

      {/* Effect on the score: left pulls down, right lifts */}
      <div className="md:col-span-5">
        <div className="relative flex h-8 items-center" aria-hidden="true">
          <span className="absolute left-1/2 top-0 h-full w-px bg-charcoal-50/20" />
          <div className="flex w-1/2 justify-end pr-px">
            {effect < 0 && (
              <motion.span
                className={`h-2 rounded-l-full ${noticeable ? 'bg-wine-500' : 'bg-charcoal-600'}`}
                initial={{ width: reduce ? width : 0 }}
                whileInView={{ width }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: index * 0.05 }}
              />
            )}
          </div>
          <div className="flex w-1/2 justify-start pl-px">
            {effect > 0 && (
              <motion.span
                className={`h-2 rounded-r-full ${noticeable ? 'bg-cream-400' : 'bg-charcoal-600'}`}
                initial={{ width: reduce ? width : 0 }}
                whileInView={{ width }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: index * 0.05 }}
              />
            )}
          </div>
        </div>
        <p className={`mt-1 text-center text-xs tracking-wide ${noticeable ? (effect < 0 ? 'text-wine-300' : 'text-cream-300') : 'text-charcoal-500'}`}>
          {noticeable ? `${effect > 0 ? '+' : '−'}${Math.abs(effect).toFixed(2)} points` : 'little effect'}
        </p>
      </div>

      {/* Against wines rated 7 or higher */}
      <div className="md:col-span-4">
        <div className="relative h-6" aria-hidden="true">
          <span className="absolute inset-x-0 top-1/2 h-px bg-charcoal-50/15" />
          <span className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-cream-400/25"
            style={{ left: at(goodLow), width: `calc(${at(goodHigh)} - ${at(goodLow)})` }} />
          <span className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-charcoal-400" style={{ left: at(typical) }} />
          <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-charcoal-50"
            style={{ left: at(value) }} />
        </div>
        <p className="mt-1 text-xs text-charcoal-400">
          {where === 'within' ? 'Within' : where === 'above' ? 'Above' : 'Below'} the usual range of 7+ wines
          <span className="text-charcoal-600"> ({format(goodLow, feature)}–{format(goodHigh, feature)})</span>
        </p>
      </div>
    </li>
  );
};

// How this particular wine's readings moved its score, next to what highly rated wines look like
const ScoreDrivers = ({ result }) => {
  if (!Array.isArray(result?.drivers) || result.drivers.length === 0) return null;

  const drivers = [...result.drivers].sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect));
  const scale = Math.max(0.2, ...drivers.map(d => Math.abs(d.effect)));
  const hasRange = Number.isFinite(result.score_low) && Number.isFinite(result.score_high);

  return (
    <section aria-labelledby="drivers-title" className="border-t border-charcoal-50/10 pt-16">
      <p className="eyebrow mb-12 flex items-center gap-4">
        <span className="font-serif text-xl normal-case italic tracking-normal text-wine-400">V</span> Reading the result
      </p>

      <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <h3 id="drivers-title" className="font-serif text-[clamp(2.5rem,5vw,4.25rem)] font-light leading-[1.05] text-charcoal-50">
            What shaped <span className="italic text-wine-400">this score.</span>
          </h3>
          <p className="mt-8 max-w-xl font-serif text-2xl leading-snug text-charcoal-100">{summarise(result)}</p>
        </div>

        <dl className="grid grid-cols-2 gap-8 self-end md:col-span-5">
          {hasRange && (
            <div className="col-span-2 sm:col-span-1">
              <dt className="eyebrow">Likely range</dt>
              <dd className="mt-3 font-serif text-4xl text-charcoal-50 [font-variant-numeric:lining-nums]">
                {result.score_low.toFixed(1)}<span className="text-charcoal-500"> – </span>{result.score_high.toFixed(1)}
              </dd>
            </div>
          )}
          {result.agreement && (
            <div className="col-span-2 sm:col-span-1">
              <dt className="eyebrow">Model agreement</dt>
              <dd className="mt-3 font-serif text-4xl capitalize italic text-charcoal-50">{result.agreement}</dd>
            </div>
          )}
          <p className="col-span-2 text-sm leading-relaxed text-charcoal-400">
            {hasRange && 'The range is where most of the model’s 100 decision trees place this wine. '}
            {AGREEMENT_TEXT[result.agreement] || ''}
          </p>
        </dl>
      </div>

      <div className="mt-16 hidden grid-cols-12 gap-x-8 text-xs uppercase tracking-label text-charcoal-500 md:grid">
        <span className="col-span-3">Reading</span>
        <span className="col-span-5 flex justify-between"><span>Pulls the score down</span><span>Lifts it</span></span>
        <span className="col-span-4">Compared with wines rated 7+</span>
      </div>
      <ul className="mt-4 border-t border-charcoal-50/10">
        {drivers.map((driver, i) => <DriverRow key={driver.feature} driver={driver} scale={scale} index={i} />)}
      </ul>

      <p className="mt-8 max-w-3xl text-sm leading-relaxed text-charcoal-400">
        Each effect shows how far the score moves when that one reading is swapped for the typical value of this wine type,
        with the others kept as entered. The pale band marks the middle half of wines rated 7 or higher, and the thin line the
        typical wine. These explain the model’s estimate; they are not winemaking advice.
      </p>
    </section>
  );
};

export default ScoreDrivers;
