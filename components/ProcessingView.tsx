
import React from 'react';
import { Loader } from './ui/Loader';

interface ProcessingViewProps {
  step: string;
  videoName: string;
}

const ProcessingView: React.FC<ProcessingViewProps> = ({ step, videoName }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-150px)] text-center">
      <Loader className="h-12 w-12" />
      <h2 className="text-3xl font-bold mt-8 text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">
        Analyzing Your Classroom...
      </h2>
      <p className="text-gray-400 mt-2 max-w-md">
        Our AI is working its magic on <span className="font-semibold text-gray-300">{videoName}</span>. Please wait a few moments.
      </p>
      <div className="mt-8 text-lg text-gray-300 transition-all duration-500">
        {step}
      </div>
    </div>
  );
};

export default ProcessingView;
