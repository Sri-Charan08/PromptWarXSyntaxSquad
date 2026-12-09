import React from 'react';
import Checklist from '../components/Checklist.jsx';

export default function ChecklistPage({ plan, onUpdateChecklist }) {
  if (!plan) return null;

  return (
    <div className="space-y-5">
      <Checklist
        checklist={plan.checklist}
        eventDate={plan.input?.eventDate}
        onUpdateChecklist={onUpdateChecklist}
      />
    </div>
  );
}
