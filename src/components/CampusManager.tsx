import React, { useState, useEffect } from 'react';
import { Campus, Entrance } from '../types';
import { Building2, Calendar, Power, Edit2, Plus, MapPin, Phone, Mail } from 'lucide-react';
import { safeFetchJson, renderText } from '../lib/api';

export const CampusManager: React.FC = () => {
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [entrances, setEntrances] = useState<Entrance[]>([]);
  const [loading, setLoading] = useState(true);

  // New Entrance Form State
  const [newEntranceModal, setNewEntranceModal] = useState(false);
  const [entranceForm, setEntranceForm] = useState({
    campusId: 'dire_dawa',
    academicYear: '2026/2027',
    openingDate: '2026-08-01',
    closingDate: '2026-11-30',
    capacity: 500,
    nameOm: 'Galmee 2026/27 - Entrance 1',
    nameAm: 'የ2026/27 ምዝገባ - መግቢያ 1',
    nameEn: '2026/27 - Entrance 1'
  });

  // Edit Campus Modal State
  const [editCampusModal, setEditCampusModal] = useState(false);
  const [editCampusForm, setEditCampusForm] = useState({
    id: '',
    code: '',
    nameEn: '',
    nameOm: '',
    nameAm: '',
    phone: '',
    email: '',
    addressEn: '',
    mapLink: ''
  });

  const openEditCampus = (c: Campus) => {
    setEditCampusForm({
      id: c.id,
      code: c.code || '',
      nameEn: typeof c.name === 'string' ? c.name : c.name?.en || '',
      nameOm: typeof c.name === 'object' ? c.name?.om || '' : '',
      nameAm: typeof c.name === 'object' ? c.name?.am || '' : '',
      phone: c.phone || '',
      email: c.email || '',
      addressEn: typeof c.address === 'string' ? c.address : c.address?.en || '',
      mapLink: (c as any).mapLink || ''
    });
    setEditCampusModal(true);
  };

  const handleSaveCampus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await safeFetchJson(`/api/admin/campuses/${editCampusForm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: editCampusForm.code,
          name: {
            en: editCampusForm.nameEn,
            om: editCampusForm.nameOm || editCampusForm.nameEn,
            am: editCampusForm.nameAm || editCampusForm.nameEn
          },
          phone: editCampusForm.phone,
          email: editCampusForm.email,
          address: {
            en: editCampusForm.addressEn,
            om: editCampusForm.addressEn,
            am: editCampusForm.addressEn
          },
          mapLink: editCampusForm.mapLink,
          adminName: 'Super Admin'
        })
      });
      setEditCampusModal(false);
      fetchData();
    } catch (err: any) {
      console.error('Failed to update campus details:', err);
      alert(err.message || 'Failed to update campus details');
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cData, eData] = await Promise.all([
        safeFetchJson('/api/admin/campuses').catch(() => []),
        safeFetchJson('/api/admin/entrances').catch(() => [])
      ]);
      setCampuses(Array.isArray(cData) ? cData : []);
      setEntrances(Array.isArray(eData) ? eData : []);
    } catch (err) {
      console.error('Failed to load campuses/entrances:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleCampusStatus = async (campus: Campus) => {
    const newStatus = campus.status === 'ACTIVE' ? 'COMING_SOON' : 'ACTIVE';
    try {
      await safeFetchJson(`/api/admin/campuses/${campus.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          adminName: 'Super Admin'
        })
      });
      fetchData();
    } catch (err: any) {
      console.error('Failed to toggle campus status:', err);
      alert(err.message || 'Failed to update campus status');
    }
  };

  const handleToggleEntranceStatus = async (entrance: Entrance) => {
    const newStatus = entrance.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    try {
      await safeFetchJson(`/api/admin/entrances/${entrance.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          adminName: 'Super Admin'
        })
      });
      fetchData();
    } catch (err: any) {
      console.error('Failed to toggle entrance status:', err);
      alert(err.message || 'Failed to update intake status');
    }
  };

  const handleCreateEntrance = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await safeFetchJson('/api/admin/entrances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campusId: entranceForm.campusId,
          academicYear: entranceForm.academicYear,
          openingDate: entranceForm.openingDate,
          closingDate: entranceForm.closingDate,
          capacity: entranceForm.capacity,
          name: {
            om: entranceForm.nameOm,
            am: entranceForm.nameAm,
            en: entranceForm.nameEn
          },
          adminName: 'Super Admin'
        })
      });
      setNewEntranceModal(false);
      fetchData();
    } catch (err: any) {
      console.error('Failed to create entrance:', err);
      alert(err.message || 'Failed to create intake schedule');
    }
  };

  return (
    <div className="space-y-8">
      
      {/* 1. CAMPUSES MANAGEMENT SECTION */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-orange-500" />
              <span>OL-BRIGHT Campus Directory & Status</span>
            </h2>
            <p className="text-xs text-slate-400">
              Toggle campus status between ACTIVE and COMING SOON. Registration becomes available immediately upon activation.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campuses.map((c) => (
            <div
              key={c.id}
              className={`bg-slate-900 border rounded-2xl p-5 shadow-md space-y-4 transition-all ${
                c.status === 'ACTIVE' ? 'border-orange-500/40' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold text-orange-400 uppercase tracking-widest">
                    CODE: {c.code}
                  </span>
                  <h3 className="font-extrabold text-white text-base">{renderText(c.name, c.id)} Campus</h3>
                  <p className="text-xs text-slate-400 font-medium">{renderText(c.name?.om || c.name, '')}</p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => openEditCampus(c)}
                    className="p-1.5 rounded-xl text-xs font-bold border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 transition-all"
                    title="Edit Campus Details"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {/* Status Toggle Switch */}
                  <button
                    onClick={() => handleToggleCampusStatus(c)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center space-x-1.5 ${
                      c.status === 'ACTIVE'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{c.status}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800/80">
                <p className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                  <span className="text-slate-300">{c.address.en}</span>
                </p>
                <p className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-orange-400 shrink-0" />
                  <span className="font-mono text-slate-300">{c.phone}</span>
                </p>
                <p className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-orange-400 shrink-0" />
                  <span className="text-slate-400">{c.email}</span>
                </p>
              </div>

              <div className="pt-2 text-[11px] text-slate-400 bg-slate-950 p-2.5 rounded-xl border border-slate-800/60">
                {c.status === 'ACTIVE' ? (
                  <span className="text-emerald-400 font-semibold">
                    ✓ Accepting student registrations in Telegram bot.
                  </span>
                ) : (
                  <span className="text-amber-400 font-semibold">
                    ⏳ Bot displays "Coming Soon / Yeroo dhiyootti" message.
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. ENTRANCES & INTAKES SECTION */}
      <div className="space-y-4 border-t border-slate-800 pt-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-orange-500" />
              <span>Academic Entrance & Intake Schedules</span>
            </h2>
            <p className="text-xs text-slate-400">
              Only OPEN entrances assigned to ACTIVE campuses appear in the Telegram Bot registration workflow.
            </p>
          </div>

          <button
            onClick={() => setNewEntranceModal(true)}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Intake</span>
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Campus</th>
                  <th className="px-4 py-3">Academic Year & Intake Name</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Capacity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {entrances.map((e) => {
                  const campusName = renderText(campuses.find((c) => c.id === e.campusId)?.name || e.campusId);

                  return (
                    <tr key={e.id} className="hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-bold text-white">{campusName}</td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-orange-400">{renderText(e.name, '')}</p>
                        <p className="text-[11px] text-slate-400">{e.academicYear}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-300">
                        {e.openingDate} to {e.closingDate}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-200">
                        {e.capacity || 'Unlimited'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            e.status === 'OPEN'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                          }`}
                        >
                          {e.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleToggleEntranceStatus(e)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700"
                        >
                          {e.status === 'OPEN' ? 'Close Intake' : 'Open Intake'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* New Entrance Modal */}
      {newEntranceModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleCreateEntrance} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white">Add New Academic Entrance</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Target Campus</label>
                <select
                  value={entranceForm.campusId}
                  onChange={(e) => setEntranceForm({ ...entranceForm, campusId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                >
                  {campuses.map((c) => (
                    <option key={c.id} value={c.id}>{renderText(c.name, c.id)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Academic Year</label>
                <input
                  type="text"
                  value={entranceForm.academicYear}
                  onChange={(e) => setEntranceForm({ ...entranceForm, academicYear: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Intake Name (English)</label>
                <input
                  type="text"
                  value={entranceForm.nameEn}
                  onChange={(e) => setEntranceForm({ ...entranceForm, nameEn: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Opening Date</label>
                  <input
                    type="date"
                    value={entranceForm.openingDate}
                    onChange={(e) => setEntranceForm({ ...entranceForm, openingDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Closing Date</label>
                  <input
                    type="date"
                    value={entranceForm.closingDate}
                    onChange={(e) => setEntranceForm({ ...entranceForm, closingDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setNewEntranceModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold"
              >
                Create Entrance
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Campus Details Modal */}
      {editCampusModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleSaveCampus} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-w-lg w-full space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-orange-500" />
                <span>Edit Campus Details ({editCampusForm.id})</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditCampusModal(false)}
                className="text-slate-400 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Campus Code</label>
                  <input
                    type="text"
                    value={editCampusForm.code}
                    onChange={(e) => setEditCampusForm({ ...editCampusForm, code: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Campus Name (English)</label>
                  <input
                    type="text"
                    value={editCampusForm.nameEn}
                    onChange={(e) => setEditCampusForm({ ...editCampusForm, nameEn: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Phone Number (Canonical)</label>
                  <input
                    type="text"
                    value={editCampusForm.phone}
                    onChange={(e) => setEditCampusForm({ ...editCampusForm, phone: e.target.value })}
                    placeholder="+251 91 578 3741"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={editCampusForm.email}
                    onChange={(e) => setEditCampusForm({ ...editCampusForm, email: e.target.value })}
                    placeholder="olbrightcollege@gmail.com"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Address / Location Description</label>
                <textarea
                  rows={2}
                  value={editCampusForm.addressEn}
                  onChange={(e) => setEditCampusForm({ ...editCampusForm, addressEn: e.target.value })}
                  placeholder="e.g. Ozzie Plaza, 3rd Floor, Kebele 02, Dire Dawa"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white resize-none"
                  required
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Map / Directions Link (Optional)</label>
                <input
                  type="text"
                  value={editCampusForm.mapLink}
                  onChange={(e) => setEditCampusForm({ ...editCampusForm, mapLink: e.target.value })}
                  placeholder="https://maps.google.com/..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white text-[11px]"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditCampusModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
