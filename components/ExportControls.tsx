
import React from 'react';
import type { ExportSettings, AspectRatio, ExportQuality, DownloadMode } from '../types';
import Button from './ui/Button';
import Select from './ui/Select';
import Switch from './ui/Switch';
import { Loader } from './ui/Loader';
import { DownloadIcon } from './icons/DownloadIcon';

interface ExportControlsProps {
  settings: ExportSettings;
  onSettingsChange: (settings: ExportSettings) => void;
  onDownload: () => void;
  isDownloading: boolean;
}

const ExportControls: React.FC<ExportControlsProps> = ({ settings, onSettingsChange, onDownload, isDownloading }) => {
  const handleChange = <K extends keyof ExportSettings,>(key: K, value: ExportSettings[K]) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  const aspectRatios: { value: AspectRatio; label: string }[] = [
    { value: '9:16', label: 'Vertical (9:16)' },
    { value: '1:1', label: 'Square (1:1)' },
    { value: '16:9', label: 'Horizontal (16:9)' },
  ];
  
  const qualities: { value: ExportQuality; label: string }[] = [
    { value: '720p', label: '720p (HD)' },
    { value: '1080p', label: '1080p (Full HD)' },
    { value: '4K', label: '4K (Ultra HD)' },
  ];
  
  const downloadModes: { value: DownloadMode; label: string }[] = [
    { value: 'single', label: 'Highlight Reel' },
    { value: 'multiple', label: 'Multiple Files' },
    { value: 'zip', label: 'ZIP Archive' },
  ];

  const musicOptions = [
    { value: 'none', label: 'None' },
    { value: 'inspirational-upbeat', label: 'Inspirational' },
    { value: 'chill-lofi', label: 'Chill Lo-fi' },
    { value: 'energetic-pop', label: 'Energetic Pop' },
  ];

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex-grow space-y-6">
        <Select
          label="Aspect Ratio"
          value={settings.aspectRatio}
          onChange={(e) => handleChange('aspectRatio', e.target.value as AspectRatio)}
          options={aspectRatios}
        />
        <Select
          label="Export Quality"
          value={settings.quality}
          onChange={(e) => handleChange('quality', e.target.value as ExportQuality)}
          options={qualities}
        />
        <Select
          label="Download Mode"
          value={settings.downloadMode}
          onChange={(e) => handleChange('downloadMode', e.target.value as DownloadMode)}
          options={downloadModes}
        />
        <Select
          label="Background Music"
          value={settings.backgroundMusic}
          onChange={(e) => handleChange('backgroundMusic', e.target.value)}
          options={musicOptions}
        />
        <div className="space-y-4">
            <Switch
                label="Automatic Subtitles"
                checked={settings.subtitles}
                onChange={(checked) => handleChange('subtitles', checked)}
            />
            <Switch
                label="Audio Cleanup"
                checked={settings.audioCleanup}
                onChange={(checked) => handleChange('audioCleanup', checked)}
            />
        </div>
      </div>
      <Button onClick={onDownload} className="w-full mt-4" disabled={isDownloading}>
        {isDownloading ? (
          <>
            <Loader className="w-5 h-5 mr-2" />
            <span>Downloading...</span>
          </>
        ) : (
          <>
            <DownloadIcon className="w-5 h-5 mr-2" />
            <span>Download Clips</span>
          </>
        )}
      </Button>
    </div>
  );
};

export default ExportControls;
