import type { AnalysisResults, Clip, EngagementPoint, StudentPhrase, StudentPerformance, RubricCategory, RubricScore, KeyMoment } from '../types';

const PROCESSING_STEPS = [
  "Initializing analysis...",
  "Transcribing audio...",
  "Analyzing language usage...",
  "Applying speaker diarization...",
  "Analyzing student performance...",
  "Analyzing sentiment and tone...",
  "Spotting keywords...",
  "Identifying positive moments...",
  "Generating engaging clips...",
  "Compiling analytics and rubric...",
  "Finalizing results...",
];

const mockDescriptions = [
    "Students discussing the main character's motivations.",
    "Aha! moment when a student understands a complex concept.",
    "Laughter after a funny anecdote from the teacher.",
    "Student confidently presenting their findings to the class.",
    "Engaged group work with active participation.",
    "A student asking a thoughtful, insightful question.",
    "Positive feedback from the teacher encourages a student."
];

const mockStudentPhrasesPool = {
  inquiry: ["What if...?", "Can you explain that again?", "Why does that happen?", "How is that related to...?"],
  comprehension: ["Oh, I get it now!", "That makes sense.", "I understand.", "So, it's like..."],
  opinion: ["I think that...", "In my opinion, it should be...", "I feel like...", "I agree with that point."],
  collaboration: ["Maybe we could try...", "What do you think, Sarah?", "Let's work on this part together.", "Good point, let's add that."]
};

const rubricCategories: RubricCategory[] = [
    'Frequency of Participation',
    'Quality of Contributions',
    'Interaction with Others',
    'Use of Target Language (English)',
    'Engagement & Attention',
    'Initiative & Motivation',
    'Comfort & Confidence Level'
];

const mockStudentNames = ["Alice", "Ben", "Charlie", "Diana", "Ethan"];

const generateStudentPerformances = (): StudentPerformance[] => {
    return mockStudentNames.map(name => ({
        studentName: name,
        scores: rubricCategories.reduce((acc, category) => {
            acc[category] = (Math.floor(Math.random() * 4) + 1) as RubricScore;
            return acc;
        }, {} as Record<RubricCategory, RubricScore>)
    }));
};

const generateStudentPhrases = (): StudentPhrase[] => {
  const phrases: StudentPhrase[] = [];
  const types = Object.keys(mockStudentPhrasesPool) as Array<keyof typeof mockStudentPhrasesPool>;
  for (let i = 0; i < 5; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    const textPool = mockStudentPhrasesPool[type];
    const text = textPool[Math.floor(Math.random() * textPool.length)];
    if (!phrases.some(p => p.text === text)) {
      phrases.push({
        text,
        type,
        count: Math.floor(Math.random() * 5) + 1
      });
    }
  }
  return phrases;
};

const generateRandomClips = (videoDuration: number): Clip[] => {
    const clips: Clip[] = [];
    const numClips = Math.floor(Math.random() * 5) + 5; // 5 to 9 clips

    for (let i = 0; i < numClips; i++) {
        const startTime = Math.random() * (videoDuration - 60);
        const endTime = startTime + 10 + Math.random() * 50;
        clips.push({
            id: `clip_${i + 1}`,
            startTime,
            endTime,
            description: mockDescriptions[i % mockDescriptions.length],
            thumbnailUrl: `https://picsum.photos/seed/${i+1}/400/225`,
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4' // Placeholder video
        });
    }
    return clips.sort((a, b) => a.startTime - b.startTime);
};

const generateEngagementTimeline = (videoDuration: number): EngagementPoint[] => {
    const points: EngagementPoint[] = [];
    const numPoints = 50;
    for (let i = 0; i < numPoints; i++) {
        points.push({
            time: (i / numPoints) * videoDuration,
            score: Math.floor(Math.random() * 80 + 10 + Math.sin(i / 5) * 10)
        });
    }
    return points;
};


