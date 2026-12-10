import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Loader2, ArrowUpRight } from 'lucide-react';
import Tooltip from '../ui/Tooltip';
import { validateMeasurement } from '../../lib/validation';
import { getRangeWarnings, measurementUnits } from '../../lib/wineReference';
import report from '../../data/evaluation.json';

const fieldGroups = [
  {
    title: "Acidity & pH",
    fields: [
      { name: "fixed_acidity", label: "Fixed Acidity", tooltip: "Acids that don't evaporate easily, contributing to wine structure.", placeholder: "e.g. 7.4" },
      { name: "volatile_acidity", label: "Volatile Acidity", tooltip: "Acetic acid levels; high levels lead to an unpleasant vinegar taste.", placeholder: "e.g. 0.7" },
      { name: "citric_acid", label: "Citric Acid", tooltip: "Adds freshness and flavor to wines.", placeholder: "e.g. 0.0" },
      { name: "pH", label: "pH Level", tooltip: "Balance of acidity and alkalinity (0=acidic, 14=basic).", placeholder: "e.g. 3.51" },
    ]
  },
  {
    title: "Sugar & Body",
    fields: [
      { name: "residual_sugar", label: "Residual Sugar", tooltip: "Amount of sugar remaining after fermentation finishes.", placeholder: "e.g. 1.9" },
      { name: "density", label: "Density", tooltip: "Weight of the wine compared to water.", placeholder: "e.g. 0.9978" },
      { name: "alcohol", label: "Alcohol", tooltip: "The percentage of alcohol content.", placeholder: "e.g. 9.4" },
    ]
  },
  {
    title: "Chemical Signatures",
    fields: [
      { name: "chlorides", label: "Chlorides", tooltip: "Amount of salt in the wine.", placeholder: "e.g. 0.076" },
      { name: "free_sulfur_dioxide", label: "Free SO2", tooltip: "Prevents microbial growth and oxidation.", placeholder: "e.g. 11.0" },
      { name: "total_sulfur_dioxide", label: "Total SO2", tooltip: "Total of free and bound sulfur dioxide in the wine.", placeholder: "e.g. 34.0" },
      { name: "sulphates", label: "Sulphates", tooltip: "Additive which acts as an antimicrobial and antioxidant.", placeholder: "e.g. 0.56" },
    ]
  }
];

