import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { Overview } from './pages/Overview';
import { DatasetExplorer } from './pages/DatasetExplorer';
import { ModelLaboratory } from './pages/ModelLaboratory';
import { Experiments } from './pages/Experiments';
import { ComparativeAnalysis } from './pages/ComparativeAnalysis';
import { FraudDetection } from './pages/FraudDetection';
import { ResearchMethodology } from './pages/ResearchMethodology';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Overview />} />
          <Route path="dataset" element={<DatasetExplorer />} />
          <Route path="models" element={<ModelLaboratory />} />
          <Route path="experiments" element={<Experiments />} />
          <Route path="comparison" element={<ComparativeAnalysis />} />
          <Route path="detection" element={<FraudDetection />} />
          <Route path="research" element={<ResearchMethodology />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
