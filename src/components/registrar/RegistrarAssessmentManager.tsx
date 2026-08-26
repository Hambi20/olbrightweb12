import React, { useState, useEffect } from 'react';
import { Plus, Award, Save, CheckCircle2, AlertCircle, RefreshCw, Calculator, Layers, UserCheck } from 'lucide-react';
import { safeFetchJson } from '../../lib/api';

interface RegistrarAssessmentManagerProps {
  courses: any[];
  sections: any[];
  students: any[];
  onRefresh?: () => void;
}

export const RegistrarAssessmentManager: React.FC<RegistrarAssessmentManagerProps> = ({
  courses,
  sections,
  students,
  onRefresh
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || '');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [academicYear, setAcademicYear] = useState<string>('2025/2026');
  const [semester, setSemester] = useState<string>('1');

  const [components, setComponents] = useState<any[]>([]);
  const [selectedCompId, setSelectedCompId] = useState<string>('');

  // New Component Form
  const [compForm, setCompForm] = useState({
    name: 'Midterm Exam',
    type: 'MIDTERM' as 'QUIZ' | 'ASSIGNMENT' | 'MIDTERM' | 'FINAL' | 'PRACTICAL' | 'OTHER',
    maxScore: 30,
    weight: 30
  });

  // Scores Entry State
  const [studentScores, setStudentScores] = useState<{ [studentId: string]: number }>({});
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (courses.length > 0 && !selectedCourseId) {
      setSelectedCourseId(courses[0].id);
    }
  }, [courses]);

  useEffect(() => {
    if (selectedCourseId) {
      loadComponents();
    }
  }, [selectedCourseId, selectedSectionId, academicYear, semester]);

  const loadComponents = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      let url = `/api/admin/assessments?courseId=${selectedCourseId}&academicYear=${academicYear}&semester=${semester}`;
      if (selectedSectionId) url += `&sectionId=${selectedSectionId}`;
      
      const res = await safeFetchJson<any>(url);
      if (res.ok) {
        setComponents(res.assessmentComponents || []);
        if (res.assessmentComponents.length > 0 && !selectedCompId) {
          setSelectedCompId(res.assessmentComponents[0].id);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load assessment components');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCompId) {
      loadScores(selectedCompId);
    }
  }, [selectedCompId]);

  const loadScores = async (compId: string) => {
    try {
      const res = await safeFetchJson<any>(`/api/admin/assessment-scores?assessmentComponentId=${compId}`);
      if (res.ok) {
        const map: { [stId: string]: number } = {};
        (res.assessmentScores || []).forEach((sc: any) => {
          map[sc.studentId] = sc.score;
        });
        setStudentScores(map);
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleCreateComponent = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!selectedCourseId) {
      setErrorMsg('Please select a course first');
      return;
    }

    try {
      const res = await safeFetchJson<any>('/api/admin/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: selectedCourseId,
          sectionId: selectedSectionId || undefined,
          name: compForm.name,
          type: compForm.type,
          maxScore: compForm.maxScore,
          weight: compForm.weight,
          academicYear,
          semester,
          adminName: 'Registrar / Admin'
        })
      });

      if (res.ok) {
        setSuccessMsg(`Created assessment component "${compForm.name}" (${compForm.weight}%)`);
        setCompForm({ name: '', type: 'QUIZ', maxScore: 20, weight: 20 });
        loadComponents();
      } else {
        setErrorMsg(res.error || 'Failed to create assessment component');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create assessment component');
    }
  };

  const handleSaveScores = async (submitToWorkflow: boolean) => {
    if (!selectedCompId) {
      setErrorMsg('Select an assessment component to save scores');
      return;
    }

    setErrorMsg(null);
    setSuccessMsg(null);

    const scoresList = Object.entries(studentScores).map(([stId, scoreVal]) => ({
      studentId: stId,
      score: Number(scoreVal) || 0
    }));

    if (scoresList.length === 0) {
      setErrorMsg('No student scores to save');
      return;
    }

    try {
      const res = await safeFetchJson<any>('/api/admin/assessment-scores/bulk-save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessmentComponentId: selectedCompId,
          sectionId: selectedSectionId || undefined,
          courseId: selectedCourseId,
          academicYear,
          semester,
          scores: scoresList,
          adminName: 'Registrar / Admin',
          submitToWorkflow
        })
      });

      if (res.ok) {
        setSuccessMsg(`Successfully saved ${scoresList.length} scores with status ${res.status}. Final course grades computed.`);
        if (onRefresh) onRefresh();
      } else {
        setErrorMsg(res.error || 'Failed to save scores');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save scores');
    }
  };

  const activeComp = components.find(c => c.id === selectedCompId);
  const totalWeight = components.reduce((sum, c) => sum + (c.weight || 0), 0);

  // Filter students enrolled or matching course
  const enrolledStudents = students.filter(s => {
    if (selectedSectionId) {
      const sec = sections.find(sc => sc.id === selectedSectionId);
      if (sec && sec.enrolledStudentIds) {
        return sec.enrolledStudentIds.includes(s.id) || sec.enrolledStudentIds.includes(s.studentId);
      }
    }
    return true;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-amber-600" />
            Assessment Components & Section Breakdown Engine
          </h2>
          <p className="text-sm text-slate-500">
            Define weighted quizzes, midterm, and final exams with automatic grade point and SGPA computations.
          </p>
        </div>
        <button
          onClick={loadComponents}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Engine
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Scope Selector Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Select Course</label>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 font-medium text-slate-800"
          >
            {courses.map(c => (
              <option key={c.id} value={c.id}>{c.code} - {c.name} ({c.creditHours || 3} Cr.Hr)</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Select Section (Optional)</label>
          <select
            value={selectedSectionId}
            onChange={(e) => setSelectedSectionId(e.target.value)}
            className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 font-medium text-slate-800"
          >
            <option value="">-- All Course Sections --</option>
            {sections.filter(s => !selectedCourseId || s.courseId === selectedCourseId).map(sec => (
              <option key={sec.id} value={sec.id}>{sec.sectionCode} ({sec.instructorName || 'Instructor'})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Academic Year</label>
          <select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 font-medium text-slate-800"
          >
            <option value="2025/2026">2025/2026</option>
            <option value="2024/2025">2024/2025</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Semester</label>
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 font-medium text-slate-800"
          >
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
            <option value="3">Semester 3 (Summer)</option>
          </select>
        </div>
      </div>

      {/* Two Column Layout: Add Components & Enter Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Components List & Creator */}
        <div className="space-y-4 lg:col-span-1">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-blue-600" />
                Assessment Components
              </h3>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                totalWeight === 100 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                Total: {totalWeight}% / 100%
              </span>
            </div>

            {components.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No assessment components defined for this course term yet.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {components.map(comp => (
                  <button
                    key={comp.id}
                    onClick={() => setSelectedCompId(comp.id)}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-center justify-between transition-colors ${
                      selectedCompId === comp.id
                        ? 'bg-amber-50 border-amber-300 font-semibold text-slate-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div>
                      <div className="font-bold">{comp.name}</div>
                      <div className="text-[10px] text-slate-500">Max Score: {comp.maxScore} | Weight: {comp.weight}%</div>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 bg-slate-200 text-slate-700 font-semibold rounded">
                      {comp.type}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Add Component Form */}
          <form onSubmit={handleCreateComponent} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
              <Plus className="w-3.5 h-3.5 text-amber-600" /> Add New Component
            </h4>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Component Name</label>
              <input
                type="text"
                required
                value={compForm.name}
                onChange={(e) => setCompForm({ ...compForm, name: e.target.value })}
                placeholder="e.g. Quiz 1, Midterm Exam"
                className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Type</label>
                <select
                  value={compForm.type}
                  onChange={(e) => setCompForm({ ...compForm, type: e.target.value as any })}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-800"
                >
                  <option value="QUIZ">Quiz</option>
                  <option value="ASSIGNMENT">Assignment</option>
                  <option value="MIDTERM">Midterm</option>
                  <option value="FINAL">Final Exam</option>
                  <option value="PRACTICAL">Practical</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Max Raw Score</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  required
                  value={compForm.maxScore}
                  onChange={(e) => setCompForm({ ...compForm, maxScore: Number(e.target.value) })}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Course Weight (%)</label>
              <input
                type="number"
                min="1"
                max="100"
                required
                value={compForm.weight}
                onChange={(e) => setCompForm({ ...compForm, weight: Number(e.target.value) })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-800"
              />
            </div>

            <button
              type="submit"
              className="w-full text-xs font-semibold py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-sm flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Save Component
            </button>
          </form>
        </div>

        {/* Right Column: Score Sheet Entry Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Score Sheet Entry {activeComp ? `— ${activeComp.name} (Max Score: ${activeComp.maxScore}, Weight: ${activeComp.weight}%)` : ''}
              </h3>
              <p className="text-xs text-slate-500">
                Enter scores out of {activeComp?.maxScore || 100}. The engine automatically aggregates total scores and letter grades.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSaveScores(false)}
                className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg shadow-sm"
              >
                Save Draft
              </button>
              <button
                onClick={() => handleSaveScores(true)}
                className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Save & Submit
              </button>
            </div>
          </div>

          {!activeComp ? (
            <div className="text-center py-12 text-slate-400 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
              <Award className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-xs">Select or create an assessment component on the left to begin score entry.</p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="max-h-[400px] overflow-y-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold sticky top-0 border-b border-slate-200">
                    <tr>
                      <th className="p-3">#</th>
                      <th className="p-3">Student ID</th>
                      <th className="p-3">Full Name</th>
                      <th className="p-3">Program</th>
                      <th className="p-3">Score (Max {activeComp.maxScore})</th>
                      <th className="p-3 text-right">Weighted % ({activeComp.weight}%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {enrolledStudents.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-400">
                          No students found matching this course / section filter.
                        </td>
                      </tr>
                    ) : (
                      enrolledStudents.map((st, idx) => {
                        const rawScore = studentScores[st.id] !== undefined ? studentScores[st.id] : '';
                        const weightedScore = activeComp.maxScore > 0 && rawScore !== ''
                          ? Math.round(((Number(rawScore) / activeComp.maxScore) * activeComp.weight) * 10) / 10
                          : 0;

                        return (
                          <tr key={st.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3 text-slate-400 font-medium">{idx + 1}</td>
                            <td className="p-3 font-mono font-bold text-slate-800">{st.studentId || st.applicationNumber || st.id}</td>
                            <td className="p-3 font-medium text-slate-900">{st.fullName}</td>
                            <td className="p-3 text-slate-500 text-[11px]">{st.studyLevel || 'DEGREE'}</td>
                            <td className="p-3">
                              <input
                                type="number"
                                min="0"
                                max={activeComp.maxScore}
                                step="0.5"
                                value={rawScore}
                                onChange={(e) => {
                                  const val = Math.min(activeComp.maxScore, Math.max(0, Number(e.target.value)));
                                  setStudentScores({ ...studentScores, [st.id]: val });
                                }}
                                className="w-24 border border-slate-300 rounded px-2 py-1 font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                                placeholder={`0-${activeComp.maxScore}`}
                              />
                            </td>
                            <td className="p-3 text-right font-bold text-amber-700">
                              {weightedScore}%
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
