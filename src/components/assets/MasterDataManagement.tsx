import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Building2, 
  MapPin, 
  UserCheck, 
  Tag, 
  Layers, 
  ShieldCheck, 
  Info,
  Archive,
  RotateCcw
} from 'lucide-react';
import { safeFetchJson, renderText } from '../../lib/api';
import { 
  MasterCategory, 
  MasterAssetType, 
  MasterDepartment, 
  MasterBuilding, 
  MasterFloor, 
  MasterUnit, 
  MasterCondition, 
  MasterStatusItem, 
  AssetLocation, 
  ResponsiblePerson,
  Campus 
} from '../../types';

interface MasterDataManagementProps {
  selectedCampus: string;
}

export const MasterDataManagement: React.FC<MasterDataManagementProps> = ({ selectedCampus }) => {
  const [activeTab, setActiveTab] = useState<
    'categories' | 'asset-types' | 'campuses' | 'departments' | 'buildings' | 'floors' | 'rooms' | 'units' | 'responsible-persons' | 'conditions' | 'statuses'
  >('categories');

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [includeInactive, setIncludeInactive] = useState(true);

  // Master Data collections
  const [categories, setCategories] = useState<MasterCategory[]>([]);
  const [assetTypes, setAssetTypes] = useState<MasterAssetType[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [departments, setDepartments] = useState<MasterDepartment[]>([]);
  const [buildings, setBuildings] = useState<MasterBuilding[]>([]);
  const [floors, setFloors] = useState<MasterFloor[]>([]);
  const [rooms, setRooms] = useState<AssetLocation[]>([]);
  const [units, setUnits] = useState<MasterUnit[]>([]);
  const [responsiblePersons, setResponsiblePersons] = useState<ResponsiblePerson[]>([]);
  const [conditions, setConditions] = useState<MasterCondition[]>([]);
  const [statuses, setStatuses] = useState<MasterStatusItem[]>([]);

  // Feedback banner
  const [feedback, setFeedback] = useState<{ type: 'success' | 'warning' | 'error'; message: string } | null>(null);

  // Modals state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState<any>({});

  const fetchMasterData = async () => {
    setLoading(true);
    try {
      const res = await safeFetchJson<any>(`/api/admin/assets/master-data?campusId=${selectedCampus}&includeInactive=${includeInactive}`);
      if (res.ok) {
        setCategories(res.categories || []);
        setAssetTypes(res.assetTypes || []);
        setCampuses(res.campuses || []);
        setDepartments(res.departments || []);
        setBuildings(res.buildings || []);
        setFloors(res.floors || []);
        setRooms(res.rooms || []);
        setUnits(res.units || []);
        setResponsiblePersons(res.responsiblePersons || []);
        setConditions(res.conditions || []);
        setStatuses(res.statuses || []);
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to load master data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMasterData();
  }, [selectedCampus, includeInactive]);

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      type: 'BOTH',
      description: '',
      categoryId: categories[0]?.id || '',
      categoryName: categories[0]?.name || '',
      unit: 'PIECE',
      minimumStockLevel: 5,
      campusId: selectedCampus !== 'ALL_CAMPUSES' && selectedCampus !== 'ALL' ? selectedCampus : 'dire_dawa',
      campusName: 'Dire Dawa Campus',
      buildingId: '',
      buildingName: '',
      floor: 'Ground Floor',
      roomOrArea: '',
      staffId: '',
      role: 'Custodian / Staff',
      phone: '',
      email: '',
      category: 'ASSET_STATUS'
    });
  };

  const handleOpenAdd = () => {
    resetForm();
    setAddModalOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setFormData({
      ...item,
      code: item.code || '',
      name: item.name || item.fullName || '',
      fullName: item.fullName || item.name || ''
    });
    setEditModalOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await safeFetchJson<any>(`/api/admin/assets/master-data/${activeTab}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: `Master record successfully created.` });
        setAddModalOpen(false);
        fetchMasterData();
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to create record.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await safeFetchJson<any>(`/api/admin/assets/master-data/${activeTab}/${editingItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: `Master record updated successfully.` });
        setEditModalOpen(false);
        fetchMasterData();
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to update record.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteOrDeactivate = async (item: any) => {
    const itemName = item.name || item.fullName || item.code;
    if (!window.confirm(`Are you sure you want to delete or deactivate "${itemName}"?`)) return;

    setFeedback(null);
    try {
      const res = await safeFetchJson<any>(`/api/admin/assets/master-data/${activeTab}/${item.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        if (res.deactivated) {
          setFeedback({ type: 'warning', message: res.message });
        } else {
          setFeedback({ type: 'success', message: res.message || 'Master record permanently deleted.' });
        }
        fetchMasterData();
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Delete operation failed.' });
    }
  };

  const handleReactivate = async (item: any) => {
    try {
      const res = await safeFetchJson<any>(`/api/admin/assets/master-data/${activeTab}/${item.id}/reactivate`, {
        method: 'POST'
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: res.message || 'Record reactivated successfully.' });
        fetchMasterData();
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Reactivation failed.' });
    }
  };

  // Helper filter
  const filterBySearch = (items: any[]) => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(i => 
      (i.code && i.code.toLowerCase().includes(q)) ||
      (i.name && i.name.toLowerCase().includes(q)) ||
      (i.fullName && i.fullName.toLowerCase().includes(q)) ||
      (i.description && i.description.toLowerCase().includes(q)) ||
      (i.department && i.department.toLowerCase().includes(q))
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="bg-slate-900 text-white rounded-xl p-6 shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Database className="w-4 h-4" /> System Administration
          </div>
          <h2 className="text-xl font-bold">Master Data Management</h2>
          <p className="text-slate-400 text-xs mt-1">
            Centralized management for categories, departments, buildings, locations, custodians, conditions & statuses.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIncludeInactive(!includeInactive)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
              includeInactive 
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' 
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            {includeInactive ? 'Showing Inactive Records' : 'Hide Inactive Records'}
          </button>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Master Record
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${
          feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
          feedback.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800' :
          'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          {feedback.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
          {feedback.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />}
          {feedback.type === 'error' && <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />}
          <div className="flex-1">
            <p className="font-semibold">{feedback.type === 'warning' ? 'Institutional Safe Rule Notice' : feedback.type === 'error' ? 'Action Failed' : 'Success'}</p>
            <p className="text-xs mt-0.5">{feedback.message}</p>
          </div>
          <button onClick={() => setFeedback(null)} className="text-xs underline hover:opacity-80">Dismiss</button>
        </div>
      )}

      {/* Entity Selector Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-slate-200 text-xs font-medium scrollbar-thin">
        {[
          { id: 'categories', label: 'Categories', icon: Tag },
          { id: 'asset-types', label: 'Asset/Material Types', icon: Layers },
          { id: 'departments', label: 'Departments', icon: Building2 },
          { id: 'buildings', label: 'Buildings', icon: Building2 },
          { id: 'floors', label: 'Floors', icon: Layers },
          { id: 'rooms', label: 'Rooms / Locations', icon: MapPin },
          { id: 'units', label: 'Units of Measure', icon: Tag },
          { id: 'responsible-persons', label: 'Responsible Persons', icon: UserCheck },
          { id: 'conditions', label: 'Conditions', icon: ShieldCheck },
          { id: 'statuses', label: 'Statuses', icon: CheckCircle2 }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as any); setSearchQuery(''); }}
              className={`px-3 py-2 rounded-t-lg border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-all ${
                isActive 
                  ? 'border-emerald-600 text-emerald-700 font-bold bg-emerald-50/50' 
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4 bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder={`Search ${activeTab.replace('-', ' ')}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <button
          onClick={fetchMasterData}
          className="p-1.5 text-slate-500 hover:text-emerald-600 rounded border border-slate-200 hover:bg-slate-50"
          title="Refresh Master Data"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Table Content */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 text-xs flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" /> Loading master records...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Code / ID</th>
                  <th className="py-3 px-4">Name / Title</th>
                  {activeTab === 'asset-types' && <th className="py-3 px-4">Category</th>}
                  {(activeTab === 'departments' || activeTab === 'buildings' || activeTab === 'rooms' || activeTab === 'responsible-persons') && (
                    <th className="py-3 px-4">Campus</th>
                  )}
                  {activeTab === 'rooms' && <th className="py-3 px-4">Building & Floor</th>}
                  {activeTab === 'responsible-persons' && <th className="py-3 px-4">Department & Phone</th>}
                  <th className="py-3 px-4">Description / Details</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeTab === 'categories' && filterBySearch(categories).map(item => (
                  <tr key={item.id} className={`hover:bg-slate-50/80 ${item.status === 'INACTIVE' ? 'bg-slate-50/50 text-slate-400' : ''}`}>
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{item.code}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{item.name}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.description || '—'}</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1">
                      <button onClick={() => handleOpenEdit(item)} className="p-1 hover:text-emerald-600"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDeleteOrDeactivate(item)} className="p-1 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                      {item.status === 'INACTIVE' && (
                        <button onClick={() => handleReactivate(item)} className="p-1 hover:text-emerald-600" title="Reactivate"><RotateCcw className="w-3.5 h-3.5" /></button>
                      )}
                    </td>
                  </tr>
                ))}

                {activeTab === 'asset-types' && filterBySearch(assetTypes).map(item => (
                  <tr key={item.id} className={`hover:bg-slate-50/80 ${item.status === 'INACTIVE' ? 'bg-slate-50/50 text-slate-400' : ''}`}>
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{item.code}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{item.name}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.categoryName || item.categoryId || '—'}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.description || '—'}</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1">
                      <button onClick={() => handleOpenEdit(item)} className="p-1 hover:text-emerald-600"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDeleteOrDeactivate(item)} className="p-1 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                      {item.status === 'INACTIVE' && (
                        <button onClick={() => handleReactivate(item)} className="p-1 hover:text-emerald-600" title="Reactivate"><RotateCcw className="w-3.5 h-3.5" /></button>
                      )}
                    </td>
                  </tr>
                ))}

                {activeTab === 'departments' && filterBySearch(departments).map(item => (
                  <tr key={item.id} className={`hover:bg-slate-50/80 ${item.status === 'INACTIVE' ? 'bg-slate-50/50 text-slate-400' : ''}`}>
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{item.code}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{item.name}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.campusName || item.campusId || 'All'}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.description || '—'}</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1">
                      <button onClick={() => handleOpenEdit(item)} className="p-1 hover:text-emerald-600"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDeleteOrDeactivate(item)} className="p-1 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                      {item.status === 'INACTIVE' && (
                        <button onClick={() => handleReactivate(item)} className="p-1 hover:text-emerald-600" title="Reactivate"><RotateCcw className="w-3.5 h-3.5" /></button>
                      )}
                    </td>
                  </tr>
                ))}

                {activeTab === 'buildings' && filterBySearch(buildings).map(item => (
                  <tr key={item.id} className={`hover:bg-slate-50/80 ${item.status === 'INACTIVE' ? 'bg-slate-50/50 text-slate-400' : ''}`}>
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{item.code}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{item.name}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.campusName || item.campusId || 'All'}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.description || '—'}</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1">
                      <button onClick={() => handleOpenEdit(item)} className="p-1 hover:text-emerald-600"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDeleteOrDeactivate(item)} className="p-1 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                      {item.status === 'INACTIVE' && (
                        <button onClick={() => handleReactivate(item)} className="p-1 hover:text-emerald-600" title="Reactivate"><RotateCcw className="w-3.5 h-3.5" /></button>
                      )}
                    </td>
                  </tr>
                ))}

                {activeTab === 'rooms' && filterBySearch(rooms).map(item => (
                  <tr key={item.id} className={`hover:bg-slate-50/80 ${!item.active ? 'bg-slate-50/50 text-slate-400' : ''}`}>
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{item.code}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{item.roomOrArea || item.name}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.campusName || item.campusId}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.building || 'Main'} - {item.floor || 'G'}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.description || item.type || '—'}</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                        {item.active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1">
                      <button onClick={() => handleOpenEdit(item)} className="p-1 hover:text-emerald-600"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDeleteOrDeactivate(item)} className="p-1 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                      {!item.active && (
                        <button onClick={() => handleReactivate(item)} className="p-1 hover:text-emerald-600" title="Reactivate"><RotateCcw className="w-3.5 h-3.5" /></button>
                      )}
                    </td>
                  </tr>
                ))}

                {activeTab === 'responsible-persons' && filterBySearch(responsiblePersons).map(item => (
                  <tr key={item.id} className={`hover:bg-slate-50/80 ${!item.active ? 'bg-slate-50/50 text-slate-400' : ''}`}>
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{item.staffId || item.id}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{item.fullName}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.campusName || item.campusId}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.department} ({item.phone})</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.role}</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                        {item.active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1">
                      <button onClick={() => handleOpenEdit(item)} className="p-1 hover:text-emerald-600"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDeleteOrDeactivate(item)} className="p-1 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                      {!item.active && (
                        <button onClick={() => handleReactivate(item)} className="p-1 hover:text-emerald-600" title="Reactivate"><RotateCcw className="w-3.5 h-3.5" /></button>
                      )}
                    </td>
                  </tr>
                ))}

                {(activeTab === 'floors' || activeTab === 'units' || activeTab === 'conditions' || activeTab === 'statuses') && 
                  filterBySearch(
                    activeTab === 'floors' ? floors :
                    activeTab === 'units' ? units :
                    activeTab === 'conditions' ? conditions : statuses
                  ).map(item => (
                    <tr key={item.id} className={`hover:bg-slate-50/80 ${item.status === 'INACTIVE' ? 'bg-slate-50/50 text-slate-400' : ''}`}>
                      <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{item.code}</td>
                      <td className="py-2.5 px-4 font-medium text-slate-900">{item.name}</td>
                      <td className="py-2.5 px-4 text-slate-600">{item.description || '—'}</td>
                      <td className="py-2.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right space-x-1">
                        <button onClick={() => handleOpenEdit(item)} className="p-1 hover:text-emerald-600"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDeleteOrDeactivate(item)} className="p-1 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                        {item.status === 'INACTIVE' && (
                          <button onClick={() => handleReactivate(item)} className="p-1 hover:text-emerald-600" title="Reactivate"><RotateCcw className="w-3.5 h-3.5" /></button>
                        )}
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {(addModalOpen || editModalOpen) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-600" />
              {editModalOpen ? `Edit ${activeTab.replace('-', ' ')}` : `Add New ${activeTab.replace('-', ' ')}`}
            </h3>

            <form onSubmit={editModalOpen ? handleEditSubmit : handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Code / Identifier *</label>
                <input
                  type="text"
                  required
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g. FUR-01, DEPT-CS"
                  className="w-full p-2 border border-slate-300 rounded focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Name / Title *</label>
                <input
                  type="text"
                  required
                  value={formData.name || formData.fullName || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value, fullName: e.target.value })}
                  placeholder="Official institutional name"
                  className="w-full p-2 border border-slate-300 rounded focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {(activeTab === 'departments' || activeTab === 'buildings' || activeTab === 'rooms' || activeTab === 'responsible-persons') && (
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Campus *</label>
                  <select
                    value={formData.campusId || 'dire_dawa'}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      campusId: e.target.value, 
                      campusName: e.target.value === 'dire_dawa' ? 'Dire Dawa Campus' : 'Nekemte Campus' 
                    })}
                    className="w-full p-2 border border-slate-300 rounded focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="dire_dawa">Dire Dawa Campus</option>
                    <option value="nekemte">Nekemte Campus</option>
                  </select>
                </div>
              )}

              {activeTab === 'responsible-persons' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Staff ID</label>
                      <input
                        type="text"
                        value={formData.staffId || ''}
                        onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
                        className="w-full p-2 border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={formData.phone || ''}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full p-2 border border-slate-300 rounded"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Department</label>
                    <input
                      type="text"
                      value={formData.department || ''}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      placeholder="Department name"
                      className="w-full p-2 border border-slate-300 rounded"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => { setAddModalOpen(false); setEditModalOpen(false); }}
                  className="px-4 py-2 border border-slate-300 rounded text-slate-700 hover:bg-slate-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium flex items-center gap-1.5"
                >
                  {submitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  {editModalOpen ? 'Save Changes' : 'Create Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
