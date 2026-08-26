import React, { useState, useEffect } from 'react';
import { 
  Search, RefreshCw, Filter, ArrowDownToLine, ArrowUpFromLine, 
  RotateCcw, AlertOctagon, ArrowRightLeft, FileSpreadsheet, Building, User
} from 'lucide-react';
import { StockTransaction, StockTransactionType } from '../../types';

interface StockTransactionsLogProps {
  campusScope: string;
}

export const StockTransactionsLog: React.FC<StockTransactionsLogProps> = ({ campusScope }) => {
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      let url = `/api/admin/assets/transactions?campusId=${campusScope}`;
      if (typeFilter !== 'ALL') url += `&type=${typeFilter}`;
      if (departmentFilter !== 'ALL') url += `&department=${encodeURIComponent(departmentFilter)}`;
      if (searchTerm) url += `&q=${encodeURIComponent(searchTerm)}`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.ok) {
        setTransactions(data.transactions || []);
      }
    } catch (err) {
      console.error('Failed to load stock transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [campusScope, typeFilter, departmentFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTransactions();
  };

  const getTransactionBadge = (type: StockTransactionType) => {
    switch (type) {
      case 'RECEIVE':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
            <ArrowDownToLine className="w-3 h-3" /> RECEIVE (GRN)
          </span>
        );
      case 'ISSUE':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 border border-blue-200">
            <ArrowUpFromLine className="w-3 h-3" /> ISSUE (SIV)
          </span>
        );
      case 'RETURN':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-bold text-purple-700 border border-purple-200">
            <RotateCcw className="w-3 h-3" /> RETURN
          </span>
        );
      case 'DISPOSAL':
      case 'DAMAGE':
      case 'LOSS':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 border border-rose-200">
            <AlertOctagon className="w-3 h-3" /> {type}
          </span>
        );
      case 'TRANSFER_IN':
      case 'TRANSFER_OUT':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 border border-amber-200">
            <ArrowRightLeft className="w-3 h-3" /> {type}
          </span>
        );
      default:
        return <span className="text-[11px] font-semibold text-slate-700">{type}</span>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by reference voucher #, material name, recipient, or purpose..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#002244]/20"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter transactions by type"
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002244]/20"
          >
            <option value="ALL">All Transaction Types</option>
            <option value="RECEIVE">Stock In (Receive)</option>
            <option value="ISSUE">Stock Out (Issue)</option>
            <option value="RETURN">Returns</option>
            <option value="WRITE_OFF">Write Offs</option>
            <option value="TRANSFER">Inter-Campus Transfers</option>
          </select>

          <button
            onClick={fetchTransactions}
            title="Refresh transaction log"
            className="p-2 text-slate-600 hover:text-[#002244] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5">Date & Voucher #</th>
                <th className="px-4 py-3.5">Transaction Type</th>
                <th className="px-4 py-3.5">Material Details</th>
                <th className="px-4 py-3.5 text-center">Qty / Movement</th>
                <th className="px-4 py-3.5 text-center">Balance After</th>
                <th className="px-4 py-3.5">Recipient / Source</th>
                <th className="px-4 py-3.5">Authorized By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-400" />
                    Loading stock transactions history...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                    No transactions found in this audit log.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{new Date(tx.transactionDate).toLocaleDateString()}</div>
                      <div className="font-mono text-[11px] text-slate-500">{tx.referenceNumber || 'N/A'}</div>
                    </td>
                    <td className="px-4 py-3">
                      {getTransactionBadge(tx.transactionType)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-800">{tx.materialName}</div>
                      <div className="text-[11px] text-slate-400">{tx.campusName}</div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-sm font-bold ${tx.transactionType === 'RECEIVE' || tx.transactionType === 'RETURN' ? 'text-emerald-600' : 'text-blue-600'}`}>
                        {tx.transactionType === 'RECEIVE' || tx.transactionType === 'RETURN' ? `+${tx.quantity}` : `-${tx.quantity}`}
                      </span>
                      <span className="text-[11px] text-slate-400 ml-1">{tx.unit}</span>
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-slate-800">
                      {tx.balanceAfter} {tx.unit}
                    </td>
                    <td className="px-4 py-3">
                      {tx.transactionType === 'RECEIVE' ? (
                        <div className="font-medium text-slate-800">From: {tx.sourceOrSupplier || 'Supplier'}</div>
                      ) : (
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1">
                            <User className="w-3 h-3 text-slate-400 shrink-0" />
                            {tx.recipientName || tx.responsiblePerson}
                          </div>
                          <div className="text-[11px] text-slate-500">{tx.department}</div>
                        </div>
                      )}
                      {tx.purpose && <div className="text-[11px] text-slate-400 italic mt-0.5">{tx.purpose}</div>}
                    </td>
                    <td className="px-4 py-3 text-slate-600 font-medium">
                      {tx.authorizedBy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
