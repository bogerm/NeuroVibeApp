import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Onboarding from './pages/Onboarding';
import MemoryPalace from './pages/MemoryPalace';
import ReadingDrill from './pages/ReadingDrill';
import Profile from './pages/Profile';
import { AppProvider } from './store';

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Onboarding />} />
            <Route path="/palace" element={<MemoryPalace />} />
            <Route path="/reading" element={<ReadingDrill />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
    </AppProvider>
  );
};

export default App;