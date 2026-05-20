import React, { useState, useEffect } from 'react';
import type { AnalysisResults, Clip, ExportSettings } from '../types';
import ClipList from './ClipList';
import VideoPreview from './VideoPreview';
import ExportControls from './ExportControls';
import Analytics from './Analytics';
import Button from './ui/Button';

interface ResultsDashboardProps {
  results: AnalysisResults;
  videoFile: File;
  onReset: () => void;
}

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ results, videoFile, onReset }) => {
  const [clipView, setClipView] = useState({ title: 'Generated Clips', clips: results.clips });
  const [selectedClip, setSelectedClip] = useState<Clip | null>(results.clips[0] || null);
  const [exportSettings, setExportSettings] = useState<ExportSettings>({
    clipLength: 30,
    aspectRatio: '16:9',
    quality: '1080p',
    subtitles: true,
    audioCleanup: true,
    backgroundMusic: 'inspirational-upbeat',
    downloadMode: 'single',
  });
  const [activeTab, setActiveTab] = useState<'export' | 'analytics'>('export');
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadingClipId, setDownloadingClipId] = useState<string | null>(null);


  const videoUrl = URL.createObjectURL(videoFile);
  
  useEffect(() => {
    if (!clipView.clips.find(c => c.id === selectedClip?.id)) {
        setSelectedClip(clipView.clips[0] || null);
    }
  }, [clipView, selectedClip]);

  const handleWatchDistractionClips = (title: string, clips: Clip[]) => {
      setClipView({ title, clips });
  };

  const handleShowHighlights = () => {
      setClipView({ title: 'Generated Clips', clips: results.clips });
  };

  const downloadFile = (url: string, filename: string): Promise<void> => {
    return new Promise((resolve) => {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(resolve, 300);
    });
  };

  const clipVideo = (sourceUrl: string, startTime: number, endTime: number): Promise<{blob: Blob, fileExtension: string}> => {
      return new Promise((resolve, reject) => {
          const mimeType = MediaRecorder.isTypeSupported('video/mp4') ? 'video/mp4' : 'video/webm';
          const fileExtension = mimeType.split('/')[1].split(';')[0];

          const videoEl = document.createElement('video');
          videoEl.crossOrigin = 'anonymous';
          
          // CRITICAL: Must not be muted to capture audio.
          // The audio is routed to a MediaStreamDestination, so it won't play out loud.
          videoEl.muted = false;

          const canvasEl = document.createElement('canvas');
          const ctx = canvasEl.getContext('2d');
          
          if (!ctx) {
              return reject(new Error('Canvas 2D context is not available.'));
          }
          
          videoEl.onloadedmetadata = () => {
              canvasEl.width = videoEl.videoWidth;
              canvasEl.height = videoEl.videoHeight;
              videoEl.currentTime = startTime;
          };

          videoEl.onseeked = () => {
              // FIX: Cast window to `any` to allow for legacy `webkitAudioContext` for browser compatibility, resolving TypeScript error.
              const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
              const sourceNode = audioContext.createMediaElementSource(videoEl);
              const destinationNode = audioContext.createMediaStreamDestination();
              sourceNode.connect(destinationNode);
              // Also connect to the main destination and mute it to keep the audio clock running.
              const gainNode = audioContext.createGain();
              gainNode.gain.value = 0;
              sourceNode.connect(gainNode);
              gainNode.connect(audioContext.destination);
              
              const videoStream = canvasEl.captureStream();
              const audioStream = destinationNode.stream;

              const combinedStream = new MediaStream([
                  ...videoStream.getVideoTracks(),
                  ...audioStream.getAudioTracks(),
              ]);

              const recorder = new MediaRecorder(combinedStream, { mimeType });
              const chunks: BlobPart[] = [];

              recorder.ondataavailable = (event) => {
                  if (event.data.size > 0) chunks.push(event.data);
              };

              recorder.onstop = () => {
                  const blob = new Blob(chunks, { type: mimeType });
                  resolve({ blob, fileExtension });
                  audioContext.close().catch(console.error);
                  sourceNode.disconnect();
                  gainNode.disconnect();
              };

              recorder.onerror = (e) => reject(new Error(`MediaRecorder error: ${e}`));

              videoEl.play().then(() => {
                  recorder.start();
                  function drawFrame() {
                      if (videoEl.currentTime < endTime && !videoEl.paused) {
                          ctx.drawImage(videoEl, 0, 0, canvasEl.width, canvasEl.height);
                          requestAnimationFrame(drawFrame);
                      } else {
                          if (recorder.state === 'recording') recorder.stop();
                      }
                  }
                  drawFrame();
              }).catch(reject);
          };

          videoEl.onerror = () => {
              let errorMsg = 'An unknown video error occurred.';
              switch (videoEl.error?.code) {
                  case MediaError.MEDIA_ERR_ABORTED:
                      errorMsg = 'The video playback was aborted.';
                      break;
                  case MediaError.MEDIA_ERR_NETWORK:
                      errorMsg = 'A network error caused the video download to fail.';
                      break;
                  case MediaError.MEDIA_ERR_DECODE:
                      errorMsg = 'The video could not be decoded. The file may be corrupt or in an unsupported format.';
                      break;
                  case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
                      errorMsg = 'The video source format is not supported.';
                      break;
              }
              reject(new Error(errorMsg));
          };
          
          videoEl.src = sourceUrl;
      });
  };

  const handleDownloadClip = async (clip: Clip) => {
      if (downloadingClipId || isDownloading) return;
      setDownloadingClipId(clip.id);
      
      try {
          const { blob, fileExtension } = await clipVideo(videoUrl, clip.startTime, clip.endTime);
          const blobUrl = URL.createObjectURL(blob);
          await downloadFile(blobUrl, `clip_${clip.id.split('_')[1]}.${fileExtension}`);
          URL.revokeObjectURL(blobUrl);
      } catch (error: any) {
          console.error('Failed to clip and download video:', error);
          alert(`Sorry, there was an error creating your video clip: ${error.message}`);
      } finally {
          setDownloadingClipId(null);
      }
  };


  const handleDownload = async () => {
      if (isDownloading || downloadingClipId) return;
      setIsDownloading(true);

      try {
        const { downloadMode } = exportSettings;
        const clipsToDownload = results.clips;

        if (downloadMode === 'single') {
          if (clipsToDownload.length > 0) {
            const clip = clipsToDownload[0];
            setDownloadingClipId(clip.id);
            const { blob, fileExtension } = await clipVideo(videoUrl, clip.startTime, clip.endTime);
            const blobUrl = URL.createObjectURL(blob);
            await downloadFile(blobUrl, `highlight_reel.${fileExtension}`);
            URL.revokeObjectURL(blobUrl);
          }
        } else if (downloadMode === 'multiple' || downloadMode === 'zip') {
          if (downloadMode === 'zip') {
            alert("This will download all clips as a ZIP file. As this is a demo, clips will be downloaded individually.");
          }
          for (const clip of clipsToDownload) {
            setDownloadingClipId(clip.id); 
            const { blob, fileExtension } = await clipVideo(videoUrl, clip.startTime, clip.endTime);
            const blobUrl = URL.createObjectURL(blob);
            await downloadFile(blobUrl, `classroom_highlight_${clip.id.split('_')[1]}.${fileExtension}`);
            URL.revokeObjectURL(blobUrl);
          }
        }
      } catch (error: any) {
        console.error("Download failed:", error);
        alert(`An error occurred during the download process: ${error.message}`);
      } finally {
        setIsDownloading(false);
        setDownloadingClipId(null);
      }
  };

  const renderActiveTab = () => {
    switch(activeTab) {
      case 'export':
        return <ExportControls 
                  settings={exportSettings} 
                  onSettingsChange={setExportSettings}
                  onDownload={handleDownload}
                  isDownloading={isDownloading || !!downloadingClipId}
               />;
      case 'analytics':
        return <Analytics results={results} onWatchDistractionClips={handleWatchDistractionClips} />;
      default:
        return null;
    }
  }

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Analysis Complete</h2>
        <Button onClick={onReset} variant="secondary">Upload Another Video</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {/* Left Column: Clip List */}
        <div className="lg:col-span-1 xl:col-span-1 bg-gray-800 rounded-xl p-4 overflow-y-auto max-h-[calc(100vh-200px)]">
          <ClipList
            title={clipView.title}
            clips={clipView.clips}
            selectedClip={selectedClip}
            onSelectClip={setSelectedClip}
            onDownloadClip={handleDownloadClip}
            downloadingClipId={downloadingClipId}
            onShowHighlights={handleShowHighlights}
            isFilteredView={clipView.title !== 'Generated Clips'}
          />
        </div>

        {/* Middle Column: Video Preview */}
        <div className="lg:col-span-2 xl:col-span-2">
           {selectedClip ? (
              <VideoPreview clip={selectedClip} videoUrl={videoUrl} />
            ) : (
              <div className="bg-gray-900 rounded-xl overflow-hidden shadow-2xl aspect-video flex items-center justify-center">
                <p className="text-gray-400">No clips to display.</p>
              </div>
            )}
        </div>

        {/* Right Column: Controls & Analytics */}
        <div className="lg:col-span-3 xl:col-span-1 bg-gray-800 rounded-xl p-4">
            <div className="flex border-b border-gray-700 mb-4">
                <button 
                    onClick={() => setActiveTab('export')}
                    className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'export' ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-gray-400 hover:text-white'}`}
                >
                    Export
                </button>
                <button 
                    onClick={() => setActiveTab('analytics')}
                    className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'analytics' ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-gray-400 hover:text-white'}`}
                >
                    Analytics
                </button>
            </div>

            {renderActiveTab()}
        </div>
      </div>
    </div>
  );
};

export default ResultsDashboard;