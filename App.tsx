import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import Dashboard from './pages/Dashboard';
import Sources from './pages/Sources';
import Pipeline from './pages/Pipeline';
import Reports from './pages/Reports';
import ReportView from './pages/ReportView';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sources" element={<Sources />} />
          <Route path="/run" element={<Pipeline />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/reports/:id" element={<ReportView />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;