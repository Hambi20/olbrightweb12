import React, { useState, useEffect } from 'react';
import { MessageSquare, Check, X, Send, Save, AlertCircle } from 'lucide-react';
import { AdminQuestion } from '../types';
import { safeFetchJson } from '../lib/api';

export const AdminQuestionsManager: React.FC = () => {
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [saveToKnowledgeBase, setSaveToKnowledgeBase] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchQuestions = async () => {
    try {
      const data = await safeFetchJson('/api/admin/questions').catch(() => []);
      if (Array.isArray(data)) {
        setQuestions(data.sort((a: AdminQuestion, b: AdminQuestion) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
      }
    } catch (err) {
      console.error('Failed to fetch admin questions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
    
    // Auto refresh every 10s
    const interval = setInterval(fetchQuestions, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAnswerSubmit = async (qId: string) => {
    if (!answerText.trim()) return;
    
    setSubmitting(true);
    try {
      await safeFetchJson(`/api/admin/questions/${qId}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answer: answerText,
          adminName: 'Admin',
          isOfficialKnowledge: saveToKnowledgeBase
        })
      });
      
      setAnsweringId(null);
      setAnswerText('');
      fetchQuestions();
    } catch (err: any) {
      console.error('Failed to submit answer', err);
      alert(err.message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && questions.length === 0) {
    return (
      <div className="p-12 text-center text-slate-400">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-orange-500 border-t-transparent mb-2"></div>
        <p className="text-sm">Loading Questions...</p>
      </div>
    );
  }

  const pendingQuestions = questions.filter(q => q.status === 'PENDING');
  const answeredQuestions = questions.filter(q => q.status === 'ANSWERED');

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <MessageSquare className="w-5 h-5 text-orange-500" />
          <span>Student Questions</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Answer unverified questions from the Telegram Bot. Verified answers can be added to the Official Knowledge Base to automatically answer future students.
        </p>
      </div>

      <div className="space-y-6">
        <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2 flex items-center justify-between">
          <span>Pending Answers</span>
          <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">{pendingQuestions.length}</span>
        </h3>
        
        {pendingQuestions.length === 0 ? (
          <div className="text-center text-slate-500 py-8 bg-slate-900/50 rounded-xl border border-slate-800/50 border-dashed">
            No pending questions at the moment.
          </div>
        ) : (
          <div className="space-y-4">
            {pendingQuestions.map(q => (
              <div key={q.id} className="bg-slate-900 border border-orange-500/30 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold text-slate-200">{q.studentName || 'Student'}</span>
                      <span className="text-xs text-slate-500">({q.language.toUpperCase()})</span>
                      <span className="text-xs text-slate-500">• {new Date(q.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-lg text-white mt-2">"{q.question}"</p>
                  </div>
                  <div className="flex items-center space-x-2 text-xs font-medium text-orange-400 bg-orange-400/10 px-3 py-1 rounded-full">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Waiting for admin</span>
                  </div>
                </div>

                {answeringId === q.id ? (
                  <div className="bg-slate-800 rounded-lg p-4 space-y-3 mt-4 border border-slate-700">
                    <div>
                      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Your Answer</label>
                      <textarea
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all min-h-[100px]"
                        placeholder={`Write your answer here in ${q.language === 'am' ? 'Amharic' : q.language === 'om' ? 'Afaan Oromoo' : 'English'}...`}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={saveToKnowledgeBase}
                          onChange={(e) => setSaveToKnowledgeBase(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-600 text-orange-500 focus:ring-orange-500 bg-slate-900"
                        />
                        <span className="text-sm text-slate-300 flex items-center space-x-1.5">
                          <Save className="w-4 h-4 text-slate-400" />
                          <span>Save as official knowledge</span>
                        </span>
                      </label>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setAnsweringId(null)}
                          className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleAnswerSubmit(q.id)}
                          disabled={submitting || !answerText.trim()}
                          className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center space-x-1.5 transition-all"
                        >
                          {submitting ? (
                            <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                          <span>Send Answer</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setAnsweringId(q.id);
                      setAnswerText('');
                      setSaveToKnowledgeBase(true);
                    }}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors border border-slate-700 flex items-center justify-center space-x-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Answer Student</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {answeredQuestions.length > 0 && (
        <div className="space-y-4 pt-8">
          <h3 className="text-lg font-bold text-slate-400 border-b border-slate-800 pb-2">Recently Answered</h3>
          <div className="space-y-4 opacity-75 hover:opacity-100 transition-opacity">
            {answeredQuestions.map(q => (
              <div key={q.id} className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 shadow-sm">
                <div className="flex items-center space-x-2 mb-2">
                  <Check className="w-4 h-4 text-emerald-500" />
                  <span className="text-sm font-bold text-slate-300">{q.studentName}</span>
                  <span className="text-xs text-slate-500">• {new Date(q.answeredAt || q.createdAt).toLocaleString()}</span>
                  {q.isOfficialKnowledge && (
                    <span className="bg-blue-500/10 text-blue-400 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ml-auto">
                      Knowledge Base
                    </span>
                  )}
                </div>
                <div className="pl-6 space-y-2">
                  <p className="text-sm text-slate-400 italic">Q: "{q.question}"</p>
                  <p className="text-sm text-slate-200 font-medium">A: {q.adminAnswer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
