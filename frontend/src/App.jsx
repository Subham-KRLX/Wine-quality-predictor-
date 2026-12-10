import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import MainLayout from './components/layout/MainLayout';
import LandingPage from './pages/LandingPage';
import PredictPage from './pages/PredictPage';
import GlossaryPage from './pages/GlossaryPage';
import EvaluationPage from './pages/EvaluationPage';
import SplashScreen from './components/ui/SplashScreen';
import { IntroContext } from './introContext';

const INTRO_KEY = 'vinopredict-intro-seen';

function shouldShowIntro() {
  try {
    return !sessionStorage.getItem(INTRO_KEY)
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <Routes location={location}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/predict" element={<PredictPage />} />
        <Route path="/glossary" element={<GlossaryPage />} />
        <Route path="/evaluation" element={<EvaluationPage />} />
      </Routes>
    </motion.div>
  );
}

function App() {
  const [isSplashVisible, setIsSplashVisible] = React.useState(shouldShowIntro);

  const handleSplashFinish = React.useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // Storage can be unavailable in private modes; the intro then simply shows again.
    }
    setIsSplashVisible(false);
  }, []);

  return (
    <IntroContext.Provider value={isSplashVisible}>
      <Router>
        {isSplashVisible && <SplashScreen finishLoading={handleSplashFinish} />}
        <MainLayout>
          <AnimatedRoutes />
        </MainLayout>
      </Router>
    </IntroContext.Provider>
  );
}

export default App;
