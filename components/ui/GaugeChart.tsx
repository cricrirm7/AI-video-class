import React from 'react';

interface GaugeChartProps {
  value: number;
  label: string;
}

const GaugeChart: React.FC<GaugeChartProps> = ({ value, label }) => {
  const percentage = Math.min(100, Math.max(0, value));
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  // Calculate stroke offset for a semi-circle (50% of the full circle)
  const strokeDashoffset = circumference - (percentage / 100) * (circumference / 2);

  const getScoreColor = (val: number) => {
    if (val >= 90) return 'text-green-400';
    if (val >= 75) return 'text-sky-400';
    if (val >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getTrackColor = (val: number) => {
    if (val >= 90) return 'stroke-green-400';
    if (val >= 75) return 'stroke-sky-400';
    if (val >= 60) return 'stroke-yellow-400';
    return 'stroke-red-400';
  };
  
  const getGrade = (val: number) => {
    if (val >= 95) return 'A+';
    if (val >= 90) return 'A';
    if (val >= 85) return 'B+';
    if (val >= 80) return 'B';
    if (val >= 75) return 'C+';
    if (val >= 70) return 'C';
    if (val >= 65) return 'D+';
    return 'D';
  }

  const colorClass = getScoreColor(percentage);
  const trackClass = getTrackColor(percentage);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-24">
        <svg className="w-full h-full" viewBox="0 0 120 65">
          <path
            d="M10 60 A50 50 0 0 1 110 60"
            fill="none"
            stroke="#374151"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M10 60 A50 50 0 0 1 110 60"
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
            className={`transition-all duration-1000 ease-out ${trackClass}`}
            style={{
              strokeDasharray: circumference / 2,
              strokeDashoffset: strokeDashoffset,
            }}
          />
        </svg>
        <div className={`absolute bottom-0 left-0 right-0 text-center ${colorClass}`}>
          <span className="text-4xl font-bold">{getGrade(percentage)}</span>
        </div>
      </div>
      <p className="text-sm font-semibold text-gray-300 -mt-2">{label}</p>
    </div>
  );
};

export default GaugeChart;
