import React, { useState, useEffect } from 'react';
import { UserCheck, Plus, Trash2, RefreshCw, AlertCircle, CheckCircle2, Search, GraduationCap } from 'lucide-react';
import { safeFetchJson } from '../../lib/api';

interface RegistrarCourseRegistrationManagerProps {
  courses: any[];
  sections: any[];
  students: any[];
  campuses: any[];
  onRefresh?: () => void;
}

export const RegistrarCourseRegistrationManager: React.FC<RegistrarCourseRegistrationManagerProps> = ({
  courses,
  sections,
  students,
  campuses,
  onRefresh
}) => {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filter States
  const [filterStudentId, setFilterStudentId] = useState('');
  const [filterCourseId, setFilterCourseId] = useState('');
  const [filterCampusId, setFilterCampusId] = useState('ALL');
  const [academicYear, setAcademicYear] = useState('2025/2026');
  const [semester, setSemester] = useState('1');

  // New Registration Form
  const [regForm, setRegForm] = useState({
    studentId: '',
    courseId: courses[0]?.id || '',
    sectionId: '',
    campusId: campuses[0]?.id || 'ALL'
  });

  useEffect(() => {
    loadRegistrations();
  }, [filterStudentId, filterCourseId, filterCampusId, academicYear, semester]);

  const loadRegistrations = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      let url = `/api/admin/course-registrations?academicYear=${academicYear}&semester=${semester}`;
      if (filterStudentId) url += `&studentId=${encodeURIComponent(filterStudentId)}`;
      if (filterCourseId) url += `&courseId=${filterCourseId}`;
      if (filterCampusId && filterCampusId !== 'ALL') url += `&campusId=${filterCampusId}`;

      const res = await safeFetchJson<any>(url);
      if (res.ok) {
        setRegistrations(res.courseRegistrations || []);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load course registrations');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!regForm.studentId || !regForm.courseId) {
      setErrorMsg('Student ID and Course are required.');
      return;
    }

    try {
      const res = await safeFetchJson<any>('/api/admin/course-registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: regForm.studentId,
          courseId: regForm.courseId,
          sectionId: regForm.sectionId || undefined,
          campusId: regForm.campusId,
          academicYear,
          semester,
          adminName: 'Registrar Admin'
        })
      });

      if (res.ok) {
        setSuccessMsg(`Successfully enrolled student in course.`);
        setRegForm({ ...regForm, studentId: '' });
        loadRegistrations();
        if (onRefresh) onRefresh();
      } else {
        setErrorMsg(res.error || 'Failed to register course');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to register course');
    }
  };

  const handleDeleteRegistration = async (id: string) => {
    if (!window.confirm('Are you sure you want to drop/withdraw this course registration?')) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await safeFetchJson<any>(`/api/admin/course-registrations/${id}?adminName=Registrar`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setSuccessMsg('Registration removed successfully.');
        loadRegistrations();
        if (onRefresh) onRefresh();
      } else {
        setErrorMsg(res.error || 'Failed to delete registration');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete registration');
    }
  };

  const studentsMap = new Map(students.map(s => [s.id, s]));
  const coursesMap = new Map(courses.map(c => [c.id, c]));
  const sectionsMap = new Map(sections.map(sec => [sec.id, sec]));

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-600" />
            Course Registration & Enrollment Management
          </h2>
          <p className="text-sm text-slate-500">
            Register students for courses & class sections, check prerequisites, and track enrollment.
          </p>
        </div>
        <button
          onClick={loadRegistrations}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Registrations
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

      {/* Grid: Register Form + List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Registration Form */}
        <form onSubmit={handleRegister} className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-blue-600" /> New Course Registration
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Student ID / App No.</label>
            <input
              type="text"
              required
              placeholder="e.g. OLB/2025/1001 or Name"
              value={regForm.studentId}
              onChange={(e) => setRegForm({ ...regForm, studentId: e.target.value })}
              className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Course</label>
            <select
              value={regForm.courseId}
              onChange={(e) => setRegForm({ ...regForm, courseId: e.target.value })}
              className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500"
            >
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.code} - {c.name} ({c.creditHours || 3} Cr.Hr)</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Class Section (Optional)</label>
            <select
              value={regForm.sectionId}
              onChange={(e) => setRegForm({ ...regForm, sectionId: e.target.value })}
              className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Unassigned Section --</option>
              {sections.filter(s => !regForm.courseId || s.courseId === regForm.courseId).map(sec => (
                <option key={sec.id} value={sec.id}>{sec.sectionCode} ({sec.instructorName || 'Instructor'})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-800"
              >
                <option value="2025/2026">2025/2026</option>
                <option value="2024/2025">2024/2025</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg p-2 text-slate-800"
              >
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
                <option value="3">Semester 3</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full text-xs font-semibold py-2.5 px-4 bg-blue-700 hover:bg-blue-800 text-white rounded-lg shadow-sm flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Enroll Student
          </button>
        </form>

        {/* Registration Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <input
              type="text"
              placeholder="Filter by Student ID..."
              value={filterStudentId}
              onChange={(e) => setFilterStudentId(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 w-48 text-slate-800"
            />
            <select
              value={filterCourseId}
              onChange={(e) => setFilterCourseId(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
            >
              <option value="">All Courses</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.code}</option>)}
            </select>
            <select
              value={filterCampusId}
              onChange={(e) => setFilterCampusId(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
            >
              <option value="ALL">All Campuses</option>
              {campuses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold sticky top-0 border-b border-slate-200">
                  <tr>
                    <th className="p-3">Student</th>
                    <th className="p-3">Course</th>
                    <th className="p-3">Section</th>
                    <th className="p-3">Term</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {registrations.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-400">
                        No active course registrations found matching filter.
                      </td>
                    </tr>
                  ) : (
                    registrations.map(reg => {
                      const stud = studentsMap.get(reg.studentId);
                      const crs = coursesMap.get(reg.courseId);
                      const sec = reg.sectionId ? sectionsMap.get(reg.sectionId) : null;

                      return (
                        <tr key={reg.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 font-medium">
                            <div className="text-slate-900 font-bold">{stud?.fullName || 'Student'}</div>
                            <div className="text-[10px] font-mono text-slate-500">{stud?.studentId || stud?.applicationNumber || reg.studentId}</div>
                          </td>
                          <td className="p-3">
                            <div className="font-bold text-slate-800">{crs?.code || reg.courseId}</div>
                            <div className="text-[10px] text-slate-500">{crs?.name}</div>
                          </td>
                          <td className="p-3 text-slate-700 font-medium">
                            {sec ? sec.sectionCode : 'General'}
                          </td>
                          <td className="p-3 text-slate-600 text-[11px]">
                            {reg.academicYear} Sem {reg.semester}
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              {reg.status}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => handleDeleteRegistration(reg.id)}
                              className="text-red-600 hover:text-red-800 p-1.5 rounded hover:bg-red-50"
                              title="Drop Registration"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
