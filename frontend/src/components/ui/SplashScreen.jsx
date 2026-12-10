import React, { useEffect } from 'react';

const NAME = 'VinoPredict';
// Matches the end of the exit animation in index.css
const DURATION_MS = 3600;

// Intro: a thin stream of wine falls, lands as a drop and ripples out, the name rises
// from it, then the screen lifts away in two layers. Everything runs as CSS animation
// on transforms and opacity, so it stays smooth while the 3D scene loads.
export default function SplashScreen({ finishLoading }) {
  useEffect(() => {
    const timer = setTimeout(finishLoading, DURATION_MS);
    return () => clearTimeout(timer);
  }, [finishLoading]);

  return (
    <div role="status" aria-label="Loading VinoPredict" className="fixed inset-0 z-[100]">
      <div className="splash-under absolute inset-0 bg-wine-800" />
      <div className="splash-panel absolute inset-0 flex items-center justify-center overflow-hidden bg-ink text-charcoal-50">
        <div className="splash-content relative flex flex-col items-center">
          <span className="splash-stream" />
          <span className="splash-drop" />
          <span className="splash-ripple" />
          <span className="splash-ripple splash-ripple-late" />

          <h1 className="relative font-serif text-[clamp(3.25rem,11vw,10rem)] font-light italic leading-[1]">
            <span className="sr-only">{NAME}</span>
            <span aria-hidden="true">
              {[...NAME].map((letter, i) => (
                <span key={i} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                  <span className="splash-letter" style={{ animationDelay: `${0.95 + i * 0.045}s` }}>{letter}</span>
                </span>
              ))}
            </span>
          </h1>
          <p className="splash-tagline eyebrow mt-6 text-charcoal-300">Wine quality, read from chemistry</p>
        </div>
      </div>
    </div>
  );
}
