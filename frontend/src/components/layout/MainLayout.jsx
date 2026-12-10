import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import Cursor from '../ui/Cursor';

const MainLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="noise-bg" aria-hidden="true" />
      <Cursor />
      <Navbar />
      <main className="relative z-[1] flex-grow">
        {children}
      </main>
      <div className="relative z-[1]">
        <Footer />
      </div>
    </div>
  );
};

export default MainLayout;