const PredictionForm = ({ onSubmit, isLoading, serverErrors, onValuesChange }) => {
  const [sample, setSample] = useState(null);
  const { register, handleSubmit, watch, reset, setError, setFocus, formState: { errors } } = useForm({
    defaultValues: {
      type: '0',
      fixed_acidity: 7.4,
      volatile_acidity: 0.7,
      citric_acid: 0,
      residual_sugar: 1.9,
      chlorides: 0.076,
      free_sulfur_dioxide: 11,
      total_sulfur_dioxide: 34,
      density: 0.9978,
      pH: 3.51,
      sulphates: 0.56,
      alcohol: 9.4
    }
  });

  const values = watch();
  const wineType = values.type;
  const rangeWarnings = getRangeWarnings(values, report.reference_ranges);
  useEffect(() => {
    const entries = Object.entries(serverErrors || {});
    entries.forEach(([name, message]) => setError(name, { type: 'server', message }));
    if (entries.length) setFocus(entries[0][0]);
  }, [serverErrors, setError, setFocus]);

  const labels = Object.fromEntries(fieldGroups.flatMap(group => group.fields.map(field => [field.name, field.label])));

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}>
      <form noValidate aria-busy={isLoading}
        onChange={() => { setSample(null); onValuesChange?.(); }}
        onSubmit={handleSubmit(data => onSubmit({ ...data, type: Number(data.type) }, { sample, rangeWarnings }))}
        className="space-y-16">
        <section aria-label="Example wine readings" className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <span className="eyebrow">Start from a real dataset sample</span>
          <div className="flex flex-wrap gap-3">
            {report.samples.map(preset => (
              <button key={preset.name} type="button" disabled={isLoading}
                className="min-h-11 rounded-full border border-charcoal-50/25 px-5 py-2 text-sm text-charcoal-100 transition-colors duration-500 hover:border-charcoal-50 hover:bg-charcoal-50 hover:text-ink disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-wine-300"
                onClick={() => { onValuesChange?.(); reset(preset.values); setSample(preset); }}>
                {preset.name}
              </button>
            ))}
          </div>
        </section>
        {sample && <p role="status" className="-mt-10 text-sm text-charcoal-300">
          {sample.name}: recorded human rating {sample.actual_quality}/10. Dataset row {sample.dataset_row + 1} (excluding header).
          {' '}This is an example, not an accuracy test; it may have appeared in production training data.
        </p>}

        {Object.keys(errors).length > 0 && (
          <div role="alert" className="border-l-2 border-red-400 bg-red-950/30 p-5 text-red-300">
            <p className="font-medium">Correct these readings to calculate wine quality:</p>
            <ul className="mt-2 space-y-2">
              {Object.entries(errors).map(([name, error]) => (
                <li key={name}>
                  <button type="button" onClick={() => setFocus(name)} className="text-left underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
                    {labels[name] || 'Wine type'}: {error.message || 'Choose a wine type'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {rangeWarnings.length > 0 && <aside aria-label="Readings outside reference range" className="border-l-2 border-cream-400 bg-cream-900/20 p-5 text-cream-300">
          <h2 className="font-sans text-base font-medium">Some readings are outside the reference training range</h2>
          <p className="mt-2 text-sm">You can still calculate an estimate, but it may be unreliable. These are observed benchmark ranges, not safety limits.</p>
          <ul className="mt-3 space-y-2 text-sm">
            {rangeWarnings.map(item => <li key={item.name}>
              <button type="button" onClick={() => setFocus(item.name)} className="text-left underline underline-offset-4">
                {labels[item.name]}: {item.value} {measurementUnits[item.name]} (observed {item.min}–{item.max})
              </button>
            </li>)}
          </ul>
          <p className="mt-3 text-sm">Values within these ranges can still form unfamiliar combinations.</p>
        </aside>}

        {/* Wine type */}
        <fieldset disabled={isLoading} className="grid grid-cols-1 gap-6 border-t border-charcoal-50/10 pt-10 md:grid-cols-12">
          <legend className="sr-only">Wine type</legend>
          <p aria-hidden="true" className="flex items-baseline gap-4 md:col-span-4">
            <span className="font-serif text-xl italic text-wine-400">00</span>
            <span className="font-serif text-3xl text-charcoal-50">Wine type</span>
          </p>
          <div className="flex items-baseline gap-10 md:col-span-8">
            {[['0', 'Red'], ['1', 'White']].map(([value, name]) => (
              <label key={value}
                className={`group relative cursor-pointer font-serif text-[clamp(3rem,7vw,5.5rem)] leading-none transition-colors duration-500 focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-wine-300 ${wineType === value ? (value === '0' ? 'italic text-wine-400' : 'italic text-cream-300') : 'text-charcoal-600 hover:text-charcoal-300'}`}>
                <input type="radio" value={value} {...register('type', { required: true })} className="sr-only" />
                {name}
                <span className={`absolute -bottom-2 left-0 h-px bg-current transition-all duration-700 ${wineType === value ? 'w-full' : 'w-0'}`} />
              </label>
            ))}
          </div>
        </fieldset>

        {/* Readings */}
        {fieldGroups.map((group, i) => (
          <section key={group.title} aria-labelledby={`group-${i}`} className="grid grid-cols-1 gap-10 border-t border-charcoal-50/10 pt-10 md:grid-cols-12">
            <h3 id={`group-${i}`} className="flex items-baseline gap-4 md:col-span-4">
              <span className="font-serif text-xl italic text-wine-400">0{i + 1}</span>
              <span className="font-serif text-3xl text-charcoal-50">{group.title}</span>
            </h3>
            <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 md:col-span-8">
              {group.fields.map((field) => (
                <div key={field.name}>
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={`wine-${field.name}`} className="eyebrow text-charcoal-300">
                      {field.label}
                      {measurementUnits[field.name] && <span className="ml-2 normal-case tracking-normal text-charcoal-500">{measurementUnits[field.name]}</span>}
                    </label>
                    <Tooltip text={field.tooltip} label={`About ${field.label}`} />
                  </div>
                  <input
                    id={`wine-${field.name}`}
                    disabled={isLoading}
                    aria-invalid={Boolean(errors[field.name])}
                    aria-describedby={errors[field.name] ? `error-${field.name}` : undefined}
                    type="number"
                    step="any"
                    {...register(field.name, {
                      required: 'Enter a value',
                      valueAsNumber: true,
                      validate: (value, values) => validateMeasurement(field.name, value, values),
                      deps: field.name === 'free_sulfur_dioxide' ? ['total_sulfur_dioxide'] : undefined
                    })}
                    placeholder={field.placeholder}
                    className="field-line mt-2"
                  />
                  {errors[field.name] && <p id={`error-${field.name}`} role="alert" className="mt-2 text-xs text-red-400">{errors[field.name].message || "Required"}</p>}
                </div>
              ))}
            </div>
          </section>
        ))}

        <button
          type="submit"
          disabled={isLoading}
          className="group relative flex w-full items-center justify-between overflow-hidden rounded-full border border-charcoal-50/25 px-8 py-6 text-left transition-colors duration-500 hover:border-wine-500 disabled:opacity-60 md:px-12"
        >
          <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-wine-600 transition-transform duration-700 ease-out group-hover:scale-x-100" />
          {isLoading ? (
            <span className="relative flex items-center gap-4 font-serif text-3xl italic md:text-4xl">
              <Loader2 aria-hidden="true" className="h-7 w-7 animate-spin" />
              <span role="status">Tasting your sample…</span>
            </span>
          ) : (
            <>
              <span className="relative font-serif text-3xl text-charcoal-50 md:text-5xl">Pour &amp; <span className="italic">analyse</span></span>
              <ArrowUpRight className="relative h-8 w-8 transition-transform duration-500 group-hover:rotate-45 md:h-10 md:w-10" />
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
};

export default PredictionForm;
