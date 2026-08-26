import React, { useState } from 'react';
import { 
  BookOpen, 
  Video, 
  FileText, 
  CheckCircle2, 
  Clock, 
  UploadCloud, 
  HelpCircle, 
  Award, 
  Play, 
  Download, 
  Send, 
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface CourseModule {
  id: string;
  courseCode: string;
  courseTitle: string;
  instructor: string;
  lessons: {
    id: string;
    title: string;
    duration: string;
    videoUrl?: string;
    notesPdfName: string;
    isCompleted?: boolean;
  }[];
  assignments: {
    id: string;
    title: string;
    dueDate: string;
    maxMarks: number;
    submitted: boolean;
  }[];
  quizzes: {
    id: string;
    title: string;
    questionsCount: number;
    timeLimitMinutes: number;
    completed: boolean;
    score?: number;
  }[];
}

const mockCourses: CourseModule[] = [
  {
    id: '1',
    courseCode: 'CS-311',
    courseTitle: 'Advanced Database Systems',
    instructor: 'Dr. Elias Worku',
    lessons: [
      { id: 'l1', title: 'Chapter 1: Query Optimization & Indexing Strategies', duration: '45 mins', notesPdfName: 'CS311_Ch1_Query_Optimization.pdf', isCompleted: true },
      { id: 'l2', title: 'Chapter 2: Distributed Databases & ACID Transactions', duration: '50 mins', notesPdfName: 'CS311_Ch2_Distributed_DB.pdf', isCompleted: true },
      { id: 'l3', title: 'Chapter 3: NoSQL Architecture & Document Stores', duration: '60 mins', notesPdfName: 'CS311_Ch3_NoSQL.pdf', isCompleted: false },
    ],
    assignments: [
      { id: 'a1', title: 'Assignment 1: Designing Sharded Database Schema', dueDate: 'August 15, 2026', maxMarks: 20, submitted: true },
      { id: 'a2', title: 'Assignment 2: Query Execution Plan Benchmarking', dueDate: 'August 28, 2026', maxMarks: 25, submitted: false }
    ],
    quizzes: [
      { id: 'q1', title: 'Mid-Term Online Quiz: Indexing & B-Trees', questionsCount: 15, timeLimitMinutes: 20, completed: true, score: 18 }
    ]
  },
  {
    id: '2',
    courseCode: 'BUS-201',
    courseTitle: 'Principles of Accounting II',
    instructor: 'Ato Solomon Tadesse',
    lessons: [
      { id: 'l10', title: 'Lecture 1: Inventory Valuation (FIFO vs LIFO)', duration: '40 mins', notesPdfName: 'BUS201_Inventory_Valuation.pdf', isCompleted: false },
      { id: 'l11', title: 'Lecture 2: Depreciation Methods & Fixed Assets', duration: '55 mins', notesPdfName: 'BUS201_Depreciation_Methods.pdf', isCompleted: false }
    ],
    assignments: [
      { id: 'a10', title: 'Case Study: Financial Statement Analysis', dueDate: 'August 20, 2026', maxMarks: 30, submitted: false }
    ],
    quizzes: [
      { id: 'q10', title: 'Quiz 1: Asset Depreciation Calculations', questionsCount: 10, timeLimitMinutes: 15, completed: false }
    ]
  }
];

export const LMSModule: React.FC = () => {
  const [selectedCourse, setSelectedCourse] = useState<CourseModule>(mockCourses[0]);
  const [activeTab, setActiveTab] = useState<'LECTURES' | 'ASSIGNMENTS' | 'QUIZZES'>('LECTURES');
  
  // Interactive Quiz Taking State
  const [activeQuizModal, setActiveQuizModal] = useState<boolean>(false);
  const [quizScoreResult, setQuizScoreResult] = useState<number | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});

  // Assignment Upload File
  const [uploadedAssignmentFile, setUploadedAssignmentFile] = useState<File | null>(null);

  const sampleQuestions = [
    {
      id: 1,
      q: 'Which database indexing structure provides O(log N) lookup and is optimized for disk block reads?',
      options: ['B+ Tree Index', 'Hash Index', 'Linear Array', 'Linked List'],
      correct: 'B+ Tree Index'
    },
    {
      id: 2,
      q: 'In the ACID model of database transactions, what does "A" stand for?',
      options: ['Authenticity', 'Atomicity', 'Algorithm', 'Aggregation'],
      correct: 'Atomicity'
    },
    {
      id: 3,
      q: 'Which MongoDB command is used to analyze query execution strategy and indexes used?',
      options: ['db.collection.explain()', 'db.collection.analyze()', 'db.collection.findPlan()', 'db.collection.inspect()'],
      correct: 'db.collection.explain()'
    }
  ];

  const handleAnswerSelect = (questionId: number, option: string) => {
    setSelectedAnswers({ ...selectedAnswers, [questionId]: option });
  };

  const handleCalculateQuizScore = () => {
    let score = 0;
    sampleQuestions.forEach(q => {
      if (selectedAnswers[q.id] === q.correct) {
        score += 10;
      }
    });
    setQuizScoreResult(score);
  };

  return (
    <div className="space-y-6 text-slate-100">
      
      {/* Banner */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-[#0B3C4A] to-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-[#18A3BB]/20 border border-[#18A3BB]/40 rounded-2xl shadow-inner">
            <BookOpen className="w-8 h-8 text-sky-400" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">Learning Management System (LMS)</h2>
            <p className="text-xs text-slate-300 mt-1">
              Course lecture notes, video tutorials, assignment submissions, and interactive online quizzes.
            </p>
          </div>
        </div>

        {/* Course Select Dropdown */}
        <div className="flex items-center space-x-2 bg-slate-950 p-2 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 font-bold uppercase pl-2">Select Course:</span>
          <select
            value={selectedCourse.id}
            onChange={(e) => {
              const found = mockCourses.find(c => c.id === e.target.value);
              if (found) setSelectedCourse(found);
            }}
            className="bg-slate-900 border border-slate-700 text-xs text-white font-bold rounded-lg px-3 py-1.5 focus:outline-none"
          >
            {mockCourses.map(c => (
              <option key={c.id} value={c.id}>{c.courseCode}: {c.courseTitle}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Overview Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono text-[#FFD700] uppercase font-bold tracking-widest">{selectedCourse.courseCode}</span>
          <h3 className="text-xl font-bold text-white">{selectedCourse.courseTitle}</h3>
          <p className="text-xs text-slate-400 mt-0.5">Instructor: <strong className="text-slate-200">{selectedCourse.instructor}</strong></p>
        </div>

        {/* Sub Tabs */}
        <div className="flex items-center space-x-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('LECTURES')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'LECTURES' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            🎥 Lectures & Notes
          </button>
          <button
            onClick={() => setActiveTab('ASSIGNMENTS')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'ASSIGNMENTS' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            📝 Assignments ({selectedCourse.assignments.length})
          </button>
          <button
            onClick={() => setActiveTab('QUIZZES')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'QUIZZES' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            🧠 Quizzes & Tests
          </button>
        </div>
      </div>

      {/* Active Tab Content */}
      {activeTab === 'LECTURES' && (
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Course Modules & Digital Lecture Notes</h4>
          <div className="grid grid-cols-1 gap-3">
            {selectedCourse.lessons.map((lesson, idx) => (
              <div key={lesson.id} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition">
                <div className="flex items-start space-x-3">
                  <div className="p-2.5 bg-slate-800 text-sky-400 rounded-xl mt-0.5">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-white text-sm">{lesson.title}</span>
                      {lesson.isCompleted && (
                        <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 text-[10px] font-bold rounded border border-emerald-800">
                          Completed
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 flex items-center space-x-3">
                      <span className="flex items-center space-x-1"><Clock className="w-3.5 h-3.5 text-slate-500" /> <span>{lesson.duration}</span></span>
                      <span>•</span>
                      <span className="text-sky-300 font-mono">{lesson.notesPdfName}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 text-xs font-bold rounded-xl transition flex items-center space-x-1.5">
                    <Play className="w-3.5 h-3.5" />
                    <span>Watch Video</span>
                  </button>
                  <button className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold rounded-xl transition flex items-center space-x-1.5">
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF Notes</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'ASSIGNMENTS' && (
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Course Assignments & Submission Portal</h4>
          <div className="grid grid-cols-1 gap-4">
            {selectedCourse.assignments.map((ass) => (
              <div key={ass.id} className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h5 className="font-bold text-white text-base">{ass.title}</h5>
                    <p className="text-xs text-slate-400 mt-0.5">Due Date: <strong className="text-rose-400">{ass.dueDate}</strong> | Max Marks: <strong>{ass.maxMarks} pts</strong></p>
                  </div>
                  {ass.submitted ? (
                    <span className="px-3 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-bold rounded-xl flex items-center space-x-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Submitted & Received</span>
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-amber-950 text-amber-300 border border-amber-800 text-xs font-bold rounded-xl">
                      Pending Submission
                    </span>
                  )}
                </div>

                {!ass.submitted && (
                  <div className="border-2 border-dashed border-slate-800 rounded-xl p-4 text-center space-y-2 bg-slate-950/60">
                    <UploadCloud className="w-8 h-8 text-sky-400 mx-auto" />
                    <div>
                      <label className="cursor-pointer px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl inline-block shadow">
                        <span>Browse & Upload PDF / Document</span>
                        <input
                          type="file"
                          accept=".pdf,.docx,.zip"
                          className="hidden"
                          onChange={(e) => setUploadedAssignmentFile(e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>
                    {uploadedAssignmentFile && (
                      <p className="text-xs text-emerald-400 font-mono">Selected: {uploadedAssignmentFile.name}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'QUIZZES' && (
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Online Course Quizzes</h4>
          {selectedCourse.quizzes.map((quiz) => (
            <div key={quiz.id} className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h5 className="font-bold text-white text-base">{quiz.title}</h5>
                <p className="text-xs text-slate-400 mt-1">{quiz.questionsCount} Questions • Time Limit: {quiz.timeLimitMinutes} minutes</p>
              </div>

              {quiz.completed ? (
                <div className="text-right">
                  <span className="text-xs text-emerald-400 font-bold block">Score Received</span>
                  <span className="text-xl font-bold font-mono text-white">{quiz.score} / 20 pts</span>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setActiveQuizModal(true);
                    setQuizScoreResult(null);
                    setSelectedAnswers({});
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition"
                >
                  🚀 Start Online Quiz
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Online Quiz Modal */}
      {activeQuizModal && (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 space-y-6 shadow-2xl">
            <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
              <h3 className="font-bold text-white text-base flex items-center space-x-2">
                <HelpCircle className="w-5 h-5 text-sky-400" />
                <span>Online Knowledge Assessment</span>
              </h3>
              <button
                onClick={() => setActiveQuizModal(false)}
                className="text-xs px-2.5 py-1 bg-slate-800 text-slate-400 hover:text-white rounded-lg"
              >
                Close
              </button>
            </div>

            {quizScoreResult === null ? (
              <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
                {sampleQuestions.map((q, idx) => (
                  <div key={q.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <p className="font-bold text-xs text-white">{idx + 1}. {q.q}</p>
                    <div className="space-y-1.5 pl-2">
                      {q.options.map((opt) => (
                        <label key={opt} className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer hover:text-white">
                          <input
                            type="radio"
                            name={`question_${q.id}`}
                            checked={selectedAnswers[q.id] === opt}
                            onChange={() => handleAnswerSelect(q.id, opt)}
                            className="accent-sky-500"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  onClick={handleCalculateQuizScore}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition"
                >
                  Submit & Calculate Quiz Grade
                </button>
              </div>
            ) : (
              <div className="text-center p-6 space-y-3 bg-slate-950 rounded-xl border border-emerald-500/30">
                <Award className="w-12 h-12 text-[#FFD700] mx-auto" />
                <h4 className="text-lg font-bold text-white">Quiz Completed Successfully!</h4>
                <p className="text-2xl font-black font-mono text-emerald-400">{quizScoreResult} / 30 Points</p>
                <button
                  onClick={() => setActiveQuizModal(false)}
                  className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl"
                >
                  Return to Course
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
