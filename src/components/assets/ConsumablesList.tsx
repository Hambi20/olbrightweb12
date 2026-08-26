import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, RefreshCw, ArrowDownToLine, ArrowUpFromLine, 
  AlertTriangle, CheckCircle2, Package, Building, MapPin, 
  Tag, Clock, ShieldCheck, ArrowRightLeft, FileText, ChevronRight
} from 'lucide-react';
import { ConsumableMaterial, ConsumableCategory, StockTransactionType } from '../../types';

interface ConsumablesListProps {
  campusScope: string;
  onRefreshStats?: () => void;
}

export const ConsumablesList: React.FC<ConsumablesListProps> = ({ campusScope, onRefreshStats }) => {
  const [materials, setMaterials] = useState<ConsumableMaterial[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [stockStatusFilter, setStockStatusFilter] = useState<string>('ALL');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<ConsumableMaterial | null>(null);
  const [materialTransactions, setMaterialTransactions] = useState<any[]>([]);

  // Add Form
  const [addForm, setAddForm] = useState<Partial<ConsumableMaterial & { initialStock: number }>>({
    campusId: campusScope !== 'ALL' && campusScope !== 'ALL_CAMPUSES' ? campusScope : 'dire_dawa',
    category: 'STATIONERY',
    unit: 'PCS',
    minimumStockLevel: 5,
    initialStock: 0
  });

  // Receive Form
  const [receiveForm, setReceiveForm] = useState({
    quantity: 10,
    sourceOrSupplier: '',
    referenceNumber: '',
    authorizedBy: 'Store Manager',
    transactionDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  // Issue Form
  const [issueForm, setIssueForm] = useState({
    quantity: 1,
    department: '',
    recipientName: '',
    recipientRole: '',
    responsiblePerson: '',
    purpose: '',
    referenceNumber: '',
    authorizedBy: 'Store Manager',
    transactionDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const [formError, setFormError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      let url = `/api/admin/assets/materials?campusId=${campusScope}`;
      if (categoryFilter !== 'ALL') url += `&category=${categoryFilter}`;
      if (stockStatusFilter !== 'ALL') url += `&stockStatus=${stockStatusFilter}`;
      if (searchTerm) url += `&q=${encodeURIComponent(searchTerm)}`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.ok) {
        setMaterials(data.materials || []);
      }
    } catch (err) {
      console.error('Failed to fetch consumable materials:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [campusScope, categoryFilter, stockStatusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMaterials();
  };

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const res = await fetch('/api/admin/assets/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addForm)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to create consumable material');
      }
      setActionSuccess(`Material "${data.material.materialName}" (${data.material.materialCode}) registered.`);
      setShowAddModal(false);
      fetchMaterials();
      if (onRefreshStats) onRefreshStats();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleExecuteReceive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterial) return;
    setFormError(null);
    try {
      const res = await fetch('/api/admin/assets/materials/receive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          materialId: selectedMaterial.id,
          ...receiveForm
        })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to receive stock');
      }
      setActionSuccess(`Received +${receiveForm.quantity} ${selectedMaterial.unit} of "${selectedMaterial.materialName}". New Balance: ${data.material.currentBalance} ${selectedMaterial.unit}.`);
      setShowReceiveModal(false);
      fetchMaterials();
      if (onRefreshStats) onRefreshStats();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleExecuteIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterial) return;
    setFormError(null);
    try {
      const res = await fetch('/api/admin/assets/materials/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          materialId: selectedMaterial.id,
          ...issueForm
        })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to issue material');
      }
      setActionSuccess(`Issued -${issueForm.quantity} ${selectedMaterial.unit} of "${selectedMaterial.materialName}" to ${issueForm.recipientName}. Remaining: ${data.material.currentBalance} ${selectedMaterial.unit}.`);
      setShowIssueModal(false);
      fetchMaterials();
      if (onRefreshStats) onRefreshStats();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleOpenHistory = async (mat: ConsumableMaterial) => {
    setSelectedMaterial(mat);
    setShowHistoryModal(true);
    try {
      const res = await fetch(`/api/admin/assets/materials/${mat.id}`);
      const data = await res.json();
      if (data.ok) {
        setMaterialTransactions(data.transactions || []);
      }
    } catch (err) {
      console.error('Failed to load material transactions:', err);
    }
  };

  const getStockStatusBadge = (current: number, min: number) => {
    if (current <= 0) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 border border-rose-200">
          <AlertTriangle className="w-3 h-3" /> Out of Stock
        </span>
      );
    }
    if (current <= min) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 border border-amber-200">
          <AlertTriangle className="w-3 h-3" /> Low Stock
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3 h-3" /> In Stock
      </span>
    );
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

      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search material by code, name, storage location, or supplier..."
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
            aria-label="Filter materials by category"
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002244]/20"
          >
            <option value="ALL">All Categories</option>
            <option value="STATIONERY">Office & Exam Stationery</option>
            <option value="IT_CONSUMABLE">IT, Toner & Cables</option>
            <option value="CLEANING_SUPPLY">Sanitation & Cleaning</option>
            <option value="LAB_CONSUMABLE">Lab Chemicals & Tools</option>
            <option value="PRINTING_EXAM">Certificates & Grade Slips</option>
            <option value="MAINTENANCE_PART">Electrical & Spare Parts</option>
          </select>

          {/* Stock Status Filter */}
          <select
            value={stockStatusFilter}
            onChange={(e) => setStockStatusFilter(e.target.value)}
            aria-label="Filter materials by stock status"
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002244]/20"
          >
            <option value="ALL">All Stock Levels</option>
            <option value="LOW_STOCK">Low Stock Warnings</option>
            <option value="OUT_OF_STOCK">Out of Stock (0)</option>
            <option value="IN_STOCK">Adequate Stock</option>
          </select>

          <button
            onClick={fetchMaterials}
            title="Refresh material balances"
            className="p-2 text-slate-600 hover:text-[#002244] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setAddForm({
                campusId: campusScope !== 'ALL' && campusScope !== 'ALL_CAMPUSES' ? campusScope : 'dire_dawa',
                category: 'STATIONERY',
                unit: 'REAMS',
                minimumStockLevel: 5,
                initialStock: 0
              });
              setFormError(null);
              setShowAddModal(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#002244] hover:bg-[#003366] text-white text-xs font-bold rounded-xl shadow transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Consumable</span>
          </button>
        </div>
      </div>

      {/* Materials Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5">Material Code & Name</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Campus & Store Location</th>
                <th className="px-4 py-3.5 text-center">Current Stock</th>
                <th className="px-4 py-3.5 text-center">Min Level</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Inventory Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-400" />
                    Loading consumable materials inventory...
                  </td>
                </tr>
              ) : materials.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                    No consumable materials found matching your criteria.
                  </td>
                </tr>
              ) : (
                materials.map((mat) => (
                  <tr key={mat.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{mat.materialName}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono font-semibold text-[#002244] bg-slate-100 px-1.5 py-0.5 rounded text-[11px] border border-slate-200">
                          {mat.materialCode}
                        </span>
                        {mat.supplier && (
                          <span className="text-[11px] text-slate-400">Supplier: {mat.supplier}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-slate-700 font-medium">{mat.category.replace('_', ' ')}</span>
                      <div className="text-[11px] text-slate-400">Unit: {mat.unit}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800 flex items-center gap-1">
                        <Building className="w-3 h-3 text-slate-400 shrink-0" />
                        {mat.campusName}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        {mat.storageLocation}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-base font-extrabold text-slate-900">{mat.currentBalance}</span>
                      <span className="text-[11px] text-slate-500 ml-1">{mat.unit}</span>
                    </td>
                    <td className="px-4 py-3 text-center text-slate-500 font-semibold">
                      {mat.minimumStockLevel} {mat.unit}
                    </td>
                    <td className="px-4 py-3">
                      {getStockStatusBadge(mat.currentBalance, mat.minimumStockLevel)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Receive Button (GRN) */}
                        <button
                          onClick={() => {
                            setSelectedMaterial(mat);
                            setReceiveForm({
                              quantity: 10,
                              sourceOrSupplier: mat.supplier || 'Procurement Delivery',
                              referenceNumber: `GRN-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
                              authorizedBy: 'Store Manager',
                              transactionDate: new Date().toISOString().split('T')[0],
                              notes: ''
                            });
                            setFormError(null);
                            setShowReceiveModal(true);
                          }}
                          title="Receive Goods (Stock In)"
                          className="flex items-center gap-1 px-2.5 py-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-xs font-bold transition"
                        >
                          <ArrowDownToLine className="w-3.5 h-3.5" />
                          <span>Receive</span>
                        </button>

                        {/* Issue Button */}
                        <button
                          onClick={() => {
                            setSelectedMaterial(mat);
                            setIssueForm({
                              quantity: 1,
                              department: '',
                              recipientName: '',
                              recipientRole: '',
                              responsiblePerson: '',
                              purpose: '',
                              referenceNumber: `ISS-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
                              authorizedBy: 'Store Manager',
                              transactionDate: new Date().toISOString().split('T')[0],
                              notes: ''
                            });
                            setFormError(null);
                            setShowIssueModal(true);
                          }}
                          disabled={mat.currentBalance <= 0}
                          title={mat.currentBalance <= 0 ? 'Out of stock' : 'Issue Material to Department'}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                            mat.currentBalance <= 0
                              ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                              : 'text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200'
                          }`}
                        >
                          <ArrowUpFromLine className="w-3.5 h-3.5" />
                          <span>Issue</span>
                        </button>

                        {/* Audit Log / History */}
                        <button
                          onClick={() => handleOpenHistory(mat)}
                          title="View Complete Stock Ledger History"
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                        >
                          <Clock className="w-4 h-4" />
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

      {/* MODAL: ADD CONSUMABLE */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#002244] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Register Consumable Material</h3>
                <p className="text-xs text-slate-300">Add office supplies, IT parts, exam stationery or lab consumables</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-300 hover:text-white text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateMaterial} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Material Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., A4 Photocopy Paper (80gsm)"
                    value={addForm.materialName || ''}
                    onChange={(e) => setAddForm({ ...addForm, materialName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                  <select
                    value={addForm.category || 'STATIONERY'}
                    onChange={(e) => setAddForm({ ...addForm, category: e.target.value as ConsumableCategory })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  >
                    <option value="STATIONERY">Office & Student Stationery</option>
                    <option value="IT_CONSUMABLE">IT, Toner, Cat6 Cables & Flash</option>
                    <option value="CLEANING_SUPPLY">Cleaning & Sanitation Supplies</option>
                    <option value="LAB_CONSUMABLE">Lab Chemicals, Slides & Reagents</option>
                    <option value="PRINTING_EXAM">Exam Papers, Transcript Sheets & Covers</option>
                    <option value="MAINTENANCE_PART">Electrical Bulbs, Fuses & Tools</option>
                    <option value="OTHER">Other Institutional Consumable</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Campus *</label>
                  <select
                    value={addForm.campusId || 'dire_dawa'}
                    onChange={(e) => setAddForm({ ...addForm, campusId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  >
                    <option value="dire_dawa">Dire Dawa Campus</option>
                    <option value="nekemte">Nekemte Campus</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Unit of Measure *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., REAMS, PCS, BOXES, PACKS, LITERS"
                    value={addForm.unit || ''}
                    onChange={(e) => setAddForm({ ...addForm, unit: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Storage Location / Shelf *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Central Store - Shelf A-2"
                    value={addForm.storageLocation || ''}
                    onChange={(e) => setAddForm({ ...addForm, storageLocation: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Minimum Alert Threshold</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="5"
                    value={addForm.minimumStockLevel}
                    onChange={(e) => setAddForm({ ...addForm, minimumStockLevel: parseInt(e.target.value, 10) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Initial Opening Stock</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={addForm.initialStock}
                    onChange={(e) => setAddForm({ ...addForm, initialStock: parseInt(e.target.value, 10) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Supplier / Vendor</label>
                  <input
                    type="text"
                    placeholder="e.g., Al-Farooq Stationery"
                    value={addForm.supplier || ''}
                    onChange={(e) => setAddForm({ ...addForm, supplier: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description & Storage Notes</label>
                <textarea
                  rows={2}
                  placeholder="Additional details, compatibility, batch instructions..."
                  value={addForm.description || ''}
                  onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#002244]/20 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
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
                  Save Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RECEIVE GOODS (STOCK IN) */}
      {showReceiveModal && selectedMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-emerald-800 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <ArrowDownToLine className="w-5 h-5" /> Receive Goods (Stock In)
                </h3>
                <p className="text-xs text-emerald-200">
                  {selectedMaterial.materialName} ({selectedMaterial.materialCode})
                </p>
              </div>
              <button onClick={() => setShowReceiveModal(false)} className="text-emerald-200 hover:text-white text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleExecuteReceive} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                  {formError}
                </div>
              )}

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs flex justify-between items-center">
                <div>
                  <span className="text-emerald-800 font-medium">Current Balance:</span>
                  <span className="text-base font-bold text-emerald-950 ml-2">{selectedMaterial.currentBalance} {selectedMaterial.unit}</span>
                </div>
                <div className="text-slate-500">
                  Location: <span className="font-semibold text-slate-700">{selectedMaterial.storageLocation}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Quantity Received ({selectedMaterial.unit}) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={receiveForm.quantity}
                    onChange={(e) => setReceiveForm({ ...receiveForm, quantity: parseInt(e.target.value, 10) || 1 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-emerald-900 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Receiving Date *</label>
                  <input
                    type="date"
                    required
                    value={receiveForm.transactionDate}
                    onChange={(e) => setReceiveForm({ ...receiveForm, transactionDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Supplier / Delivery Source</label>
                  <input
                    type="text"
                    placeholder="e.g., Al-Farooq Stationery"
                    value={receiveForm.sourceOrSupplier}
                    onChange={(e) => setReceiveForm({ ...receiveForm, sourceOrSupplier: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Goods Receiving Voucher (GRN #)</label>
                  <input
                    type="text"
                    placeholder="e.g., GRN-2026-042"
                    value={receiveForm.referenceNumber}
                    onChange={(e) => setReceiveForm({ ...receiveForm, referenceNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Notes & Remarks</label>
                <textarea
                  rows={2}
                  placeholder="e.g., Bulk semester delivery, 10 intact sealed boxes"
                  value={receiveForm.notes}
                  onChange={(e) => setReceiveForm({ ...receiveForm, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowReceiveModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow transition"
                >
                  Confirm Stock Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ISSUE MATERIAL (STOCK OUT) */}
      {showIssueModal && selectedMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-blue-900 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <ArrowUpFromLine className="w-5 h-5" /> Issue Material to Department
                </h3>
                <p className="text-xs text-blue-200">
                  {selectedMaterial.materialName} ({selectedMaterial.materialCode})
                </p>
              </div>
              <button onClick={() => setShowIssueModal(false)} className="text-blue-200 hover:text-white text-lg font-bold">✕</button>
            </div>

            <form onSubmit={handleExecuteIssue} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                  {formError}
                </div>
              )}

              <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-xs flex justify-between items-center">
                <div>
                  <span className="text-blue-800 font-medium">Available in Stock:</span>
                  <span className="text-base font-bold text-blue-950 ml-2">{selectedMaterial.currentBalance} {selectedMaterial.unit}</span>
                </div>
                <div className="text-slate-500">
                  Store: <span className="font-semibold text-slate-700">{selectedMaterial.storageLocation}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Issue Quantity ({selectedMaterial.unit}) *</label>
                  <input
                    type="number"
                    min="1"
                    max={selectedMaterial.currentBalance}
                    required
                    value={issueForm.quantity}
                    onChange={(e) => setIssueForm({ ...issueForm, quantity: parseInt(e.target.value, 10) || 1 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-blue-900 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Department / Requesting Unit *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Office of the Registrar"
                    value={issueForm.department}
                    onChange={(e) => setIssueForm({ ...issueForm, department: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Recipient Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Bethlehem Tesfaye"
                    value={issueForm.recipientName}
                    onChange={(e) => setIssueForm({ ...issueForm, recipientName: e.target.value, responsiblePerson: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Recipient Role / Designation</label>
                  <input
                    type="text"
                    placeholder="e.g., Senior Examination Officer"
                    value={issueForm.recipientRole}
                    onChange={(e) => setIssueForm({ ...issueForm, recipientRole: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Purpose / Official Use *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Semester 1 Final Examination Printing"
                  value={issueForm.purpose}
                  onChange={(e) => setIssueForm({ ...issueForm, purpose: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Store Issue Voucher (SIV #)</label>
                  <input
                    type="text"
                    placeholder="e.g., SIV-2026-089"
                    value={issueForm.referenceNumber}
                    onChange={(e) => setIssueForm({ ...issueForm, referenceNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Issue Date *</label>
                  <input
                    type="date"
                    required
                    value={issueForm.transactionDate}
                    onChange={(e) => setIssueForm({ ...issueForm, transactionDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowIssueModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow transition"
                >
                  Confirm Issuance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: STOCK TRANSACTION LEDGER HISTORY */}
      {showHistoryModal && selectedMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#002244] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold">{selectedMaterial.materialName}</h3>
                  <span className="font-mono bg-white/20 text-white px-2 py-0.5 rounded text-xs">
                    {selectedMaterial.materialCode}
                  </span>
                </div>
                <p className="text-xs text-slate-300">Stock Ledger & Perpetual Balance Audit History</p>
              </div>
              <button onClick={() => setShowHistoryModal(false)} className="text-slate-300 hover:text-white text-lg font-bold">✕</button>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                <div>Campus: <b>{selectedMaterial.campusName}</b></div>
                <div>Storage: <b>{selectedMaterial.storageLocation}</b></div>
                <div>Current Balance: <b className="text-emerald-700 text-sm">{selectedMaterial.currentBalance} {selectedMaterial.unit}</b></div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2.5">Date & Ref</th>
                      <th className="px-3 py-2.5">Type</th>
                      <th className="px-3 py-2.5 text-center">Change</th>
                      <th className="px-3 py-2.5 text-center">Balance</th>
                      <th className="px-3 py-2.5">Party / Recipient</th>
                      <th className="px-3 py-2.5">Purpose / Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {materialTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                          No transactions recorded for this material.
                        </td>
                      </tr>
                    ) : (
                      materialTransactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50 transition">
                          <td className="px-3 py-2">
                            <div className="font-semibold text-slate-800">{new Date(tx.transactionDate).toLocaleDateString()}</div>
                            <div className="text-[11px] font-mono text-slate-400">{tx.referenceNumber || 'N/A'}</div>
                          </td>
                          <td className="px-3 py-2">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              tx.transactionType === 'RECEIVE' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}>
                              {tx.transactionType}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-center font-bold">
                            <span className={tx.transactionType === 'RECEIVE' ? 'text-emerald-600' : 'text-blue-600'}>
                              {tx.transactionType === 'RECEIVE' ? `+${tx.quantity}` : `-${tx.quantity}`}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-center font-bold text-slate-900">
                            {tx.balanceAfter} {tx.unit}
                          </td>
                          <td className="px-3 py-2 text-slate-700">
                            {tx.transactionType === 'RECEIVE' ? tx.sourceOrSupplier : tx.recipientName}
                            {tx.department && <div className="text-[11px] text-slate-400">{tx.department}</div>}
                          </td>
                          <td className="px-3 py-2 text-slate-500">
                            {tx.purpose || tx.notes || '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setShowHistoryModal(false)}
                className="px-6 py-2 bg-[#002244] text-white text-xs font-bold rounded-xl shadow"
              >
                Close Ledger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
