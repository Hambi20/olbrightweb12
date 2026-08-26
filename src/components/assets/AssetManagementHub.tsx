import React, { useState, useEffect, useCallback } from 'react';
import { 
  Building2, Layers, Package, ArrowRightLeft, Wrench, 
  FileSpreadsheet, AlertTriangle, ShieldCheck, CheckCircle2, 
  Plus, RefreshCw, BarChart3, Clock, Sparkles, Database 
} from 'lucide-react';
import { FixedAssetsList } from './FixedAssetsList';
import { ConsumablesList } from './ConsumablesList';
import { StockTransactionsLog } from './StockTransactionsLog';
import { AssetTransfersAndMaintenance } from './AssetTransfersAndMaintenance';
import { MasterDataManagement } from './MasterDataManagement';
import { AssetReportsModal } from './AssetReportsModal';
import { AssetDashboardStats } from '../../types';

interface AssetManagementHubProps {
  currentAdmin?: {
    id: string;
    role: string;
    campusId?: string;
    fullName?: string;
  };
  campuses?: Array<{ id: string; name: string }>;
}

export const AssetManagementHub: React.FC<AssetManagementHubProps> = ({ currentAdmin, campuses = [] }) => {
  // Determine default campus scope based on admin role
  const isSuperAdmin = currentAdmin?.role === 'SUPER_ADMIN';
  const initialCampus = isSuperAdmin ? 'ALL_CAMPUSES' : (currentAdmin?.campusId || 'dire_dawa');
  const [selectedCampus, setSelectedCampus] = useState<string>(initialCampus);

  const [activeTab, setActiveTab] = useState<'FIXED_ASSETS' | 'CONSUMABLES' | 'TRANSACTIONS' | 'TRANSFERS_MAINTENANCE' | 'MASTER_DATA'>('FIXED_ASSETS');
  const [stats, setStats] = useState<AssetDashboardStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [showReportsModal, setShowReportsModal] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res = await fetch(`/api/admin/assets/stats?campusId=${selectedCampus}`);
      const data = await res.json();
      if (data.ok && data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to load asset statistics:', err);
    } finally {
      setLoadingStats(false);
    }
  }, [selectedCampus]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <div className="space-y-6">
      {/* Top Header & Campus Isolation Bar */}
      <div className="bg-gradient-to-r from-[#002244] via-[#003366] to-[#002244] text-white p-6 rounded-3xl shadow-xl border border-slate-700/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-[#C59B27] text-[#002244] text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                Institutional Property & Supply Control
              </span>
              <span className="text-slate-300 text-xs font-mono">OL-BRIGHT ACADEMIC ASSET OS</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Package className="w-7 h-7 text-[#C59B27]" />
              Asset & Material Management
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl">
              Track custody, locations, consumable stock movements, and maintenance logs across Nekemte and Dire Dawa campuses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Campus Selector */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-1 border border-white/20 flex items-center gap-1">
              <Building2 className="w-4 h-4 text-[#C59B27] ml-2 shrink-0" />
              <select
                value={selectedCampus}
                onChange={(e) => setSelectedCampus(e.target.value)}
                disabled={!isSuperAdmin && !!currentAdmin?.campusId}
                aria-label="Select campus for asset management"
                className="bg-transparent text-white text-xs font-bold px-2 py-1.5 focus:outline-none cursor-pointer [&>option]:text-slate-900"
              >
                {isSuperAdmin && <option value="ALL_CAMPUSES">All Campuses (Consolidated)</option>}
                <option value="dire_dawa">Dire Dawa Campus</option>
                <option value="nekemte">Nekemte Campus</option>
              </select>
            </div>

            {/* Reports Trigger */}
            <button
              onClick={() => setShowReportsModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#C59B27] hover:bg-[#9A771C] text-[#002244] text-xs font-bold rounded-2xl shadow transition"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Official Reports</span>
            </button>
          </div>
        </div>

        {/* Realtime KPI Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-white/10">
          {/* Total Fixed Assets */}
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10 backdrop-blur-sm">
            <div className="text-[11px] font-medium text-slate-300">Total Fixed Assets</div>
            <div className="text-xl font-black text-white mt-0.5">{stats?.totalFixedAssets ?? '—'}</div>
            <div className="text-[10px] text-slate-400 mt-1">Computers, lab, furniture</div>
          </div>

          {/* In Active Use */}
          <div className="bg-emerald-500/10 rounded-2xl p-3 border border-emerald-500/20 backdrop-blur-sm">
            <div className="text-[11px] font-medium text-emerald-300">In Active Use</div>
            <div className="text-xl font-black text-emerald-400 mt-0.5">{stats?.assetsInUse ?? '—'}</div>
            <div className="text-[10px] text-emerald-300/70 mt-1">Operational in rooms</div>
          </div>

          {/* Repairs / Damaged */}
          <div className="bg-amber-500/10 rounded-2xl p-3 border border-amber-500/20 backdrop-blur-sm">
            <div className="text-[11px] font-medium text-amber-300">Under Repair / Damaged</div>
            <div className="text-xl font-black text-amber-400 mt-0.5">
              {(stats?.assetsUnderRepair ?? 0) + (stats?.assetsDamaged ?? 0)}
            </div>
            <div className="text-[10px] text-amber-300/70 mt-1">Needs attention</div>
          </div>

          {/* Consumable Items */}
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10 backdrop-blur-sm">
            <div className="text-[11px] font-medium text-slate-300">Consumable SKUs</div>
            <div className="text-xl font-black text-white mt-0.5">{stats?.totalConsumableItems ?? '—'}</div>
            <div className="text-[10px] text-slate-400 mt-1">Paper, toner, supplies</div>
          </div>

          {/* Low Stock Alerts */}
          <div className="bg-rose-500/10 rounded-2xl p-3 border border-rose-500/20 backdrop-blur-sm">
            <div className="text-[11px] font-medium text-rose-300">Low Stock Alert</div>
            <div className="text-xl font-black text-rose-400 mt-0.5">{stats?.lowStockItemsCount ?? '—'}</div>
            <div className="text-[10px] text-rose-300/70 mt-1">Below minimum level</div>
          </div>

          {/* Transfers Recorded */}
          <div className="bg-blue-500/10 rounded-2xl p-3 border border-blue-500/20 backdrop-blur-sm">
            <div className="text-[11px] font-medium text-blue-300">Total Transfers</div>
            <div className="text-xl font-black text-blue-400 mt-0.5">{stats?.totalTransfersCount ?? '—'}</div>
            <div className="text-[10px] text-blue-300/70 mt-1">Custody change history</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <button
          onClick={() => setActiveTab('FIXED_ASSETS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
            activeTab === 'FIXED_ASSETS'
              ? 'bg-[#002244] text-white shadow'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Layers className="w-4 h-4 text-[#C59B27]" />
          <span>Fixed Assets Inventory</span>
        </button>

        <button
          onClick={() => setActiveTab('CONSUMABLES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
            activeTab === 'CONSUMABLES'
              ? 'bg-[#002244] text-white shadow'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Package className="w-4 h-4 text-[#C59B27]" />
          <span>Consumable Materials & Supplies</span>
        </button>

        <button
          onClick={() => setActiveTab('TRANSACTIONS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
            activeTab === 'TRANSACTIONS'
              ? 'bg-[#002244] text-white shadow'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Clock className="w-4 h-4 text-[#C59B27]" />
          <span>Stock Movement Ledger (GRN / SIV)</span>
        </button>

        <button
          onClick={() => setActiveTab('TRANSFERS_MAINTENANCE')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
            activeTab === 'TRANSFERS_MAINTENANCE'
              ? 'bg-[#002244] text-white shadow'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <ArrowRightLeft className="w-4 h-4 text-[#C59B27]" />
          <span>Transfers & Maintenance Log</span>
        </button>

        <button
          onClick={() => setActiveTab('MASTER_DATA')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
            activeTab === 'MASTER_DATA'
              ? 'bg-[#002244] text-white shadow'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Database className="w-4 h-4 text-[#C59B27]" />
          <span>Master Data Management</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div>
        {activeTab === 'FIXED_ASSETS' && (
          <FixedAssetsList campusScope={selectedCampus} onRefreshStats={fetchStats} />
        )}
        {activeTab === 'CONSUMABLES' && (
          <ConsumablesList campusScope={selectedCampus} onRefreshStats={fetchStats} />
        )}
        {activeTab === 'TRANSACTIONS' && (
          <StockTransactionsLog campusScope={selectedCampus} />
        )}
        {activeTab === 'TRANSFERS_MAINTENANCE' && (
          <AssetTransfersAndMaintenance campusScope={selectedCampus} />
        )}
        {activeTab === 'MASTER_DATA' && (
          <MasterDataManagement selectedCampus={selectedCampus} />
        )}
      </div>

      {/* Reports & Register Modal */}
      {showReportsModal && (
        <AssetReportsModal
          campusScope={selectedCampus}
          onClose={() => setShowReportsModal(false)}
        />
      )}
    </div>
  );
};
