import React from 'react';
import RiskReport from '../components/RiskReport.jsx';

export default function RiskCenter({ plan, onAutoFix }) {
  if (!plan) return null;

  return (
    <div className="space-y-5">
      <RiskReport plan={plan} onAutoFix={onAutoFix} />
    </div>
  );
}
