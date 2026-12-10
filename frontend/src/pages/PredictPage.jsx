import React, { useState, useEffect, useRef } from 'react';
import PredictionForm from '../components/sections/PredictionForm';
import ResultSection from '../components/sections/ResultSection';
import FeatureImportanceSection from '../components/sections/FeatureImportanceSection';
import ScoreDrivers from '../components/sections/ScoreDrivers';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { requestPrediction } from '../lib/prediction';
import SplitText from '../components/ui/SplitText';

const PredictPage = () => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const activeRequest = useRef(null);
  const resultRef = useRef(null);

  useEffect(() => () => activeRequest.current?.abort(), []);

  useEffect(() => {
    if (result) {
      resultRef.current?.focus({ preventScroll: true });
      resultRef.current?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'start',
      });
    }
  }, [result]);

  const handlePredict = async (data, context) => {
    activeRequest.current?.abort();
    const request = new AbortController();
    activeRequest.current = request;
    setLoading(true);
    setError(null);
    setFieldErrors({});
    setResult(null);

    try {
      const apiUrl = import.meta.env.VITE_API_URL?.trim()
        || (import.meta.env.DEV ? 'http://localhost:8000' : '');

      // Clean up data for the API
      const payload = {
        "fixed acidity": data.fixed_acidity,
        "volatile acidity": data.volatile_acidity,
        "citric acid": data.citric_acid,
        "residual sugar": data.residual_sugar,
        "chlorides": data.chlorides,
        "free sulfur dioxide": data.free_sulfur_dioxide,
        "total sulfur dioxide": data.total_sulfur_dioxide,
        "density": data.density,
        "pH": data.pH,
        "sulphates": data.sulphates,
        "alcohol": data.alcohol,
        "type": data.type
      };

      const prediction = await requestPrediction(payload, {
        apiUrl,
        signal: request.signal,
      });
      if (!request.signal.aborted) setResult({ ...prediction, context });
    } catch (err) {
      if (!request.signal.aborted) {
        setError(err.message);
        setFieldErrors(err.fieldErrors || {});
      }
    } finally {
      if (activeRequest.current === request && !request.signal.aborted) {
        setLoading(false);
        activeRequest.current = null;
      }
    }
  };

  return (
    <div className="px-6 pb-32 pt-36 md:px-16 md:pt-44">
      <header className="mb-20 grid grid-cols-1 gap-10 border-b border-charcoal-50/10 pb-16 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="eyebrow mb-8 text-wine-300">N° 03 — The tasting room</p>
          <h1 className="font-serif text-[clamp(3.5rem,9vw,8rem)] font-light leading-[0.88] text-charcoal-50">
            <SplitText text="Analyse" className="block" />
            <SplitText text="a sample." delay={0.2} className="block pl-[0.5em] italic text-wine-400" />
          </h1>
        </div>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 1 }}
          className="max-w-md leading-relaxed text-charcoal-300 md:col-span-5 md:justify-self-end">
          Enter the lab readings of your wine, or start from a real sample. Two models estimate its quality
          on a 0–10 scale and the chance tasters would rate it 7 or higher.
        </motion.p>
      </header>

      <div className="mx-auto max-w-6xl">
        <PredictionForm onSubmit={handlePredict} isLoading={loading} serverErrors={fieldErrors}
          onValuesChange={() => { setResult(null); setError(null); setFieldErrors({}); }} />

        <AnimatePresence>
          {error && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="mt-10 flex items-center gap-3 border-l-2 border-red-400 bg-red-950/30 p-5 text-red-300"
            >
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <p className="font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div id="prediction-result" ref={resultRef} tabIndex={-1} aria-label="Prediction results" className="mt-16 min-h-[200px] scroll-mt-28 space-y-16 outline-none">
          {result && (
            <>
              <ResultSection result={result} />
              <ScoreDrivers result={result} />
              <FeatureImportanceSection
                key={result.quality_score}
                importanceData={result.feature_importance}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictPage;
