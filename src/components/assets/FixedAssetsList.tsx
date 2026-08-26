import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, RefreshCw, Eye, ArrowRightLeft, Wrench, 
  Trash2, ShieldCheck, CheckCircle2, AlertTriangle, AlertOctagon, 
  Building, MapPin, User, Calendar, Tag, ChevronDown, Download
} from 'lucide-react';
import { FixedAsset, AssetCategory, AssetStatus, AssetCondition } from '../../types';

interface FixedAssetsListProps {
  campusScope: string;
  onRefreshStats?: () => void;
}

export const FixedAssetsList: React.FC<FixedAssetsListProps> = ({ campusScope, onRefreshStats }) => {
  const [assets, setAssets] = useState<FixedAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [conditionFilter, setConditionFilter] = useState<string>('ALL');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<FixedAsset | null>(null);
  const [selectedAssetHistory, setSelectedAssetHistory] = useState<{ transfers: any[]; maintenance: any[] }>({ transfers: [], maintenance: [] });

  // Form states for Add / Edit
  const [formData, setFormData] = useState<Partial<FixedAsset>>({
    campusId: campusScope !== 'ALL' && campusScope !== 'ALL_CAMPUSES' ? campusScope : 'dire_dawa',
    category: 'IT_EQUIPMENT',
    status: 'IN_USE',
    condition: 'GOOD',
    quantity: 1
  });

  // Transfer Form State
  const [transferData, setTransferData] = useState({
    toCampusId: 'dire_dawa',
    toDepartment: '',
    toLocation: '',
    newResponsiblePersonName: '',
    newResponsiblePersonRole: '',
    reason: '',
    authorizedBy: 'Campus Dean Office'
  });

  // Maintenance / Incident Form State
  const [maintenanceData, setMaintenanceData] = useState({
    type: 'ROUTINE_SERVICE',
    newCondition: 'GOOD',
    newStatus: 'UNDER_REPAIR',
    incidentDate: new Date().toISOString().split('T')[0],
    description: '',
    technicianOrVendor: '',
    repairCostETB: '',
    repairDetails: ''
  });

  const [formError, setFormError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchAssets = async () => {
    setLoading(true);
    try {
      let url = `/api/admin/assets/fixed?campusId=${campusScope}`;
      if (categoryFilter !== 'ALL') url += `&category=${categoryFilter}`;
      if (statusFilter !== 'ALL') url += `&status=${statusFilter}`;
      if (conditionFilter !== 'ALL') url += `&condition=${conditionFilter}`;
      if (searchTerm) url += `&q=${encodeURIComponent(searchTerm)}`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.ok) {
        setAssets(data.assets || []);
      }
    } catch (err) {
      console.error('Failed to fetch fixed assets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [campusScope, categoryFilter, statusFilter, conditionFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAssets();
  };

  const handleOpenDetail = async (asset: FixedAsset) => {
    setSelectedAsset(asset);
    setShowDetailModal(true);
    try {
      const res = await fetch(`/api/admin/assets/fixed/${asset.id}`);
      const data = await res.json();
      if (data.ok) {
        setSelectedAssetHistory({ transfers: data.transfers || [], maintenance: data.maintenance || [] });
      }
    } catch (err) {
      console.error('Failed to fetch asset history:', err);
    }
  };

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const res = await fetch('/api/admin/assets/fixed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to save fixed asset');
      }
      setActionSuccess(`Asset "${data.asset.assetName}" (${data.asset.assetCode}) successfully registered.`);
      setShowAddModal(false);
      fetchAssets();
      if (onRefreshStats) onRefreshStats();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleExecuteTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;
    setFormError(null);
    try {
      const res = await fetch(`/api/admin/assets/fixed/${selectedAsset.id}/transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transferData)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to transfer asset');
      }
      setActionSuccess(`Asset ${selectedAsset.assetCode} transferred to ${transferData.toLocation} (${transferData.newResponsiblePersonName}).`);
      setShowTransferModal(false);
      fetchAssets();
      if (onRefreshStats) onRefreshStats();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleExecuteMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;
    setFormError(null);
    try {
      const res = await fetch(`/api/admin/assets/fixed/${selectedAsset.id}/maintenance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(maintenanceData)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to record maintenance/incident');
      }
      setActionSuccess(`Incident/maintenance logged for ${selectedAsset.assetCode}.`);
      setShowMaintenanceModal(false);
      fetchAssets();
      if (onRefreshStats) onRefreshStats();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const getStatusBadge = (status: AssetStatus) => {
    switch (status) {
      case 'IN_USE':
        return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200"><CheckCircle2 className="w-3 h-3" /> In Use</span>;
      case 'IN_STORE':
        return <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 border border-blue-200">In Store</span>;
      case 'UNDER_REPAIR':
        return <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 border border-amber-200"><Wrench className="w-3 h-3" /> Under Repair</span>;
      case 'DAMAGED':
        return <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 border border-rose-200"><AlertTriangle className="w-3 h-3" /> Damaged</span>;
      case 'LOST':
        return <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-700 border border-purple-200"><AlertOctagon className="w-3 h-3" /> Lost</span>;
      case 'DISPOSED':
        return <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 border border-slate-300">Disposed</span>;
      default:
        return <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">{status}</span>;
    }
  };

  const getConditionBadge = (condition: AssetCondition) => {
    switch (condition) {
      case 'NEW':
      case 'EXCELLENT':
        return <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">{condition}</span>;
      case 'GOOD':
        return <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">GOOD</span>;
      case 'FAIR':
        return <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">FAIR</span>;
      case 'DAMAGED':
      case 'UNDER_REPAIR':
        return <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">{condition}</span>;
      default:
        return <span className="text-xs font-medium text-slate-600">{condition}</span>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Action Notification */}
      {actionSuccess && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-medium">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Top Controls & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by code, asset name, serial number, custodian, or room..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#002244]/20 focus:border-[#002244]"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter assets by category"
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002244]/20"
          >
            <option value="ALL">All Categories</option>
            <option value="IT_EQUIPMENT">IT & Electronics</option>
            <option value="FURNITURE">Furniture & Fixtures</option>
            <option value="LAB_EQUIPMENT">Lab Equipment</option>
            <option value="OFFICE_EQUIPMENT">Office Equipment</option>
            <option value="VEHICLE">Vehicles</option>
            <option value="MACHINERY">Machinery & Tools</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter assets by status"
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002244]/20"
          >
            <option value="ALL">All Statuses</option>
            <option value="IN_USE">In Use</option>
            <option value="IN_STORE">In Store</option>
            <option value="UNDER_REPAIR">Under Repair</option>
            <option value="DAMAGED">Damaged</option>
            <option value="LOST">Lost</option>
            <option value="DISPOSED">Disposed</option>
          </select>

          {/* Condition Filter */}
          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value)}
            aria-label="Filter assets by condition"
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002244]/20"
          >
            <option value="ALL">All Conditions</option>
            <option value="NEW">New</option>
            <option value="EXCELLENT">Excellent</option>
            <option value="GOOD">Good</option>
            <option value="FAIR">Fair</option>
            <option value="POOR">Poor</option>
            <option value="NON_FUNCTIONAL">Non-Functional</option>
          </select>

          <button
            onClick={fetchAssets}
            title="Refresh assets list"
            className="p-2 text-slate-600 hover:text-[#002244] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setFormData({
                campusId: campusScope !== 'ALL' && campusScope !== 'ALL_CAMPUSES' ? campusScope : 'dire_dawa',
                category: 'IT_EQUIPMENT',
                status: 'IN_USE',
                condition: 'GOOD',
                quantity: 1,
                acquisitionDate: new Date().toISOString().split('T')[0]
              });
              setFormError(null);
              setShowAddModal(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#002244] hover:bg-[#003366] text-white text-xs font-bold rounded-xl shadow transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Fixed Asset</span>
          </button>
        </div>
      </div>

      {/* Assets Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5">Asset Code & Name</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Campus & Location</th>
                <th className="px-4 py-3.5">Responsible Person</th>
                <th className="px-4 py-3.5">Condition</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-400" />
                    Loading fixed assets inventory...
                  </td>
                </tr>
              ) : assets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                    No fixed assets found matching your criteria.
                  </td>
                </tr>
              ) : (
                assets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{asset.assetName}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono font-semibold text-[#002244] bg-slate-100 px-1.5 py-0.5 rounded text-[11px] border border-slate-200">
                          {asset.assetCode}
                        </span>
                        {asset.serialNumber && (
                          <span className="text-[11px] text-slate-400">S/N: {asset.serialNumber}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-slate-700 font-medium">{asset.category.replace('_', ' ')}</span>
                      {asset.model && <div className="text-[11px] text-slate-400">{asset.model}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800 flex items-center gap-1">
                        <Building className="w-3 h-3 text-slate-400 shrink-0" />
                        {asset.campusName}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        {asset.location} {asset.roomNumber ? `(${asset.roomNumber})` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400 shrink-0" />
                        {asset.responsiblePersonName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {asset.departmentName || asset.departmentId}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {getConditionBadge(asset.condition)}
                    </td>
                    <td className="px-4 py-3">
                      {getStatusBadge(asset.status)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenDetail(asset)}
                          title="View Details & Full History"
                          className="p-1.5 text-slate-600 hover:text-[#002244] hover:bg-slate-100 rounded-lg transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedAsset(asset);
                            setTransferData({
                              toCampusId: asset.campusId,
                              toDepartment: asset.departmentId,
                              toLocation: asset.location,
                              newResponsiblePersonName: '',
                              newResponsiblePersonRole: '',
                              reason: '',
                              authorizedBy: 'Campus Administration'
                            });
                            setFormError(null);
                            setShowTransferModal(true);
                          }}
                          title="Transfer Asset"
                          className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition"
                        >
                          <ArrowRightLeft className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedAsset(asset);
                            setMaintenanceData({
                              type: 'ROUTINE_SERVICE',
                              newCondition: asset.condition,
                              newStatus: 'UNDER_REPAIR',
                              incidentDate: new Date().toISOString().split('T')[0],
                              description: '',
                              technicianOrVendor: '',
                              repairCostETB: '',
                              repairDetails: ''
                            });
                            setFormError(null);
                            setShowMaintenanceModal(true);
                          }}
                          title="Log Repair / Incident / Damage"
                          className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition"
                        >
                          <Wrench className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: ADD FIXED ASSET */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div className="bg-[#002244] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Register New Fixed Asset</h3>
                <p className="text-xs text-slate-300">Track physical property, custody, and initial placement</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-300 hover:text-white text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateAsset} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Asset Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Dell OptiPlex 7090 Desktop"
                    value={formData.assetName || ''}
                    onChange={(e) => setFormData({ ...formData, assetName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                  <select
                    value={formData.category || 'IT_EQUIPMENT'}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as AssetCategory })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  >
                    <option value="IT_EQUIPMENT">IT & Electronics</option>
                    <option value="FURNITURE">Furniture & Fixtures</option>
                    <option value="LAB_EQUIPMENT">Laboratory Equipment</option>
                    <option value="OFFICE_EQUIPMENT">Office Equipment</option>
                    <option value="VEHICLE">Vehicles & Transport</option>
                    <option value="MACHINERY">Machinery & Tools</option>
                    <option value="ELECTRICAL">Electrical & Solar</option>
                    <option value="OTHER">Other Institutional Asset</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Campus *</label>
                  <select
                    value={formData.campusId || 'dire_dawa'}
                    onChange={(e) => setFormData({ ...formData, campusId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  >
                    <option value="dire_dawa">Dire Dawa Campus</option>
                    <option value="nekemte">Nekemte Campus</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Department / Unit *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Computer Science / Registrar / Library"
                    value={formData.departmentId || ''}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value, departmentName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Specific Location / Room *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Room 302 - Main Computer Lab"
                    value={formData.location || ''}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Responsible Person (Custodian) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Dr. Birhanu Kebede (Lab Head)"
                    value={formData.responsiblePersonName || ''}
                    onChange={(e) => setFormData({ ...formData, responsiblePersonName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Custodian Phone</label>
                  <input
                    type="text"
                    placeholder="e.g., 0911223344"
                    value={formData.responsiblePersonPhone || ''}
                    onChange={(e) => setFormData({ ...formData, responsiblePersonPhone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Asset Code (Leave blank for auto)</label>
                  <input
                    type="text"
                    placeholder="e.g., OLB-DD-IT-005"
                    value={formData.assetCode || ''}
                    onChange={(e) => setFormData({ ...formData, assetCode: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Serial Number / Tag</label>
                  <input
                    type="text"
                    placeholder="e.g., S/N CN-0982-A78"
                    value={formData.serialNumber || ''}
                    onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Model / Manufacturer</label>
                  <input
                    type="text"
                    placeholder="e.g., HP LaserJet Pro MFP"
                    value={formData.model || ''}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Initial Condition</label>
                  <select
                    value={formData.condition || 'NEW'}
                    onChange={(e) => setFormData({ ...formData, condition: e.target.value as AssetCondition })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  >
                    <option value="NEW">New (Brand New)</option>
                    <option value="EXCELLENT">Excellent Condition</option>
                    <option value="GOOD">Good Operational</option>
                    <option value="FAIR">Fair (Minor Wear)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Operational Status</label>
                  <select
                    value={formData.status || 'IN_USE'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as AssetStatus })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  >
                    <option value="IN_USE">In Active Use</option>
                    <option value="IN_STORE">In Central Store</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description & Specification Notes</label>
                <textarea
                  rows={2}
                  placeholder="Detailed specifications, accessories included, serial barcodes..."
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-xs font-bold text-white bg-[#002244] hover:bg-[#003366] rounded-xl shadow transition"
                >
                  Save Fixed Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TRANSFER ASSET */}
      {showTransferModal && selectedAsset && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#002244] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Transfer Asset Placement</h3>
                <p className="text-xs text-slate-300">
                  {selectedAsset.assetName} ({selectedAsset.assetCode})
                </p>
              </div>
              <button onClick={() => setShowTransferModal(false)} className="text-slate-300 hover:text-white text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleExecuteTransfer} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                  {formError}
                </div>
              )}

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-slate-700">Current Placement:</div>
                <div className="text-slate-600">Campus: <span className="font-semibold">{selectedAsset.campusName}</span></div>
                <div className="text-slate-600">Location: <span className="font-semibold">{selectedAsset.location}</span></div>
                <div className="text-slate-600">Current Custodian: <span className="font-semibold">{selectedAsset.responsiblePersonName}</span></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Destination Campus *</label>
                  <select
                    value={transferData.toCampusId}
                    onChange={(e) => setTransferData({ ...transferData, toCampusId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  >
                    <option value="dire_dawa">Dire Dawa Campus</option>
                    <option value="nekemte">Nekemte Campus</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Destination Department *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Computer Science Dept"
                    value={transferData.toDepartment}
                    onChange={(e) => setTransferData({ ...transferData, toDepartment: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Physical Location / Room *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Room 405 - Advanced Networking Lab"
                  value={transferData.toLocation}
                  onChange={(e) => setTransferData({ ...transferData, toLocation: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Custodian (Responsible Person) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Yohannes Tadesse (Lab Assistant)"
                  value={transferData.newResponsiblePersonName}
                  onChange={(e) => setTransferData({ ...transferData, newResponsiblePersonName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Transfer *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g., Reallocation for newly opened TVET laboratory session"
                  value={transferData.reason}
                  onChange={(e) => setTransferData({ ...transferData, reason: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowTransferModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow transition"
                >
                  Confirm Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RECORD MAINTENANCE / INCIDENT */}
      {showMaintenanceModal && selectedAsset && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#002244] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Log Maintenance / Incident</h3>
                <p className="text-xs text-slate-300">
                  {selectedAsset.assetName} ({selectedAsset.assetCode})
                </p>
              </div>
              <button onClick={() => setShowMaintenanceModal(false)} className="text-slate-300 hover:text-white text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleExecuteMaintenance} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Action / Incident Type *</label>
                  <select
                    value={maintenanceData.type}
                    onChange={(e) => setMaintenanceData({ ...maintenanceData, type: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  >
                    <option value="ROUTINE_SERVICE">Routine Maintenance / Service</option>
                    <option value="REPAIR">Repair Action</option>
                    <option value="DAMAGE_REPORT">Damage Incident</option>
                    <option value="LOSS_REPORT">Loss / Theft Report</option>
                    <option value="CALIBRATION">Inspection & Calibration</option>
                    <option value="CONDITION_CHANGE">Condition Assessment Update</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Incident / Service Date *</label>
                  <input
                    type="date"
                    required
                    value={maintenanceData.incidentDate}
                    onChange={(e) => setMaintenanceData({ ...maintenanceData, incidentDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">New Asset Condition *</label>
                  <select
                    value={maintenanceData.newCondition}
                    onChange={(e) => setMaintenanceData({ ...maintenanceData, newCondition: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  >
                    <option value="EXCELLENT">Excellent Condition</option>
                    <option value="GOOD">Good Operational</option>
                    <option value="FAIR">Fair (Minor Wear)</option>
                    <option value="POOR">Poor (Requires Service)</option>
                    <option value="NON_FUNCTIONAL">Non-Functional / Broken</option>
                    <option value="DISPOSED">Disposed / Written Off</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">New Asset Status *</label>
                  <select
                    value={maintenanceData.newStatus}
                    onChange={(e) => setMaintenanceData({ ...maintenanceData, newStatus: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  >
                    <option value="IN_USE">In Use</option>
                    <option value="UNDER_REPAIR">Under Repair / In Workshop</option>
                    <option value="IN_STORE">Returned to Central Store</option>
                    <option value="DAMAGED">Damaged / Awaiting Inspection</option>
                    <option value="LOST">Lost</option>
                    <option value="DISPOSED">Disposed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Incident / Problem Description *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe what occurred, symptoms of failure, or maintenance conducted..."
                  value={maintenanceData.description}
                  onChange={(e) => setMaintenanceData({ ...maintenanceData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Technician / Workshop</label>
                  <input
                    type="text"
                    placeholder="e.g., Internal IT Support / TechFix"
                    value={maintenanceData.technicianOrVendor}
                    onChange={(e) => setMaintenanceData({ ...maintenanceData, technicianOrVendor: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Repair Cost (ETB, Optional)</label>
                  <input
                    type="number"
                    placeholder="e.g., 1500"
                    value={maintenanceData.repairCostETB}
                    onChange={(e) => setMaintenanceData({ ...maintenanceData, repairCostETB: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowMaintenanceModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow transition"
                >
                  Record Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETAIL & COMPLETE AUDIT TRAIL */}
      {showDetailModal && selectedAsset && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div className="bg-[#002244] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold">{selectedAsset.assetName}</h3>
                  <span className="font-mono bg-white/20 text-white px-2 py-0.5 rounded text-xs">
                    {selectedAsset.assetCode}
                  </span>
                </div>
                <p className="text-xs text-slate-300">Complete Historical Record & Verification Trail</p>
              </div>
              <button onClick={() => setShowDetailModal(false)} className="text-slate-300 hover:text-white text-lg font-bold">✕</button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              {/* Asset Specs Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Category:</span>
                  <span className="font-bold text-slate-800">{selectedAsset.category.replace('_', ' ')}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Campus:</span>
                  <span className="font-bold text-slate-800">{selectedAsset.campusName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Department:</span>
                  <span className="font-bold text-slate-800">{selectedAsset.departmentName || selectedAsset.departmentId}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Location / Room:</span>
                  <span className="font-bold text-slate-800">{selectedAsset.location}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Custodian (Responsible):</span>
                  <span className="font-bold text-slate-800">{selectedAsset.responsiblePersonName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Custodian Phone:</span>
                  <span className="font-bold text-slate-800">{selectedAsset.responsiblePersonPhone || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Status:</span>
                  <div>{getStatusBadge(selectedAsset.status)}</div>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Condition:</span>
                  <div>{getConditionBadge(selectedAsset.condition)}</div>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Serial Number:</span>
                  <span className="font-bold font-mono text-slate-800">{selectedAsset.serialNumber || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Model / Maker:</span>
                  <span className="font-bold text-slate-800">{selectedAsset.model || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Acquisition Date:</span>
                  <span className="font-bold text-slate-800">{selectedAsset.acquisitionDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Registered By:</span>
                  <span className="font-bold text-slate-800">{selectedAsset.createdBy || 'Admin'}</span>
                </div>
              </div>

              {/* Transfer History Timeline */}
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <ArrowRightLeft className="w-4 h-4 text-blue-600" />
                  Transfer & Custody History ({selectedAssetHistory.transfers.length})
                </h4>
                {selectedAssetHistory.transfers.length === 0 ? (
                  <div className="text-xs text-slate-400 p-3 bg-slate-50 rounded-xl border border-slate-100 italic">
                    No transfers recorded. Asset remains at its initial registered location.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedAssetHistory.transfers.map((t) => (
                      <div key={t.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                        <div className="flex items-center justify-between text-slate-500 text-[11px]">
                          <span>{new Date(t.createdAt).toLocaleString()}</span>
                          <span className="font-medium text-slate-700">Authorized: {t.authorizedBy}</span>
                        </div>
                        <div className="font-semibold text-slate-800">
                          {t.fromCampusName} ({t.fromLocation}) → {t.toCampusName} ({t.toLocation})
                        </div>
                        <div className="text-slate-600">
                          New Custodian: <span className="font-bold text-slate-800">{t.newResponsiblePersonName}</span> ({t.toDepartment})
                        </div>
                        <div className="text-slate-500 italic">Reason: {t.reason}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Maintenance & Incidents Log */}
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-amber-600" />
                  Maintenance & Incident History ({selectedAssetHistory.maintenance.length})
                </h4>
                {selectedAssetHistory.maintenance.length === 0 ? (
                  <div className="text-xs text-slate-400 p-3 bg-slate-50 rounded-xl border border-slate-100 italic">
                    No maintenance incidents or damages reported.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedAssetHistory.maintenance.map((m) => (
                      <div key={m.id} className="p-3 bg-amber-50/50 border border-amber-200/70 rounded-xl text-xs space-y-1">
                        <div className="flex items-center justify-between text-slate-500 text-[11px]">
                          <span className="font-bold text-amber-900">{m.type}</span>
                          <span>{m.incidentDate}</span>
                        </div>
                        <div className="text-slate-800">{m.description}</div>
                        <div className="text-slate-600 flex items-center gap-3 text-[11px]">
                          <span>Condition: <b>{m.previousCondition} → {m.newCondition}</b></span>
                          {m.technicianOrVendor && <span>Service By: <b>{m.technicianOrVendor}</b></span>}
                          {m.repairCostETB && <span>Cost: <b>{m.repairCostETB} ETB</b></span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-6 py-2 bg-[#002244] text-white text-xs font-bold rounded-xl shadow"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