export const processVideo = (file: File, onProgress: (step: string) => void): Promise<AnalysisResults> => {
  return new Promise((resolve) => {
    let stepIndex = 0;

    const interval = setInterval(() => {
      if (stepIndex < PROCESSING_STEPS.length) {
        onProgress(PROCESSING_STEPS[stepIndex]);
        stepIndex++;
      } else {
        clearInterval(interval);
        
        const videoElement = document.createElement('video');
        videoElement.preload = 'metadata';
        videoElement.onloadedmetadata = () => {
          window.URL.revokeObjectURL(videoElement.src);
          const duration = videoElement.duration || 300;
          
          const studentTalkTime = Math.random() * 40 + 20;
          const teacherTalkTime = 100 - studentTalkTime;
          const studentTalkDuration = duration * (studentTalkTime / 100);
          const teacherTalkDuration = duration * (teacherTalkTime / 100);

          const topicUnderstanding = Math.floor(Math.random() * 40 + 60);
          const participationRate = Math.floor(Math.random() * 40 + 50);
          const teacherQuestions = Math.floor(Math.random() * 15 + 10);
          
          const positiveSentiment = Math.random() * 50 + 40;
          const neutralSentiment = Math.random() * (100 - positiveSentiment);
          const negativeSentiment = 100 - positiveSentiment - neutralSentiment;
          
          const englishPercentage = Math.random() * 20 + 80; // English will be between 80% and 100%
          const spanishPercentage = 100 - englishPercentage;

          // Pro-level teacher focus analytics
          const phoneUseDuration = Math.random() > 0.6 ? Math.random() * 120 + 5 : 0;
          let phoneUseIncidents = 0;
          let longestPhoneUse = 0;
          if (phoneUseDuration > 0) {
              phoneUseIncidents = Math.floor(Math.random() * 5) + 1;
              longestPhoneUse = Math.max(10, phoneUseDuration / (Math.random() * phoneUseIncidents + 0.5));
              longestPhoneUse = Math.min(phoneUseDuration, Math.floor(longestPhoneUse));
          }
          const eatingDuration = Math.random() > 0.8 ? Math.random() * 90 : 0;
          const offScreenGazeDuration = Math.random() * 180;
          const totalDistractionDuration = phoneUseDuration + eatingDuration + offScreenGazeDuration;
          const teacherFocusScore = Math.max(0, ((duration - totalDistractionDuration) / duration) * 100);

          // Pro-level calculated scores
          const studentEngagementScore = Math.min(99, (participationRate * 0.4) + (topicUnderstanding * 0.3) + (studentTalkTime * 0.2) + (positiveSentiment * 0.1));
          const teacherImpactScore = Math.min(99, (topicUnderstanding * 0.4) + (teacherFocusScore * 0.3) + (teacherQuestions * 1.5) + (positiveSentiment * 0.1));
          const cognitiveLoadIndex = Math.floor(Math.random() * 30 + 50);

          const recommendations: string[] = [];
          if (studentEngagementScore < 75) recommendations.push("Encourage quieter students to participate, perhaps using small group discussions.");
          if (teacherImpactScore < 80) recommendations.push("Try asking more open-ended questions to stimulate deeper critical thinking.");
          if (teacherFocusScore < 85) recommendations.push("Minimize distractions to maintain focus and presence throughout the lesson.");
          if (cognitiveLoadIndex > 75) recommendations.push("Consider breaking down complex topics into smaller segments with check-ins for understanding.");
          if (studentTalkTime < 25) recommendations.push("Incorporate more student-led activities to increase their active participation.");
          if (recommendations.length < 2 && Math.random() > 0.5) recommendations.push("Great use of visual aids! Continue incorporating them to maintain high engagement.");
          if (recommendations.length === 0) recommendations.push("Excellent session! Both teacher impact and student engagement were high. Keep up the great work.");
          
          const generatedClips = generateRandomClips(duration);
          const keyTopics = ["Character Development", "Narrative Structure", "Literary Devices", "Thematic Analysis"];
          
          const keyMoments: KeyMoment[] = generatedClips.slice(0, 3).map((clip, index) => {
              const types: KeyMoment['type'][] = ['High Engagement', 'Aha! Moment', 'Key Question'];
              return {
                  time: clip.startTime,
                  type: types[index % types.length],
                  description: clip.description,
              };
          });

          const classSummary = `This was a highly interactive session focusing on ${keyTopics.slice(0,2).join(' and ')}. Student engagement peaked around key moments, particularly during group discussions. The overall student talk time of ${Math.round(studentTalkDuration/60)} minutes indicates strong participation. However, the cognitive load index suggests the topic was challenging. AI recommends breaking down complex ideas into smaller segments in future lessons.`;

          const phoneUseClips: Clip[] = [];
          if (phoneUseDuration > 0) {
              for (let i = 0; i < phoneUseIncidents; i++) {
                  const clipStartTime = Math.random() * (duration - 20);
                  const clipDuration = Math.min(15, (longestPhoneUse / phoneUseIncidents) * (Math.random() * 0.5 + 0.75) );
                  phoneUseClips.push({
                      id: `phone_clip_${i + 1}`,
                      startTime: clipStartTime,
                      endTime: clipStartTime + clipDuration,
                      description: "Review clip: Detected teacher phone use.",
                      thumbnailUrl: `https://picsum.photos/seed/phone${i+1}/400/225`,
                      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
                  });
              }
          }

          const offScreenGazeClips: Clip[] = [];
          if (offScreenGazeDuration > 0) {
              const numGazeClips = Math.floor(Math.random() * 3) + 2; // 2 to 4 clips
              for (let i = 0; i < numGazeClips; i++) {
                  const clipStartTime = Math.random() * (duration - 25);
                  const clipDuration = Math.min(20, (offScreenGazeDuration / numGazeClips) * (Math.random() * 0.5 + 0.75));
                  offScreenGazeClips.push({
                      id: `gaze_clip_${i + 1}`,
                      startTime: clipStartTime,
                      endTime: clipStartTime + clipDuration,
                      description: "Review clip: Teacher's gaze detected off-screen.",
                      thumbnailUrl: `https://picsum.photos/seed/gaze${i+1}/400/225`,
                      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
                  });
              }
          }
          
          const eatingClips: Clip[] = [];
          if (eatingDuration > 0) {
              const numEatingClips = Math.floor(Math.random() * 2) + 1; // 1 to 2 clips
              for (let i = 0; i < numEatingClips; i++) {
                  const clipStartTime = Math.random() * (duration - 15);
                  const clipDuration = Math.min(15, (eatingDuration / numEatingClips) * (Math.random() * 0.5 + 0.75));
                  eatingClips.push({
                      id: `eating_clip_${i + 1}`,
                      startTime: clipStartTime,
                      endTime: clipStartTime + clipDuration,
                      description: "Review clip: Detected teacher eating or drinking.",
                      thumbnailUrl: `https://picsum.photos/seed/eating${i+1}/400/225`,
                      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
                  });
              }
          }

          const results: AnalysisResults = {
            studentEngagementScore,
            teacherImpactScore,
            teacherFocusScore,
            recommendations,
            keyTopics,
            cognitiveLoadIndex,
            studentPerformances: generateStudentPerformances(),
            classSummary,
            keyMoments,
            clips: generatedClips,
            studentTalkTime,
            teacherTalkTime,
            studentTalkDuration,
            teacherTalkDuration,
            engagementTimeline: generateEngagementTimeline(duration),
            studentPhrases: generateStudentPhrases(),
            videoDuration: duration,
            pace: {
                studentWPM: Math.floor(Math.random() * 20 + 110),
                teacherWPM: Math.floor(Math.random() * 20 + 140),
            },
            sentiment: {
                positive: positiveSentiment,
                neutral: neutralSentiment,
                negative: negativeSentiment,
            },
            questions: {
                studentQuestions: Math.floor(Math.random() * 10 + 5),
                teacherQuestions: teacherQuestions,
            },
            participation: {
                rate: participationRate,
                talkativeStudents: Math.floor(Math.random() * 3 + 2),
            },
            classDynamics: {
              visualActivities: Math.floor(Math.random() * 50 + 40),
              encouragesParticipation: Math.random() > 0.2,
              studentCamerasOn: Math.floor(Math.random() * 60 + 40),
              teacherCameraOn: Math.random() > 0.1,
              topicUnderstanding: topicUnderstanding,
            },
            teacherActivity: {
              phoneUseDuration: phoneUseDuration,
              phoneUseIncidents,
              longestPhoneUse,
              eatingDuration: eatingDuration,
              offScreenGazeDuration: offScreenGazeDuration,
              phoneUseClips,
              offScreenGazeClips,
              eatingClips,
            },
            languageUsage: {
                english: englishPercentage,
                spanish: spanishPercentage,
            }
          };
          resolve(results);
        };
        videoElement.src = URL.createObjectURL(file);
      }
    }, 700);
  });
};