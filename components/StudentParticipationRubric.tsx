import React from 'react';
import type { StudentPerformance, RubricCategory, RubricScore } from '../types';
import Card from './ui/Card';

interface StudentParticipationRubricProps {
  studentPerformances: StudentPerformance[];
}

const rubricDescriptions: Record<RubricCategory, Record<RubricScore, string>> = {
  'Frequency of Participation': {
    4: 'Excellent: Participates consistently throughout the class; contributes voluntarily.',
    3: 'Good: Participates several times; responds when prompted.',
    2: 'Needs Improvement: Participates occasionally; often waits to be called.',
    1: 'Low: Rarely participates or remains silent most of the class.',
  },
  'Quality of Contributions': {
    4: 'Excellent: Gives thoughtful, relevant, and complete responses showing understanding.',
    3: 'Good: Gives relevant answers, though sometimes brief or incomplete.',
    2: 'Needs Improvement: Gives basic answers, often short or repetitive.',
    1: 'Low: Contributions are off-topic or minimal.',
  },
  'Interaction with Others': {
    4: 'Excellent: Engages with classmates naturally; listens and responds to others’ ideas.',
    3: 'Good: Occasionally reacts or responds to peers’ comments.',
    2: 'Needs Improvement: Rarely interacts with classmates; focuses only on teacher.',
    1: 'Low: No interaction with peers.',
  },
  'Use of Target Language (English)': {
    4: 'Excellent: Uses English spontaneously with confidence; minimal use of L1.',
    3: 'Good: Uses English often but sometimes switches to L1.',
    2: 'Needs Improvement: Uses English only when required; relies heavily on L1.',
    1: 'Low: Avoids speaking English or refuses to try.',
  },
  'Engagement & Attention': {
    4: 'Excellent: Fully attentive; uses camera, reacts, participates in chat and activities.',
    3: 'Good: Generally attentive; responds when addressed.',
    2: 'Needs Improvement: Sometimes distracted; delayed responses or off-camera often.',
    1: 'Low: Disengaged; ignores questions or multitasks visibly.',
  },
  'Initiative & Motivation': {
    4: 'Excellent: Asks questions, volunteers, and shows curiosity.',
    3: 'Good: Occasionally shows initiative or curiosity.',
    2: 'Needs Improvement: Rarely volunteers; waits for teacher direction.',
    1: 'Low: Shows no initiative or motivation.',
  },
  'Comfort & Confidence Level': {
    4: 'Excellent: Appears relaxed and confident speaking online.',
    3: 'Good: Slightly nervous but participates willingly.',
    2: 'Needs Improvement: Often hesitant; needs encouragement to speak.',
    1: 'Low: Very anxious or avoids participation completely.',
  },
};

const scoreColors: Record<RubricScore, string> = {
  4: 'bg-green-500/20 text-green-300 border-green-500/30',
  3: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  2: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  1: 'bg-red-500/20 text-red-300 border-red-500/30',
};

const Tooltip: React.FC<{ text: string, children: React.ReactNode }> = ({ text, children }) => (
    <div className="relative group flex justify-center">
        {children}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 p-2 text-sm text-white bg-gray-900 border border-gray-600 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
            {text}
        </div>
    </div>
);

const StudentParticipationRubric: React.FC<StudentParticipationRubricProps> = ({ studentPerformances }) => {
  if (!studentPerformances || studentPerformances.length === 0) {
    return <p className="text-gray-400">No student performance data available.</p>;
  }

  const categories = Object.keys(studentPerformances[0].scores) as RubricCategory[];

  return (
    <div className="h-full overflow-y-auto">
      <Card className="bg-transparent border-none p-0">
        <h4 className="font-semibold mb-4 text-gray-100">Student Participation Rubric</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-400 border-collapse">
            <thead className="text-xs text-gray-300 uppercase bg-gray-700/50 sticky top-0">
              <tr>
                <th scope="col" className="px-4 py-3 min-w-[200px]">Category</th>
                {studentPerformances.map(student => (
                  <th key={student.studentName} scope="col" className="px-4 py-3 text-center">{student.studentName}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map(category => (
                <tr key={category} className="border-b border-gray-700 hover:bg-gray-700/30">
                  <td className="px-4 py-3 font-medium text-gray-200">{category}</td>
                  {studentPerformances.map(student => {
                    const score = student.scores[category];
                    const description = rubricDescriptions[category][score];
                    return (
                      <td key={`${student.studentName}-${category}`} className="px-4 py-3 text-center">
                        <Tooltip text={description}>
                          <span className={`inline-block w-8 h-8 flex items-center justify-center font-bold text-lg rounded-full border ${scoreColors[score]}`}>
                            {score}
                          </span>
                        </Tooltip>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default StudentParticipationRubric;