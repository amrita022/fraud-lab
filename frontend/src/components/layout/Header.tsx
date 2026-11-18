import React from 'react';
import { useLocation } from 'react-router-dom';

export const Header: React.FC = () => {
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Overview';
      case '/dataset':
        return 'Dataset Explorer';
      case '/models':
        return 'Model Laboratory';
      case '/experiments':
        return 'Experiments';
      case '/comparison':
        return 'Comparative Analysis';
      case '/detection':
        return 'Fraud Detection';
      case '/research':
        return 'Research & Methodology';
      default:
        return 'Research Bench';
    }
  };

  return (
    <header className="h-14 border-b border-slate-800/80 bg-[#0B0F17]/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-2 text-xs">
        <span className="text-slate-500 font-medium">Research</span>
        <span className="text-slate-600">/</span>
        <span className="text-slate-200 font-medium">{getPageTitle()}</span>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-[11px] text-slate-500 font-mono">
          European Cardholder Benchmark
        </span>
      </div>
    </header>
  );
};
