import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Generator from './pages/Generator';
import Dashboard from './pages/Dashboard';
import VerifyPage from './pages/VerifyPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Generator />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/verify/:id" element={<VerifyPage />} />
      </Routes>
    </BrowserRouter>
  );
}
