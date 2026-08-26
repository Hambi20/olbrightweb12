import React, { useState, useEffect } from 'react';
import { Program, StudyLevel } from '../types';
import { BookOpen, Plus, Edit2, DollarSign, Clock, CheckCircle2 } from 'lucide-react';
import { safeFetchJson, renderText } from '../lib/api';

export const ProgramFeeManager: React.FC = () => {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProg, setEditingProg] = useState<Program | null>(null);
  const [form, setForm] = useState({
    nameEn: '',
    nameOm: '',
    nameAm: '',
    studyLevel: 'DEGREE' as StudyLevel,
    tuitionFee: 1500,
    registrationFee: 500,
    direDawaReg: 300,
    direDawaTuition: 1200,
    nekemteReg: 300,
    nekemteTuition: 1200,
    durationEn: '4 Years',
    entryRequirementsEn: 'Grade 12 Entrance Result'
  });

  const fetchPrograms = async () => {
    setLoading(true);
    try {
      const data = await safeFetchJson('/api/admin/programs').catch(() => []);
      setPrograms(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load programs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, []);

  const handleOpenEdit = (prog: Program) => {
    setEditingProg(prog);
    setForm({
      nameEn: typeof prog.name === 'object' ? (prog.name?.en || '') : String(prog.name || ''),
      nameOm: typeof prog.name === 'object' ? (prog.name?.om || '') : '',
      nameAm: typeof prog.name === 'object' ? (prog.name?.am || '') : '',
      studyLevel: prog.studyLevel,
      tuitionFee: prog.tuitionFee,
      registrationFee: prog.registrationFee,
      direDawaReg: prog.campusFees?.dire_dawa?.registrationFee ?? prog.registrationFee,
      direDawaTuition: prog.campusFees?.dire_dawa?.tuitionFee ?? prog.tuitionFee,
      nekemteReg: prog.campusFees?.nekemte?.registrationFee ?? prog.registrationFee,
      nekemteTuition: prog.campusFees?.nekemte?.tuitionFee ?? prog.tuitionFee,
      durationEn: typeof prog.duration === 'object' ? (prog.duration?.en || '') : String(prog.duration || ''),
      entryRequirementsEn: typeof prog.entryRequirements === 'object' ? (prog.entryRequirements?.en || '') : String(prog.entryRequirements || '')
    });
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setEditingProg(null);
    setForm({
      nameEn: '',
      nameOm: '',
      nameAm: '',
      studyLevel: 'DEGREE',
      tuitionFee: 1200,
      registrationFee: 300,
      direDawaReg: 300,
      direDawaTuition: 1200,
      nekemteReg: 300,
      nekemteTuition: 1200,
      durationEn: '4 Years',
      entryRequirementsEn: 'Grade 12 Entrance Result'
    });
    setIsModalOpen(true);
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const campusFees = {
        dire_dawa: { registrationFee: form.direDawaReg, tuitionFee: form.direDawaTuition },
        nekemte: { registrationFee: form.nekemteReg, tuitionFee: form.nekemteTuition }
      };

      const endpoint = editingProg ? `/api/admin/programs/${editingProg.id}` : '/api/admin/programs';
      const method = editingProg ? 'PUT' : 'POST';

      const response = await safeFetchJson(endpoint, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: { om: form.nameOm || form.nameEn, am: form.nameAm || form.nameEn, en: form.nameEn },
          studyLevel: form.studyLevel,
          tuitionFee: form.tuitionFee,
          registrationFee: form.registrationFee,
          campusFees,
          duration: editingProg ? undefined : { om: form.durationEn, am: form.durationEn, en: form.durationEn },
          entryRequirements: editingProg ? undefined : { om: form.entryRequirementsEn, am: form.entryRequirementsEn, en: form.entryRequirementsEn },
          active: editingProg ? undefined : true,
          adminName: 'Super Admin'
        })
      });

      setIsModalOpen(false);
      fetchPrograms();
      alert('Program updated successfully.');
    } catch (err: any) {
      console.error('Failed to save program:', err);
      alert(err.message || 'Unable to update program. Please try again.');
    }
  };

  const handleToggleActive = async (prog: Program) => {
    try {
      await safeFetchJson(`/api/admin/programs/${prog.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !prog.active, adminName: 'Super Admin' })
      });
      fetchPrograms();
    } catch (err: any) {
      console.error('Failed to toggle program status:', err);
      alert(err.message || 'Failed to update program status');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-orange-500" />
            <span>Academic Programs & Tuition Fee Management</span>
          </h2>
          <p className="text-xs text-slate-400">
            Configure monthly tuition, registration fees, duration, and requirements across Degree, Diploma, and Short Courses.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center space-x-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>New Program</span>
        </button>
      </div>

      {/* Program Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {programs.map((p) => (
          <div
            key={p.id}
            className={`bg-slate-900 border rounded-2xl p-5 shadow-md space-y-4 ${
              p.active ? 'border-slate-800' : 'border-slate-800/50 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 font-bold border border-orange-500/30">
                  {p.studyLevel}
                </span>
                <h3 className="font-extrabold text-white text-base mt-1.5">{renderText(p.name, p.id)}</h3>
                <p className="text-xs text-slate-400">{renderText(p.name?.om || p.name, '')}</p>
              </div>

              <button
                onClick={() => handleToggleActive(p)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                  p.active
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {p.active ? 'ACTIVE' : 'INACTIVE'}
              </button>
            </div>

            {/* Fee Box */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-[11px] text-slate-400">Monthly Tuition:</span>
                <p className="text-base font-extrabold text-orange-400">{p.tuitionFee} ETB</p>
              </div>
              <div>
                <span className="text-[11px] text-slate-400">Registration Fee:</span>
                <p className="text-base font-extrabold text-white">{p.registrationFee} ETB</p>
              </div>
            </div>

            <div className="text-xs text-slate-400 space-y-1">
              <p>⏱️ <span className="text-slate-300 font-semibold">Duration:</span> {p.duration.en}</p>
              <p>📋 <span className="text-slate-300 font-semibold">Requirements:</span> {p.entryRequirements.en}</p>
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => handleOpenEdit(p)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center space-x-1.5 border border-slate-700"
              >
                <Edit2 className="w-3.5 h-3.5 text-orange-400" />
                <span>Edit Fees & Info</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Program Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleSaveProgram} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white">
              {editingProg ? 'Edit Program Fees' : 'Create New Program'}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Program Name (English)</label>
                <input
                  type="text"
                  value={form.nameEn}
                  onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  required
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Program Name (Afaan Oromoo)</label>
                <input
                  type="text"
                  value={form.nameOm}
                  onChange={(e) => setForm({ ...form, nameOm: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="border-t border-slate-800 pt-2 font-semibold text-slate-300">
                Dire Dawa Campus Fees:
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Registration (ETB)</label>
                  <input
                    type="number"
                    value={form.direDawaReg}
                    onChange={(e) => setForm({ ...form, direDawaReg: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Tuition (ETB)</label>
                  <input
                    type="number"
                    value={form.direDawaTuition}
                    onChange={(e) => setForm({ ...form, direDawaTuition: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                    required
                  />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-2 font-semibold text-slate-300">
                Nekemte Campus Fees:
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Registration (ETB)</label>
                  <input
                    type="number"
                    value={form.nekemteReg}
                    onChange={(e) => setForm({ ...form, nekemteReg: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Tuition (ETB)</label>
                  <input
                    type="number"
                    value={form.nekemteTuition}
                    onChange={(e) => setForm({ ...form, nekemteTuition: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold"
              >
                Save Program
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
