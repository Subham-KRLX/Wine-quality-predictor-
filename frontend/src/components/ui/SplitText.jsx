import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// Reveals text letter by letter (or word by word), each piece rising out of a mask.
const SplitText = ({ text, as: Tag = 'span', by = 'char', delay = 0, stagger = 0.035, className = '', inView = false }) => {
  const reduce = useReducedMotion();
  const words = text.split(' ');
  const trigger = inView
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '-10% 0px' } }
    : { initial: 'hidden', animate: 'show' };
  let index = 0;

  return (
    <Tag className={className}>
      <span className="sr-only">{text} </span>
      <motion.span aria-hidden="true" className="inline" {...trigger}
        transition={{ staggerChildren: reduce ? 0 : stagger, delayChildren: delay }}>
        {words.map((word, w) => (
          <span key={w} className="inline-block whitespace-nowrap">
            {(by === 'word' ? [word] : [...word]).map(piece => {
              index += 1;
              return (
                <span key={index} className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
                  <motion.span
                    className="inline-block"
                    variants={{
                      hidden: reduce ? { opacity: 0 } : { y: '110%', rotate: 4 },
                      show: reduce ? { opacity: 1 } : { y: '0%', rotate: 0 },
                    }}
                    transition={{ duration: reduce ? 0.3 : 0.9, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {piece}
                  </motion.span>
                </span>
              );
            })}
            {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
};

export default SplitText;
