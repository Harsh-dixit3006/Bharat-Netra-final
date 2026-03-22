import React from 'react';
import Navbar from './components/Navbar';
import { Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import ArpDetection from './pages/ArpDetection';
import { ToastContainer } from 'react-toastify';

const App = () => {
  return (
    <>
      <ToastContainer className="bg-transparent" />
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/tools/arp-detection" element={<ArpDetection />} />
      </Routes>
    </>
  );
};

export default App;
