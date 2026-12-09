import React from 'react';
import Timeline from '../components/Timeline.jsx';

export default function Schedule({ plan, onUpdateSchedule }) {
  if (!plan) return null;

  return (
    <div className="space-y-5">
      <Timeline
        schedule={plan.schedule}
        eventInput={plan.input}
        onUpdateSchedule={onUpdateSchedule}
      />
    </div>
  );
}
