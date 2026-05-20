import React from 'react';
import type { Clip } from '../types';
import { DownloadIcon } from './icons/DownloadIcon';
import { Loader } from './ui/Loader';

interface ClipListProps {
  title: string;
  clips: Clip[];
  selectedClip: Clip | null;
  onSelectClip: (clip: Clip) => void;
  onDownloadClip: (clip: Clip) => void;
  downloadingClipId: string | null;
  onShowHighlights: () => void;
  isFilteredView: boolean;
}

const formatTime = (seconds: number) => {
    const floorSeconds = Math.floor(seconds);
    const min = Math.floor(floorSeconds / 60);
    const sec = floorSeconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
};

const ClipList: React.FC<ClipListProps> = ({ title, clips, selectedClip, onSelectClip, onDownloadClip, downloadingClipId, onShowHighlights, isFilteredView }) => {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center mb-2 px-2">
        <h3 className="text-lg font-semibold">{title}</h3>
        {isFilteredView && (
          <button onClick={onShowHighlights} className="text-xs text-brand-secondary hover:underline focus:outline-none">
            Back to Highlights
          </button>
        )}
      </div>
      {clips.length === 0 ? (
        <p className="text-gray-400 text-sm px-2">No clips found for this category.</p>
      ) : (
        clips.map((clip) => (
          <div
            key={clip.id}
            onClick={() => onSelectClip(clip)}
            className={`flex items-center p-2 rounded-lg cursor-pointer transition-colors duration-200 ${selectedClip?.id === clip.id ? 'bg-brand-primary/20' : 'hover:bg-gray-700'}`}
          >
            <img src={clip.thumbnailUrl} alt={clip.description} className="w-24 h-14 object-cover rounded-md flex-shrink-0" />
            <div className="ml-4 flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-100">{`Clip ${clip.id.split('_')[1]}`}</p>
              <p className="text-xs text-gray-400 truncate">{clip.description}</p>
              <p className="text-xs font-mono text-brand-secondary mt-1">
                {formatTime(clip.startTime)} - {formatTime(clip.endTime)}
              </p>
            </div>
            <button
              onClick={(e) => {
                  e.stopPropagation();
                  onDownloadClip(clip);
              }}
              className="ml-2 p-2 rounded-full text-gray-400 hover:bg-gray-600 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-wait"
              aria-label={`Download Clip ${clip.id.split('_')[1]}`}
              disabled={!!downloadingClipId}
            >
              {downloadingClipId === clip.id ? (
                  <Loader className="w-5 h-5" />
              ) : (
                  <DownloadIcon className="w-5 h-5" />
              )}
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default ClipList;