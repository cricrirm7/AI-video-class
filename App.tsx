
import React, { useState, useCallback } from 'react';
import FileUpload from './components/FileUpload';
import ProcessingView from './components/ProcessingView';
import ResultsDashboard from './components/ResultsDashboard';
import { processVideo } from './services/videoProcessor';
import type { AnalysisResults } from './types';

type ProcessingState = 'idle' | 'processing' | 'success' | 'error';

const App: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [processingStep, setProcessingStep] = useState<string>('');
  const [analysisResults, setAnalysisResults] = useState<AnalysisResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = useCallback(async (file: File) => {
    setVideoFile(file);
    setProcessingState('processing');
    setError(null);

    try {
      const results = await processVideo(file, setProcessingStep);
      setAnalysisResults(results);
      setProcessingState('success');
    } catch (err) {
      setError('An error occurred during video processing. Please try again.');
      setProcessingState('error');
      console.error(err);
    }
  }, []);

  const handleReset = () => {
    setVideoFile(null);
    setProcessingState('idle');
    setAnalysisResults(null);
    setError(null);
  };
  
  const renderContent = () => {
    switch (processingState) {
      case 'idle':
        return <FileUpload onFileUpload={handleFileUpload} />;
      case 'processing':
        return <ProcessingView step={processingStep} videoName={videoFile?.name || ''} />;
      case 'success':
        return analysisResults && <ResultsDashboard results={analysisResults} videoFile={videoFile!} onReset={handleReset} />;
      case 'error':
        return (
          <div className="flex flex-col items-center justify-center h-screen text-center">
            <h2 className="text-2xl font-bold text-red-500 mb-4">Processing Failed</h2>
            <p className="text-gray-300 mb-6">{error}</p>
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-brand-primary text-white font-semibold rounded-lg hover:bg-brand-secondary transition-colors"
            >
              Try Again
            </button>
          </div>
        );
      default:
        return <FileUpload onFileUpload={handleFileUpload} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
        <header className="py-4 px-8 bg-gray-800/50 backdrop-blur-sm border-b border-gray-700">
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">
                AI Classroom Video Highlights
            </h1>
        </header>
        <main className="p-4 sm:p-8">
            {renderContent()}
        </main>
    </div>
  );
};

export default App;
