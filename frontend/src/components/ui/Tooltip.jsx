import React, { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle } from 'lucide-react';

const Tooltip = ({ text, label = 'More information' }) => {
  const [show, setShow] = useState(false);
  const tooltipId = useId();

  return (
    <div className="relative inline-block ml-1">
      <button
        type="button"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onFocus={() => setShow(true)}
        onBlur={() => setShow(false)}
        onKeyDown={event => { if (event.key === 'Escape') setShow(false); }}
        aria-label={label}
        aria-describedby={show ? tooltipId : undefined}
        className="flex h-11 w-11 items-center justify-center text-charcoal-500 transition-colors hover:text-wine-400 focus-visible:text-wine-400 focus-visible:outline focus-visible:outline-1 focus-visible:outline-wine-400"
      >
        <HelpCircle className="w-4 h-4" />
      </button>
      <AnimatePresence>
        {show && (
          <motion.div
            id={tooltipId}
            role="tooltip"
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-charcoal-800 border border-charcoal-50/10 rounded-md shadow-xl text-xs leading-relaxed text-charcoal-200 text-center pointer-events-none"
          >
            {text}
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-charcoal-800" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Tooltip;
