import React, { useState, useEffect } from 'react';
import { StudentFinancialStatement } from '../types';
import { 
  DollarSign, 
  Search, 
  FileText, 
  CreditCard, 
  Tag, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Calendar, 
  Download, 
  ShieldCheck, 
  Clock, 
  Loader2,
  Building2,
  Phone
} from 'lucide-react';
import { safeFetchJson } from '../lib/api';

interface StudentFinancialPortalProps {
  initialPhone?: string;
  initialAppNumber?: string;
}

export const StudentFinancialPortal: React.FC<StudentFinancialPortalProps> = ({ initialPhone, initialAppNumber }) => {
  const [identifier, setIdentifier] = useState(initialPhone || initialAppNumber || '');
  const [statement, setStatement] = useState<StudentFinancialStatement | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatement = async (queryVal: string) => {
    if (!queryVal.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const isAppNum = queryVal.startsWith('OB-') || queryVal.startsWith('APP-') || queryVal.includes('/');
      const params = isAppNum 
        ? `applicationNumber=${encodeURIComponent(queryVal.trim())}`
        : `phone=${encodeURIComponent(queryVal.trim())}`;

      const res = await safeFetchJson(`/api/student/financial-statement?${params}`);
      if (res.ok && res.statement) {
        setStatement(res.statement);
      } else {
        setError(res.error || 'Student financial statement not found for the provided credential.');
        setStatement(null);
      }
    } catch (err: any) {
      setError(err.message || 'Error fetching financial statement');
      setStatement(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPhone || initialAppNumber) {
      fetchStatement(initialPhone || initialAppNumber || '');
    }
  }, [initialPhone, initialAppNumber]);

  return (
    <div className="space-y-6" id="student-financial-portal">
      {/* Search Header */}
      {!initialPhone && !initialAppNumber && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="max-w-xl">
            <h2 className="text-xl font-bold text-white mb-1">Student Financial Statement & Ledger</h2>
            <p className="text-xs text-slate-400 mb-4">
              Enter your registered Phone Number, Application Number, or Student ID to view your canonical fees, verified payments, and current balance.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchStatement(identifier);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g. 0911223344 or OB-2026-XXXX"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 font-mono"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm rounded-xl transition flex items-center gap-2 shadow-lg shadow-amber-600/20"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                Lookup Ledger
              </button>
            </form>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {statement && (
        <div className="space-y-6 animate-in fade-in zoom-in-95">
          {/* Identity & Overall Standing Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
                    {statement.officialStudentId}
                  </span>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="text-xs text-slate-400">{statement.studyLevel} Program</span>
                </div>
                <h3 className="text-2xl font-bold text-white mt-1">{statement.studentName}</h3>
                <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  Campus ID: {statement.campusId} | Program ID: {statement.programId}
                </p>
              </div>

              {/* Financial Status Badge */}
              <div className="text-right">
                <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Financial Clearance Standing</div>
                {statement.financialStanding === 'CLEARED' ? (
                  <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-4 h-4" />
                    FINANCIALLY CLEARED (0.00 ETB)
                  </div>
                ) : statement.financialStanding === 'OUTSTANDING_BALANCE' ? (
                  <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <AlertCircle className="w-4 h-4" />
                    OUTSTANDING: {statement.netBalance.toLocaleString()} ETB
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <Sparkles className="w-4 h-4" />
                    SURPLUS CREDIT: {Math.abs(statement.netBalance).toLocaleString()} ETB
                  </div>
                )}
              </div>
            </div>

            {/* Derived Balance Breakdown Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Total Valid Charges</div>
                <div className="text-xl font-bold text-white mt-1 font-mono">{statement.totalCharges.toLocaleString()} <span className="text-xs text-slate-500 font-normal">ETB</span></div>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Verified Payments</div>
                <div className="text-xl font-bold text-emerald-400 mt-1 font-mono">{statement.totalVerifiedPayments.toLocaleString()} <span className="text-xs text-emerald-500/60 font-normal">ETB</span></div>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Approved Waivers / Discounts</div>
                <div className="text-xl font-bold text-purple-400 mt-1 font-mono">{statement.totalAdjustments.toLocaleString()} <span className="text-xs text-purple-500/60 font-normal">ETB</span></div>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Net Current Balance</div>
                <div className={`text-xl font-bold mt-1 font-mono ${statement.netBalance > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {statement.netBalance.toLocaleString()} <span className="text-xs font-normal">ETB</span>
                </div>
              </div>
            </div>
          </div>

          {/* Charges Ledger */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                Institutional Invoices & Fee Charges ({statement.charges.length})
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/60 uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Invoice #</th>
                    <th className="px-5 py-3 font-semibold">Description</th>
                    <th className="px-5 py-3 font-semibold">Academic Term</th>
                    <th className="px-5 py-3 font-semibold text-right">Amount</th>
                    <th className="px-5 py-3 font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {statement.charges.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                        No tuition or fee invoices billed to date.
                      </td>
                    </tr>
                  ) : (
                    statement.charges.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-800/30">
                        <td className="px-5 py-3.5 font-mono text-slate-300">
                          <div>{c.id}</div>
                          <div className="text-[10px] text-slate-500">{c.chargeType}</div>
                        </td>
                        <td className="px-5 py-3.5 text-white font-medium">{c.description}</td>
                        <td className="px-5 py-3.5 text-slate-400">{c.academicYear} {c.semester ? `(Sem ${c.semester})` : ''}</td>
                        <td className="px-5 py-3.5 text-right font-mono font-medium text-slate-100">{c.amount.toLocaleString()} ETB</td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            c.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Receipts & Bank Deposits */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                Verified Payment Receipts & Deposits ({statement.payments.length})
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/60 uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Payment ID</th>
                    <th className="px-5 py-3 font-semibold">Bank / Method</th>
                    <th className="px-5 py-3 font-semibold">Transaction Ref</th>
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold text-right">Amount</th>
                    <th className="px-5 py-3 font-semibold text-center">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {statement.payments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                        No verified payments on file.
                      </td>
                    </tr>
                  ) : (
                    statement.payments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-800/30">
                        <td className="px-5 py-3.5 font-mono text-slate-300">{p.id}</td>
                        <td className="px-5 py-3.5 text-slate-200">{p.bankName || 'Bank Transfer'}</td>
                        <td className="px-5 py-3.5 font-mono text-amber-400">{p.transactionReference || 'N/A'}</td>
                        <td className="px-5 py-3.5 text-slate-400">{new Date(p.paymentDate || p.createdAt || '').toLocaleDateString()}</td>
                        <td className="px-5 py-3.5 text-right font-mono font-medium text-emerald-400">{p.amount.toLocaleString()} ETB</td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            p.status === 'VERIFIED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
