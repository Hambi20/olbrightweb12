import React, { useState, useEffect } from 'react';
import { 
  ArrowRightLeft, Wrench, RefreshCw, Search, Building, User, 
  MapPin, AlertTriangle, CheckCircle2, Calendar, FileText
} from 'lucide-react';
import { AssetTransfer, AssetMaintenanceLog } from '../../types';

interface AssetTransfersAndMaintenanceProps {
  campusScope: string;
}

export const AssetTransfersAndMaintenance: React.FC<AssetTransfersAndMaintenanceProps> = ({ campusScope }) => {
  const [activeSubTab, setActiveSubTab] = useState<'TRANSFERS' | 'MAINTENANCE'>('TRANSFERS');
  const [transfers, setTransfers] = useState<AssetTransfer[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<AssetMaintenanceLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeSubTab === 'TRANSFERS') {
        const res = await fetch(`/api/admin/assets/transfers?campusId=${campusScope}`);
        const data = await res.json();
        if (data.ok) {
          setTransfers(data.transfers || []);
        }
      } else {
        const res = await fetch(`/api/admin/assets/maintenance?campusId=${campusScope}`);
        const data = await res.json();
        if (data.ok) {
          setMaintenanceLogs(data.maintenance || []);
        }
      }
    } catch (err) {
      console.error('Failed to load transfers/maintenance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [campusScope, activeSubTab]);

  return (
    <div className="space-y-4">
      {/* Sub-tab Navigation & Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab('TRANSFERS')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeSubTab === 'TRANSFERS'
                ? 'bg-[#002244] text-white shadow'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Asset Transfers ({transfers.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('MAINTENANCE')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeSubTab === 'MAINTENANCE'
                ? 'bg-[#002244] text-white shadow'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Repairs & Incidents ({maintenanceLogs.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            title="Refresh logs"
            className="p-2 text-slate-600 hover:text-[#002244] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* TRANSFERS VIEW */}
      {activeSubTab === 'TRANSFERS' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5">Date & Timestamp</th>
                  <th className="px-4 py-3.5">Asset</th>
                  <th className="px-4 py-3.5">Origin (From)</th>
                  <th className="px-4 py-3.5">Destination (To)</th>
                  <th className="px-4 py-3.5">New Custodian</th>
                  <th className="px-4 py-3.5">Reason & Authorization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-400" />
                      Loading transfer logs...
                    </td>
                  </tr>
                ) : transfers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                      No asset transfers recorded.
                    </td>
                  </tr>
                ) : (
                  transfers.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{new Date(t.createdAt).toLocaleDateString()}</div>
                        <div className="text-[11px] text-slate-400">{new Date(t.createdAt).toLocaleTimeString()}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{t.assetName}</div>
                        <div className="font-mono text-[11px] text-[#002244] font-semibold">{t.assetCode}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800 flex items-center gap-1">
                          <Building className="w-3 h-3 text-slate-400 shrink-0" />
                          {t.fromCampusName}
                        </div>
                        <div className="text-[11px] text-slate-500">{t.fromLocation}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-blue-800 flex items-center gap-1">
                          <Building className="w-3 h-3 text-blue-500 shrink-0" />
                          {t.toCampusName}
                        </div>
                        <div className="text-[11px] text-slate-600 font-medium">{t.toLocation} ({t.toDepartment})</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400 shrink-0" />
                          {t.newResponsiblePersonName}
                        </div>
                        {t.newResponsiblePersonRole && (
                          <div className="text-[11px] text-slate-500">{t.newResponsiblePersonRole}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-800 font-medium">{t.reason}</div>
                        <div className="text-[11px] text-slate-400">Auth: {t.authorizedBy}</div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MAINTENANCE VIEW */}
      {activeSubTab === 'MAINTENANCE' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5">Incident Date</th>
                  <th className="px-4 py-3.5">Asset Code & Name</th>
                  <th className="px-4 py-3.5">Type & Condition Change</th>
                  <th className="px-4 py-3.5">Description</th>
                  <th className="px-4 py-3.5">Technician / Vendor</th>
                  <th className="px-4 py-3.5 text-right">Repair Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-400" />
                      Loading maintenance & incident logs...
                    </td>
                  </tr>
                ) : maintenanceLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                      No repair incidents recorded.
                    </td>
                  </tr>
                ) : (
                  maintenanceLogs.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {m.incidentDate}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{m.assetName}</div>
                        <div className="font-mono text-[11px] text-[#002244] font-semibold">{m.assetCode}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-bold text-[11px] border border-amber-200">
                          {m.type}
                        </span>
                        <div className="text-[11px] text-slate-500 mt-1">
                          Condition: <b>{m.previousCondition} → {m.newCondition}</b>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-800 font-medium">
                        {m.description}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {m.technicianOrVendor || 'Internal IT / Maintenance Staff'}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900">
                        {m.repairCostETB ? `${m.repairCostETB} ETB` : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
