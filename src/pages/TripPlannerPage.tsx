import React from 'react';
import { BuildYourOwnTrip } from '../components/planner/BuildYourOwnTrip';

interface TripPlannerPageProps {
  step?: 1 | 2 | 3 | 4;
}

export const TripPlannerPage: React.FC<TripPlannerPageProps> = ({ step = 1 }) => {
  return (
    <main className="min-h-screen bg-[#f3e3d6]">
      <BuildYourOwnTrip standalonePage activeStep={step} />
    </main>
  );
};
