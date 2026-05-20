export interface Clip {
  id: string;
  startTime: number;
  endTime: number;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
}

export interface EngagementPoint {
  time: number;
  score: number;
}

export interface StudentPhrase {
  text: string;
  count: number;
  type: 'inquiry' | 'comprehension' | 'opinion' | 'collaboration';
}

export type RubricScore = 1 | 2 | 3 | 4;

export type RubricCategory = 
  | 'Frequency of Participation'
  | 'Quality of Contributions'
  | 'Interaction with Others'
  | 'Use of Target Language (English)'
  | 'Engagement & Attention'
  | 'Initiative & Motivation'
  | 'Comfort & Confidence Level';

export interface StudentPerformance {
  studentName: string;
  scores: Record<RubricCategory, RubricScore>;
}

export interface KeyMoment {
  time: number; // in seconds
  type: 'Key Question' | 'Aha! Moment' | 'High Engagement' | 'Concept Introduction';
  description: string;
}

export interface TeacherActivity {
  phoneUseDuration: number; // in seconds
  phoneUseIncidents: number;
  longestPhoneUse: number; // in seconds
  eatingDuration: number; // in seconds
  offScreenGazeDuration: number; // in seconds
  phoneUseClips: Clip[];
  offScreenGazeClips: Clip[];
  eatingClips: Clip[];
}

export interface AnalysisResults {
  // Pro-level analytics
  studentEngagementScore: number; // Score from 0-100
  teacherImpactScore: number; // Score from 0-100
  teacherFocusScore: number; // Score from 0-100
  recommendations: string[];
  keyTopics: string[];
  cognitiveLoadIndex: number; // Score from 0-100
  studentPerformances: StudentPerformance[]; // New rubric data
  classSummary: string;
  keyMoments: KeyMoment[];
  
  // Standard analytics
  clips: Clip[];
  studentTalkTime: number; // percentage
  teacherTalkTime: number; // percentage
  studentTalkDuration: number; // in seconds
  teacherTalkDuration: number; // in seconds
  engagementTimeline: EngagementPoint[];
  studentPhrases: StudentPhrase[];
  videoDuration: number;
  pace: {
    studentWPM: number;
    teacherWPM: number;
  };
  sentiment: {
    positive: number;
    neutral: number;
    negative: number;
  };
  questions: {
    studentQuestions: number;
    teacherQuestions: number;
  };
  participation: {
    rate: number;
    talkativeStudents: number;
  };
  classDynamics: {
    visualActivities: number;
    encouragesParticipation: boolean;
    studentCamerasOn: number;
    teacherCameraOn: boolean;
    topicUnderstanding: number;
  };
  teacherActivity: TeacherActivity;
  languageUsage: {
    english: number; // percentage
    spanish: number; // percentage
  };
}

export type AspectRatio = '9:16' | '1:1' | '16:9';
export type ExportQuality = '720p' | '1080p' | '4K';
export type DownloadMode = 'single' | 'multiple' | 'zip';

export interface ExportSettings {
  clipLength: 15 | 30 | 60;
  aspectRatio: AspectRatio;
  quality: ExportQuality;
  subtitles: boolean;
  audioCleanup: boolean;
  backgroundMusic: string;
  downloadMode: DownloadMode;
}