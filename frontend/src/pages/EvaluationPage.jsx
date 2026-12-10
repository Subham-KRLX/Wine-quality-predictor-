import React from 'react';
import report from '../data/evaluation.json';
import goodWine from '../data/good-wine-report.json';
import SplitText from '../components/ui/SplitText';

const percent = value => `${Math.round(value * 100)}%`;

const EvaluationPage = () => (
  <div className="px-6 pb-32 pt-36 md:px-16 md:pt-44">
    <div className="mx-auto max-w-6xl space-y-24">
      <header className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="eyebrow mb-8 text-wine-300">N° 04 — UCI Wine Quality</p>
          <h1 className="font-serif text-[clamp(3.5rem,9vw,8rem)] font-light leading-[0.88] text-charcoal-50">
            <SplitText text="Model" className="block" />
            <SplitText text="evaluation." delay={0.2} className="block pl-[0.5em] italic text-wine-400" />
          </h1>
        </div>
        <p className="max-w-md leading-relaxed text-charcoal-300 md:col-span-5 md:justify-self-end">
          A reproducible comparison on unseen samples. Models were selected using cross-validation,
          then evaluated on a separate test set. The score benchmark does not replace or measure the older hosted score model.
        </p>
      </header>

      <section aria-label="Dataset and split" className="grid grid-cols-2 gap-10 border-y border-charcoal-50/10 py-12 md:grid-cols-4">
        {[[report.sample_count, 'Total samples'], [report.train_count, 'Training samples'],
          [report.test_count, 'Test samples'], [report.duplicate_feature_rows, 'Repeated measurement rows']].map(([value, label]) => (
          <div key={label}><p className="font-serif text-6xl font-light text-charcoal-50">{value.toLocaleString()}</p><p className="eyebrow mt-3">{label}</p></div>
        ))}
      </section>

      <section>
        <h2 className="mb-6 font-serif text-5xl text-charcoal-50">How the comparison works</h2>
        <p className="text-charcoal-300 leading-relaxed">{report.method} Identical measurements cannot appear on both sides of a split. Scaling is fitted inside each training fold.</p>
        <p className="mt-3 text-charcoal-300">Selected by cross-validation: <strong className="font-serif text-xl font-normal italic text-wine-400">{report.selected}</strong>. Lower mean absolute error (MAE) is better.</p>
        <div className="overflow-x-auto mt-5">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Cross-validation on training data</caption>
            <thead><tr className="eyebrow border-b border-charcoal-50/20"><th scope="col" className="p-4 font-medium">Model</th><th scope="col" className="p-4 font-medium">Mean MAE</th><th scope="col" className="p-4 font-medium">Fold standard deviation</th></tr></thead>
            <tbody>{report.validation.map(row => <tr key={row.name} className="border-b border-charcoal-50/10 transition-colors hover:bg-wine-900/30"><th scope="row" className="p-4 font-serif text-xl font-normal text-charcoal-50">{row.name}</th><td className="p-4 tabular-nums text-charcoal-200">{row.cv_mae.toFixed(3)}</td><td className="p-4 tabular-nums text-charcoal-200">{row.cv_std.toFixed(3)}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-6 font-serif text-5xl text-charcoal-50">Untouched test results</h2>
        <p className="text-charcoal-300">MAE is the average error in quality points, not an accuracy percentage. R² measures improvement over predicting the test-set mean.</p>
        <div className="overflow-x-auto mt-5">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Test-set model comparison</caption>
            <thead><tr className="eyebrow border-b border-charcoal-50/20">{['Model', 'MAE', 'RMSE', 'R²', 'Within 1 point'].map(label => <th key={label} scope="col" className="whitespace-nowrap p-4 font-medium">{label}</th>)}</tr></thead>
            <tbody>{report.test_results.map(row => <tr key={row.name} className="border-b border-charcoal-50/10 transition-colors hover:bg-wine-900/30"><th scope="row" className="p-4 font-serif text-xl font-normal text-charcoal-50">{row.name}</th><td className="p-4 tabular-nums text-charcoal-200">{row.mae.toFixed(3)}</td><td className="p-4 tabular-nums text-charcoal-200">{row.rmse.toFixed(3)}</td><td className="p-4 tabular-nums text-charcoal-200">{row.r2.toFixed(3)}</td><td className="p-4 tabular-nums text-charcoal-200">{(row.within_one_point * 100).toFixed(1)}%</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-6 font-serif text-5xl text-charcoal-50">Where the selected model struggles</h2>
        <p className="text-charcoal-300">Rare ratings have fewer examples. Read their errors alongside sample counts; an overall average can hide poor performance at the extremes.</p>
        <div className="overflow-x-auto mt-5">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Selected model error by actual quality rating</caption>
            <thead><tr className="eyebrow border-b border-charcoal-50/20">{['Actual rating', 'Test samples', 'Mean prediction', 'MAE'].map(label => <th key={label} scope="col" className="whitespace-nowrap p-4 font-medium">{label}</th>)}</tr></thead>
            <tbody>{report.test_results.find(row => row.name === report.selected).by_rating.map(row => <tr key={row.rating} className="border-b border-charcoal-50/10 transition-colors hover:bg-wine-900/30"><th scope="row" className="p-4 font-serif text-xl font-normal text-charcoal-50">{row.rating}</th><td className="p-4 tabular-nums text-charcoal-200">{row.count}</td><td className="p-4 tabular-nums text-charcoal-200">{row.mean_prediction.toFixed(2)}</td><td className="p-4 tabular-nums text-charcoal-200">{row.mae.toFixed(3)}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-6 font-serif text-5xl text-charcoal-50">Finding good wines</h2>
        <p className="text-charcoal-300 leading-relaxed">
          The score model rarely predicts 7 or higher, so a separate Extra Trees classifier decides the Good label.
          These results measure the saved classifier on test wines it never saw in training.
        </p>
        <dl className="mt-10 grid grid-cols-1 gap-10 border-t border-charcoal-50/10 pt-10 sm:grid-cols-2">
          <div><dt className="eyebrow">Good wines found (recall)</dt><dd className="mt-3 font-serif text-7xl font-light text-charcoal-50">{percent(goodWine.test.recall)} <span className="font-sans text-sm text-charcoal-400">{goodWine.test.correct} of {goodWine.test.good_wines}</span></dd></div>
          <div><dt className="eyebrow">Good labels that are correct (precision)</dt><dd className="mt-3 font-serif text-7xl font-light text-charcoal-50">{percent(goodWine.test.precision)} <span className="font-sans text-sm text-charcoal-400">{goodWine.test.correct} of {goodWine.test.labelled_good}</span></dd></div>
        </dl>
        <p className="mt-5 text-charcoal-300">A wine is labelled Good when its estimated chance is at least {percent(goodWine.threshold)}. That threshold was chosen on training data only.</p>
      </section>

      <footer className="space-y-3 border-t border-charcoal-50/10 pt-8 text-xs text-charcoal-400">
        <p>scikit-learn {report.sklearn_version} · Random seed {report.seed} · 3-fold grouped cross-validation</p>
        <p className="break-all">Dataset SHA-256: {report.dataset_sha256}</p>
        <a href={report.source} target="_blank" rel="noopener noreferrer" className="link-line inline-block text-wine-300">Dataset source and documentation</a>
      </footer>
    </div>
  </div>
);

export default EvaluationPage;
