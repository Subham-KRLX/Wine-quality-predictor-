import { createContext } from 'react';

// True while the intro screen is showing, so heavy work can wait until it has played
export const IntroContext = createContext(false);
