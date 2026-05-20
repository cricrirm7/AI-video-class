
import React, { useEffect, useRef } from 'react';
import type { Clip } from '../types';

interface VideoPreviewProps {
  clip: Clip;
  videoUrl: string;
}

const VideoPreview: React.FC<VideoPreviewProps> = ({ clip, videoUrl }) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.currentTime = clip.startTime;
            videoRef.current.play().catch(error => {
                // Autoplay might be blocked
                console.warn("Autoplay was prevented:", error);
            });
        }
    }, [clip]);

    const handleTimeUpdate = () => {
        if (videoRef.current && videoRef.current.currentTime >= clip.endTime) {
            videoRef.current.pause();
            videoRef.current.currentTime = clip.startTime;
        }
    }

    return (
        <div className="bg-gray-900 rounded-xl overflow-hidden shadow-2xl">
            <video 
                ref={videoRef}
                key={`${videoUrl}#t=${clip.startTime}`}
                src={`${videoUrl}#t=${clip.startTime},${clip.endTime}`} 
                controls 
                className="w-full aspect-video"
                onTimeUpdate={handleTimeUpdate}
            >
                Your browser does not support the video tag.
            </video>
            <div className="p-4 bg-gray-800">
                 <h3 className="font-semibold text-lg text-gray-100">{`Previewing: Clip ${clip.id.split('_')[1]}`}</h3>
                 <p className="text-sm text-gray-400 mt-1">{clip.description}</p>
            </div>
        </div>
    );
};

export default VideoPreview;
