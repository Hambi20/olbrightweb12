import React, { useState, useEffect } from 'react';
import { 
  Printer, Download, FileSpreadsheet, Building, Calendar, 
  CheckCircle2, AlertTriangle, ShieldCheck, Filter, FileText
} from 'lucide-react';

interface AssetReportsModalProps {
  campusScope: string;
  onClose: () => void;
}

export const AssetReportsModal: React.FC<AssetReportsModalProps> = ({ campusScope, onClose }) => {
  const [reportType, setReportType] = useState<'ASSET_REGISTER' | 'MATERIAL_BALANCE' | 'ISSUANCE_LOG'>('ASSET_REGISTER');
  const [reportData, setReportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      if (reportType === 'ASSET_REGISTER') {
        const res = await fetch(`/api/admin/assets/fixed?campusId=${campusScope}`);
        const data = await res.json();
        setReportData(data.assets || []);
      } else if (reportType === 'MATERIAL_BALANCE') {
        const res = await fetch(`/api/admin/assets/materials?campusId=${campusScope}`);
        const data = await res.json();
        setReportData(data.materials || []);
      } else {
        const res = await fetch(`/api/admin/assets/transactions?campusId=${campusScope}&type=ISSUE`);
        const data = await res.json();
        setReportData(data.transactions || []);
      }
    } catch (err) {
      console.error('Failed to generate report:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [reportType, campusScope]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header - Screen Only */}
        <div className="bg-[#002244] text-white px-6 py-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="w-6 h-6 text-[#C59B27]" />
            <div>
              <h3 className="text-base font-bold">Institutional Asset & Stock Register Reports</h3>
              <p className="text-xs text-slate-300">Official physical verification records for internal & external audit</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#C59B27] hover:bg-[#9A771C] text-[#002244] text-xs font-bold rounded-xl shadow transition"
            >
              <Printer className="w-4 h-4" />
              <span>Print Official Register</span>
            </button>
            <button onClick={onClose} className="text-slate-300 hover:text-white text-lg font-bold ml-2">✕</button>
          </div>
        </div>

        {/* Controls - Screen Only */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setReportType('ASSET_REGISTER')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
                reportType === 'ASSET_REGISTER' ? 'bg-[#002244] text-white' : 'text-slate-600 bg-white border border-slate-200'
              }`}
            >
              Institutional Fixed Asset Register
            </button>
            <button
              onClick={() => setReportType('MATERIAL_BALANCE')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
                reportType === 'MATERIAL_BALANCE' ? 'bg-[#002244] text-white' : 'text-slate-600 bg-white border border-slate-200'
              }`}
            >
              Consumable Material Stock Balance
            </button>
            <button
              onClick={() => setReportType('ISSUANCE_LOG')}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
                reportType === 'ISSUANCE_LOG' ? 'bg-[#002244] text-white' : 'text-slate-600 bg-white border border-slate-200'
              }`}
            >
              Department Store Issuance Log
            </button>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Campus Scope: <span className="font-bold text-slate-800 uppercase">{campusScope === 'ALL' || campusScope === 'ALL_CAMPUSES' ? 'All Campuses' : campusScope.replace('_', ' ')}</span>
          </div>
        </div>

        {/* Report Content - Printable */}
        <div className="p-8 space-y-6 max-h-[75vh] overflow-y-auto print:max-h-none print:overflow-visible print:p-0">
          {/* Institutional Heading */}
          <div className="text-center border-b-2 border-[#002244] pb-4">
            <h1 className="text-xl font-black text-[#002244] tracking-tight">OL-BRIGHT INTERNATIONAL COLLEGE</h1>
            <h2 className="text-sm font-bold text-slate-700 tracking-wide uppercase mt-0.5">
              PROPERTY, ASSET & INVENTORY CONTROL REGISTRY
            </h2>
            <div className="flex items-center justify-center gap-6 mt-2 text-xs text-slate-500 font-medium">
              <span>Report: <b className="text-slate-900">{reportType.replace('_', ' ')}</b></span>
              <span>Generated: <b className="text-slate-900">{new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</b></span>
              <span>Campus: <b className="text-slate-900">{campusScope === 'ALL' || campusScope === 'ALL_CAMPUSES' ? 'Dire Dawa & Nekemte' : campusScope.replace('_', ' ').toUpperCase()}</b></span>
            </div>
          </div>

          {/* ASSET REGISTER TABLE */}
          {reportType === 'ASSET_REGISTER' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-300">
                <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                  <tr>
                    <th className="px-3 py-2 border-r border-slate-300">#</th>
                    <th className="px-3 py-2 border-r border-slate-300">Asset Code</th>
                    <th className="px-3 py-2 border-r border-slate-300">Description / Model</th>
                    <th className="px-3 py-2 border-r border-slate-300">Serial No.</th>
                    <th className="px-3 py-2 border-r border-slate-300">Campus & Location</th>
                    <th className="px-3 py-2 border-r border-slate-300">Custodian (Person)</th>
                    <th className="px-3 py-2 border-r border-slate-300 text-center">Condition</th>
                    <th className="px-3 py-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {reportData.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 border-r border-slate-300 text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-2 border-r border-slate-300 font-mono font-bold text-slate-900">{item.assetCode}</td>
                      <td className="px-3 py-2 border-r border-slate-300 font-semibold text-slate-800">{item.assetName} {item.model ? `(${item.model})` : ''}</td>
                      <td className="px-3 py-2 border-r border-slate-300 font-mono text-[11px] text-slate-600">{item.serialNumber || 'N/A'}</td>
                      <td className="px-3 py-2 border-r border-slate-300 text-slate-700">{item.campusName} - {item.location}</td>
                      <td className="px-3 py-2 border-r border-slate-300 font-medium text-slate-900">{item.responsiblePersonName}</td>
                      <td className="px-3 py-2 border-r border-slate-300 text-center font-bold text-slate-700">{item.condition}</td>
                      <td className="px-3 py-2 text-center font-bold text-slate-700">{item.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* MATERIAL BALANCE TABLE */}
          {reportType === 'MATERIAL_BALANCE' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-300">
                <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                  <tr>
                    <th className="px-3 py-2 border-r border-slate-300">#</th>
                    <th className="px-3 py-2 border-r border-slate-300">Material Code</th>
                    <th className="px-3 py-2 border-r border-slate-300">Material Name & Category</th>
                    <th className="px-3 py-2 border-r border-slate-300">Campus & Storage</th>
                    <th className="px-3 py-2 border-r border-slate-300 text-center">Unit</th>
                    <th className="px-3 py-2 border-r border-slate-300 text-center">Current Stock</th>
                    <th className="px-3 py-2 border-r border-slate-300 text-center">Min Threshold</th>
                    <th className="px-3 py-2 text-center">Stock Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {reportData.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 border-r border-slate-300 text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-2 border-r border-slate-300 font-mono font-bold text-slate-900">{item.materialCode}</td>
                      <td className="px-3 py-2 border-r border-slate-300 font-semibold text-slate-800">{item.materialName} ({item.category})</td>
                      <td className="px-3 py-2 border-r border-slate-300 text-slate-700">{item.campusName} - {item.storageLocation}</td>
                      <td className="px-3 py-2 border-r border-slate-300 text-center font-mono font-bold">{item.unit}</td>
                      <td className="px-3 py-2 border-r border-slate-300 text-center font-extrabold text-slate-900 text-sm">{item.currentBalance}</td>
                      <td className="px-3 py-2 border-r border-slate-300 text-center text-slate-500">{item.minimumStockLevel}</td>
                      <td className="px-3 py-2 text-center font-bold">
                        {item.currentBalance <= 0 ? (
                          <span className="text-rose-700">OUT OF STOCK</span>
                        ) : item.currentBalance <= item.minimumStockLevel ? (
                          <span className="text-amber-700">LOW STOCK</span>
                        ) : (
                          <span className="text-emerald-700">ADEQUATE</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ISSUANCE LOG TABLE */}
          {reportType === 'ISSUANCE_LOG' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-300">
                <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                  <tr>
                    <th className="px-3 py-2 border-r border-slate-300">Date</th>
                    <th className="px-3 py-2 border-r border-slate-300">Voucher #</th>
                    <th className="px-3 py-2 border-r border-slate-300">Material</th>
                    <th className="px-3 py-2 border-r border-slate-300 text-center">Qty Issued</th>
                    <th className="px-3 py-2 border-r border-slate-300">Department / Unit</th>
                    <th className="px-3 py-2 border-r border-slate-300">Recipient Staff</th>
                    <th className="px-3 py-2">Official Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {reportData.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 border-r border-slate-300 text-slate-700">{new Date(item.transactionDate).toLocaleDateString()}</td>
                      <td className="px-3 py-2 border-r border-slate-300 font-mono font-bold text-slate-900">{item.referenceNumber || 'N/A'}</td>
                      <td className="px-3 py-2 border-r border-slate-300 font-semibold text-slate-800">{item.materialName}</td>
                      <td className="px-3 py-2 border-r border-slate-300 text-center font-bold text-blue-700">{item.quantity} {item.unit}</td>
                      <td className="px-3 py-2 border-r border-slate-300 text-slate-700">{item.department}</td>
                      <td className="px-3 py-2 border-r border-slate-300 font-bold text-slate-900">{item.recipientName}</td>
                      <td className="px-3 py-2 text-slate-600">{item.purpose || item.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Institutional Signature & Verification Footer for Official Registers */}
          <div className="pt-12 grid grid-cols-3 gap-8 text-center text-xs font-semibold text-slate-700">
            <div>
              <div className="border-t border-slate-400 pt-2">Storekeeper / Property Officer</div>
              <div className="text-[11px] text-slate-400 mt-1">Signature & Date</div>
            </div>
            <div>
              <div className="border-t border-slate-400 pt-2">Internal Auditor / Finance Head</div>
              <div className="text-[11px] text-slate-400 mt-1">Signature & Date</div>
            </div>
            <div>
              <div className="border-t border-slate-400 pt-2">Campus Dean / Managing Director</div>
              <div className="text-[11px] text-slate-400 mt-1">Institutional Seal & Signature</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
