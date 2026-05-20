import React from 'react';
import type { AnalysisResults, Clip } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import Card from './ui/Card';
import GaugeChart from './ui/GaugeChart';
import { CheckIcon } from './icons/CheckIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { PhoneIcon } from './icons/PhoneIcon';
import { FoodIcon } from './icons/FoodIcon';
import { LightbulbIcon } from './icons/LightbulbIcon';
import { BrainIcon } from './icons/BrainIcon';
import { InfoIcon } from './icons/InfoIcon';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { StarIcon } from './icons/StarIcon';
import { EyeIcon } from './icons/EyeIcon';
import { PlayIcon } from './icons/PlayIcon';
import { GlobeIcon } from './icons/GlobeIcon';


interface AnalyticsProps {
  results: AnalysisResults;
  onWatchDistractionClips: (title: string, clips: Clip[]) => void;
}

const Tooltip: React.FC<{ text: string, children: React.ReactNode }> = ({ text, children }) => (
    <div className="relative flex items-center group">
        {children}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-2 text-sm text-white bg-gray-900 border border-gray-600 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
            {text}
        </div>
    </div>
);

const COLORS = ['#4f46e5', '#7c3aed'];

const TalkTimeChart: React.FC<{ data: { name: string; value: number }[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={200}>
    <PieChart>
      <Pie data={data} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill="#8884d8" dataKey="value" nameKey="name">
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
        ))}
      </Pie>
      <RechartsTooltip
        contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '0.5rem' }}
        itemStyle={{ color: '#d1d5db' }}
      />
    </PieChart>
  </ResponsiveContainer>
);

const EngagementTimelineChart: React.FC<{ data: { time: number; score: number }[], duration: number }> = ({ data, duration }) => (
    <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
                dataKey="time" 
                stroke="#9ca3af"
                tickFormatter={(time) => `${Math.floor(time/60)}m`}
                domain={[0, duration]}
                type="number"
             />
            <YAxis stroke="#9ca3af" label={{ value: 'Engagement', angle: -90, position: 'insideLeft', fill: '#9ca3af', style: {textAnchor: 'middle'} }} />
            <RechartsTooltip
                contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '0.5rem' }}
                labelFormatter={(time) => `Time: ${Math.floor(time/60)}m ${Math.floor(time%60)}s`}
            />
            <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={2} dot={false} />
        </LineChart>
    </ResponsiveContainer>
);

const formatDistractionTime = (seconds: number) => {
    if (seconds === 0) return 'None Detected';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    let result = '';
    if (mins > 0) result += `${mins}m `;
    if (secs > 0 || mins === 0) result += `${secs}s`;
    return result.trim();
};

const formatTalkTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    let result = '';
    if (mins > 0) result += `${mins}m `;
    result += `${secs}s`;
    return result.trim();
};

const formatTimestamp = (seconds: number) => {
    const floorSeconds = Math.floor(seconds);
    const min = Math.floor(floorSeconds / 60);
    const sec = floorSeconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
};


const Analytics: React.FC<AnalyticsProps> = ({ results, onWatchDistractionClips }) => {
  const talkTimeData = [
    { name: 'Student Talk Time', value: results.studentTalkTime },
    { name: 'Teacher Talk Time', value: results.teacherTalkTime },
  ];

  const phraseTypeColor = {
      inquiry: 'bg-sky-500/20 text-sky-300',
      comprehension: 'bg-green-500/20 text-green-300',
      opinion: 'bg-purple-500/20 text-purple-300',
      collaboration: 'bg-amber-500/20 text-amber-300',
  };

  return (
    <div className="space-y-6 overflow-y-auto h-full pr-2">
      <Card>
        <div className="flex items-center mb-3">
            <DocumentTextIcon className="w-6 h-6 text-indigo-400 mr-2 flex-shrink-0" />
            <h4 className="font-semibold">AI Class Summary</h4>
        </div>
        <p className="text-sm text-gray-300 mb-4">{results.classSummary}</p>
        
        <div className="border-t border-gray-700 pt-3 mt-4">
            <div className="flex items-center mb-3">
                <StarIcon className="w-6 h-6 text-yellow-400 mr-2 flex-shrink-0" />
                <h5 className="font-semibold">Key Moments</h5>
            </div>
            <ul className="space-y-2">
                {results.keyMoments.map((moment, index) => (
                <li key={index} className="flex items-start text-sm">
                    <span className="font-mono text-xs text-brand-secondary w-16 flex-shrink-0 pt-0.5">{formatTimestamp(moment.time)}</span>
                    <div className="ml-2">
                    <span className="font-semibold text-gray-200">{moment.type}: </span>
                    <span className="text-gray-400">{moment.description}</span>
                    </div>
                </li>
                ))}
            </ul>
        </div>
      </Card>

      <Card>
        <h4 className="font-semibold mb-4 text-center">Analytics Overview</h4>
        <div className="flex justify-around items-start">
          <GaugeChart value={results.studentEngagementScore} label="Student Engagement" />
          <GaugeChart value={results.teacherImpactScore} label="Teacher Impact" />
        </div>
      </Card>
      
      <Card>
          <div className="flex items-center mb-3">
              <LightbulbIcon className="w-6 h-6 text-yellow-300 mr-2" />
              <h4 className="font-semibold">AI Recommendations</h4>
          </div>
          <ul className="space-y-2 text-sm list-disc list-inside text-gray-300">
              {results.recommendations.map((rec, index) => (
                  <li key={index}>{rec}</li>
              ))}
          </ul>
      </Card>
      
       <Card>
         <div className="flex items-center mb-3">
            <BrainIcon className="w-5 h-5 text-pink-400 mr-2" />
            <h4 className="font-semibold">Cognitive Analysis</h4>
         </div>
         <div className="space-y-4 text-sm">
            <div>
                <div className="flex items-center mb-2">
                     <h5 className="text-gray-300 font-medium">Key Topics Discussed</h5>
                </div>
                <div className="flex flex-wrap gap-2">
                    {results.keyTopics.map(topic => (
                        <span key={topic} className="px-2 py-1 bg-gray-700 rounded-md text-xs font-medium text-gray-300">{topic}</span>
                    ))}
                </div>
            </div>
             <div>
                <div className="flex items-center mb-1">
                   <h5 className="text-gray-300 font-medium">Cognitive Load Index</h5>
                   <Tooltip text="Estimates the mental effort required by students to process the information. Higher values may indicate a very challenging lesson.">
                        <InfoIcon className="w-4 h-4 ml-1.5 text-gray-500 cursor-pointer" />
                   </Tooltip>
                </div>
                <div className="flex items-center">
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                        <div className="bg-pink-500 h-2.5 rounded-full" style={{ width: `${results.cognitiveLoadIndex}%` }}></div>
                    </div>
                    <span className="ml-3 font-mono text-xs w-12 text-right">{results.cognitiveLoadIndex.toFixed(0)}</span>
                </div>
            </div>
         </div>
      </Card>
      
      <Card>
        <div className="flex justify-between items-start">
            <div>
                <h4 className="font-semibold">Teacher Focus & Distractions</h4>
                <p className="text-xs text-gray-400">Analysis of in-class attention.</p>
            </div>
            <div className="flex-shrink-0 transform scale-90 -mr-2 -mt-2">
                <GaugeChart value={results.teacherFocusScore} label="Focus Score" />
            </div>
        </div>

        <div className="mt-2 border-t border-gray-700 pt-4 space-y-4 text-sm">
            <div>
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                        <PhoneIcon className="w-5 h-5 text-gray-400 mr-2 flex-shrink-0" />
                        <h5 className="font-medium text-gray-200">Phone Use</h5>
                    </div>
                    {results.teacherActivity.phoneUseClips.length > 0 && (
                        <button 
                            onClick={() => onWatchDistractionClips('Phone Use Clips', results.teacherActivity.phoneUseClips)}
                            className="flex items-center text-xs text-brand-secondary hover:underline focus:outline-none"
                        >
                            <PlayIcon className="w-4 h-4 mr-1" />
                            Watch Clips
                        </button>
                    )}
                </div>
                {results.teacherActivity.phoneUseDuration > 0 ? (
                    <div className="grid grid-cols-3 gap-2 text-center text-xs pl-1">
                        <div>
                            <p className="font-mono text-lg font-semibold text-gray-100">{formatDistractionTime(results.teacherActivity.phoneUseDuration)}</p>
                            <p className="text-gray-400">Total Time</p>
                        </div>
                        <div>
                            <p className="font-mono text-lg font-semibold text-gray-100">{results.teacherActivity.phoneUseIncidents}</p>
                            <p className="text-gray-400">Incidents</p>
                        </div>
                        <div>
                            <p className="font-mono text-lg font-semibold text-gray-100">{formatDistractionTime(results.teacherActivity.longestPhoneUse)}</p>
                            <p className="text-gray-400">Longest Incident</p>
                        </div>
                    </div>
                ) : (
                    <p className="text-gray-400 pl-7 text-xs">No phone usage detected.</p>
                )}
            </div>
            
            <div>
                <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center">
                        <FoodIcon className="w-5 h-5 text-gray-400 mr-2 flex-shrink-0" />
                        <h5 className="font-medium text-gray-200">Eating / Drinking</h5>
                    </div>
                    {results.teacherActivity.eatingClips.length > 0 && (
                        <button 
                            onClick={() => onWatchDistractionClips('Eating / Drinking Clips', results.teacherActivity.eatingClips)}
                            className="flex items-center text-xs text-brand-secondary hover:underline focus:outline-none"
                        >
                            <PlayIcon className="w-4 h-4 mr-1" />
                            Watch Clips
                        </button>
                    )}
                </div>
                <p className="font-mono text-base text-gray-100 pl-7">{formatDistractionTime(results.teacherActivity.eatingDuration)}</p>
            </div>

            <div>
                <div className="flex items-center justify-between mb-1">
                     <div className="flex items-center">
                        <EyeIcon className="w-5 h-5 text-gray-400 mr-2 flex-shrink-0" />
                        <h5 className="font-medium text-gray-200">Off-Screen Gaze</h5>
                         <Tooltip text="Time the teacher's gaze was directed away from the screen or students for extended periods.">
                            <InfoIcon className="w-3 h-3 ml-1.5 text-gray-500 cursor-pointer" />
                       </Tooltip>
                    </div>
                    {results.teacherActivity.offScreenGazeClips.length > 0 && (
                        <button 
                            onClick={() => onWatchDistractionClips('Off-Screen Gaze Clips', results.teacherActivity.offScreenGazeClips)}
                            className="flex items-center text-xs text-brand-secondary hover:underline focus:outline-none"
                        >
                            <PlayIcon className="w-4 h-4 mr-1" />
                            Watch Clips
                        </button>
                    )}
                </div>
                <p className="font-mono text-base text-gray-100 pl-7">{formatDistractionTime(results.teacherActivity.offScreenGazeDuration)}</p>
            </div>
        </div>
      </Card>

      <Card>
        <h4 className="font-semibold mb-2">Talk Time Distribution</h4>
        <div className="flex justify-around items-center text-sm text-gray-400 mt-2">
            <span>
              <span className="inline-block w-3 h-3 rounded-full bg-brand-primary mr-2"></span>
              Student: {results.studentTalkTime.toFixed(1)}% ({formatTalkTime(results.studentTalkDuration)})
            </span>
            <span>
              <span className="inline-block w-3 h-3 rounded-full bg-brand-secondary mr-2"></span>
              Teacher: {results.teacherTalkTime.toFixed(1)}% ({formatTalkTime(results.teacherTalkDuration)})
            </span>
        </div>
        <TalkTimeChart data={talkTimeData} />
      </Card>
      
      <Card>
        <h4 className="font-semibold mb-2">Engagement Timeline</h4>
        <EngagementTimelineChart data={results.engagementTimeline} duration={results.videoDuration} />
      </Card>

      <Card>
        <h4 className="font-semibold mb-3">Frequent Student Phrases</h4>
        <ul className="space-y-2 text-sm">
        {results.studentPhrases.map((phrase) => (
            <li key={phrase.text} className="flex justify-between items-center text-gray-300">
            <div className="flex items-center flex-1 min-w-0">
                <span className={`px-2 py-0.5 mr-3 rounded text-xs font-semibold uppercase whitespace-nowrap ${phraseTypeColor[phrase.type]}`}>
                    {phrase.type}
                </span>
                <span className="truncate">"{phrase.text}"</span>
            </div>
            <span className="font-mono bg-gray-700 px-2 py-0.5 rounded text-xs ml-2">{phrase.count} times</span>
            </li>
        ))}
        </ul>
      </Card>

      <Card>
        <div className="flex items-center mb-3">
            <GlobeIcon className="w-6 h-6 text-cyan-400 mr-2" />
            <h4 className="font-semibold">Language Usage</h4>
        </div>
        <div className="space-y-2 text-sm">
            <div className="flex items-center">
                <span className="w-20 text-gray-400">English</span>
                <div className="w-full bg-gray-700 rounded-full h-2.5">
                    <div className="bg-sky-500 h-2.5 rounded-full" style={{ width: `${results.languageUsage.english}%` }}></div>
                </div>
                <span className="ml-3 font-mono text-xs w-12 text-right">{results.languageUsage.english.toFixed(1)}%</span>
            </div>
            <div className="flex items-center">
                <span className="w-20 text-gray-400">Spanish</span>
                <div className="w-full bg-gray-700 rounded-full h-2.5">
                    <div className="bg-amber-500 h-2.5 rounded-full" style={{ width: `${results.languageUsage.spanish}%` }}></div>
                </div>
                <span className="ml-3 font-mono text-xs w-12 text-right">{results.languageUsage.spanish.toFixed(1)}%</span>
            </div>
        </div>
      </Card>

      <Card>
        <h4 className="font-semibold mb-3">Class Dynamics & Engagement</h4>
        <div className="space-y-3 text-sm">
          <div className="flex items-center">
            <span className="w-40 text-gray-400 flex-shrink-0">Topic Understanding</span>
            <div className="w-full bg-gray-700 rounded-full h-2.5 ml-2">
              <div className="bg-sky-500 h-2.5 rounded-full" style={{ width: `${results.classDynamics.topicUnderstanding}%` }}></div>
            </div>
            <span className="ml-3 font-mono text-xs w-12 text-right">{results.classDynamics.topicUnderstanding.toFixed(0)}%</span>
          </div>
          <div className="flex items-center">
            <span className="w-40 text-gray-400 flex-shrink-0">Use of Visual Activities</span>
            <div className="w-full bg-gray-700 rounded-full h-2.5 ml-2">
              <div className="bg-teal-500 h-2.5 rounded-full" style={{ width: `${results.classDynamics.visualActivities}%` }}></div>
            </div>
            <span className="ml-3 font-mono text-xs w-12 text-right">{results.classDynamics.visualActivities.toFixed(0)}%</span>
          </div>
           <div className="flex items-center">
            <span className="w-40 text-gray-400 flex-shrink-0">Student Cameras On</span>
            <div className="w-full bg-gray-700 rounded-full h-2.5 ml-2">
              <div className="bg-indigo-500 h-2.5 rounded-full" style={{ width: `${results.classDynamics.studentCamerasOn}%` }}></div>
            </div>
            <span className="ml-3 font-mono text-xs w-12 text-right">{results.classDynamics.studentCamerasOn.toFixed(0)}%</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 pt-2">
            <div className="flex items-center">
                {results.classDynamics.teacherCameraOn ? <CheckIcon className="w-5 h-5 text-green-500 mr-2 flex-shrink-0" /> : <XCircleIcon className="w-5 h-5 text-red-500 mr-2 flex-shrink-0" />}
                <span className="text-gray-300">Teacher Camera On</span>
            </div>
             <div className="flex items-center">
                {results.classDynamics.encouragesParticipation ? <CheckIcon className="w-5 h-5 text-green-500 mr-2 flex-shrink-0" /> : <XCircleIcon className="w-5 h-5 text-red-500 mr-2 flex-shrink-0" />}
                <span className="text-gray-300">Encourages Participation</span>
            </div>
          </div>
        </div>
      </Card>
      
      <Card>
        <h4 className="font-semibold mb-3">Class Sentiment</h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            <span className="w-20 text-gray-400">Positive</span>
            <div className="w-full bg-gray-700 rounded-full h-2.5">
              <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${results.sentiment.positive}%` }}></div>
            </div>
            <span className="ml-3 font-mono text-xs w-12 text-right">{results.sentiment.positive.toFixed(1)}%</span>
          </div>
          <div className="flex items-center">
            <span className="w-20 text-gray-400">Neutral</span>
            <div className="w-full bg-gray-700 rounded-full h-2.5">
              <div className="bg-yellow-400 h-2.5 rounded-full" style={{ width: `${results.sentiment.neutral}%` }}></div>
            </div>
            <span className="ml-3 font-mono text-xs w-12 text-right">{results.sentiment.neutral.toFixed(1)}%</span>
          </div>
          <div className="flex items-center">
            <span className="w-20 text-gray-400">Negative</span>
            <div className="w-full bg-gray-700 rounded-full h-2.5">
              <div className="bg-red-500 h-2.5 rounded-full" style={{ width: `${results.sentiment.negative}%` }}></div>
            </div>
            <span className="ml-3 font-mono text-xs w-12 text-right">{results.sentiment.negative.toFixed(1)}%</span>
          </div>
        </div>
      {/* FIX: Changed closing tag from </d> to </Card> */}
      </Card>

      <Card>
        <h4 className="font-semibold mb-2">Pace of Speech</h4>
        <div className="flex justify-around text-center mt-3">
          <div>
            <p className="text-3xl font-bold text-brand-primary">{results.pace.teacherWPM}</p>
            <p className="text-xs text-gray-400">Teacher WPM</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-brand-secondary">{results.pace.studentWPM}</p>
            <p className="text-xs text-gray-400">Student WPM</p>
          </div>
        </div>
      </Card>

      <Card>
          <h4 className="font-semibold mb-3">Participation & Questions</h4>
          <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                  <p className="text-3xl font-bold text-gray-100">{results.participation.rate}%</p>
                  <p className="text-xs text-gray-400">Participation Rate</p>
              </div>
              <div>
                  <p className="text-3xl font-bold text-gray-100">{results.participation.talkativeStudents}</p>
                  <p className="text-xs text-gray-400">Highly Active Students</p>
              </div>
              <div>
                  <p className="text-3xl font-bold text-gray-100">{results.questions.teacherQuestions}</p>
                  <p className="text-xs text-gray-400">Teacher Questions</p>
              </div>
              <div>
                  <p className="text-3xl font-bold text-gray-100">{results.questions.studentQuestions}</p>
                  <p className="text-xs text-gray-400">Student Questions</p>
              </div>
          </div>
      </Card>

    </div>
  );
};

export default Analytics;