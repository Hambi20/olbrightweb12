import React, { useState, useEffect } from 'react';
import { 
  StudentRegistration, 
  Campus, 
  Program, 
  StudentCharge, 
  FinancialAdjustment, 
  PaymentRecord, 
  PaymentAllocation, 
  StudentFinancialStatement,
  ChargeType,
  AdjustmentType
} from '../types';
import { 
  DollarSign, 
  PlusCircle, 
  Search, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  CreditCard, 
  FileText, 
  ArrowUpRight, 
  ArrowDownRight, 
  Receipt, 
  ShieldCheck, 
  User, 
  Building2, 
  Tag, 
  Loader2,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';
import { safeFetchJson, renderText } from '../lib/api';

interface FinanceManagementHubProps {
  campuses: Campus[];
  programs: Program[];
  selectedCampusId?: string;
}

export const FinanceManagementHub: React.FC<FinanceManagementHubProps> = ({ campuses, programs, selectedCampusId }) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'LEDGER' | 'INVOICING' | 'ADJUSTMENTS' | 'PAYMENTS'>('OVERVIEW');
  const [statements, setStatements] = useState<StudentFinancialStatement[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCampusFilter, setSelectedCampusFilter] = useState(selectedCampusId || 'ALL');
  const [selectedStandingFilter, setSelectedStandingFilter] = useState('ALL');

  // Selected student for detailed statement drawer / invoicing
  const [selectedStatement, setSelectedStatement] = useState<StudentFinancialStatement | null>(null);

  // New Charge Modal State
  const [chargeModalOpen, setChargeModalOpen] = useState(false);
  const [targetStudentId, setTargetStudentId] = useState('');
  const [chargeType, setChargeType] = useState<ChargeType>('TUITION_TERM');
  const [chargeAmount, setChargeAmount] = useState('');
  const [chargeDesc, setChargeDesc] = useState('');
  const [chargeYear, setChargeYear] = useState('2025/2026');
  const [chargeSemester, setChargeSemester] = useState('1');
  const [chargeDueDate, setChargeDueDate] = useState('');
  const [chargeSubmitting, setChargeSubmitting] = useState(false);

  // New Adjustment Modal State
  const [adjModalOpen, setAdjModalOpen] = useState(false);
  const [adjStudentId, setAdjStudentId] = useState('');
  const [adjType, setAdjType] = useState<AdjustmentType>('SCHOLARSHIP_WAIVER');
  const [adjAmount, setAdjAmount] = useState('');
  const [adjReason, setAdjReason] = useState('');
  const [adjDocRef, setAdjDocRef] = useState('');
  const [adjSubmitting, setAdjSubmitting] = useState(false);

  // Manual Payment Record Modal State
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payStudentId, setPayStudentId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payRef, setPayRef] = useState('');
  const [payBank, setPayBank] = useState('Commercial Bank of Ethiopia (CBE)');
  const [payDate, setPayDate] = useState(new Date().toISOString().split('T')[0]);
  const [paySubmitting, setPaySubmitting] = useState(false);

  const fetchStatements = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (selectedCampusFilter !== 'ALL') q.set('campusId', selectedCampusFilter);
      if (selectedStandingFilter !== 'ALL') q.set('standing', selectedStandingFilter);

      const res = await safeFetchJson(`/api/admin/finance/ledger?${q.toString()}`);
      if (res.ok && res.statements) {
        setStatements(res.statements);
        if (selectedStatement) {
          const updated = res.statements.find((s: any) => s.studentId === selectedStatement.studentId);
          if (updated) setSelectedStatement(updated);
        }
      }
    } catch (err) {
      console.error('Failed to fetch finance ledger statements:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatements();
  }, [selectedCampusFilter, selectedStandingFilter]);

  // Aggregate Metrics
  const totalBilled = statements.reduce((sum, s) => sum + (s.totalCharges || 0), 0);
  const totalCollected = statements.reduce((sum, s) => sum + (s.totalVerifiedPayments || 0), 0);
  const totalOutstanding = statements.reduce((sum, s) => sum + (s.netBalance || 0), 0);
  const totalWaivers = statements.reduce((sum, s) => sum + (s.totalAdjustments || 0), 0);

  // Filtered statements list
  const filteredStatements = statements.filter((s) => {
    const q = searchQuery.toLowerCase();
    return (
      s.studentName.toLowerCase().includes(q) ||
      s.officialStudentId.toLowerCase().includes(q) ||
      s.studentId.toLowerCase().includes(q)
    );
  });

  const handleCreateCharge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStudentId || !chargeAmount || Number(chargeAmount) <= 0) {
      alert('Please select a student and provide a valid charge amount.');
      return;
    }

    setChargeSubmitting(true);
    try {
      const res = await safeFetchJson('/api/admin/finance/charges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: targetStudentId,
          chargeType,
          amount: Number(chargeAmount),
          description: chargeDesc || `${chargeType.replace(/_/g, ' ')}`,
          academicYear: chargeYear,
          semester: chargeSemester,
          dueDate: chargeDueDate || undefined
        })
      });

      if (res.ok) {
        alert('🎉 Charge invoice posted successfully.');
        setChargeModalOpen(false);
        setChargeAmount('');
        setChargeDesc('');
        fetchStatements();
      } else {
        alert('Failed to post charge: ' + (res.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Error posting charge: ' + err.message);
    } finally {
      setChargeSubmitting(false);
    }
  };

  const handleCreateAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjStudentId || !adjAmount || Number(adjAmount) <= 0 || !adjReason) {
      alert('Please provide student, amount, and a mandatory justification reason.');
      return;
    }

    setAdjSubmitting(true);
    try {
      const res = await safeFetchJson('/api/admin/finance/adjustments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: adjStudentId,
          type: adjType,
          amount: Number(adjAmount),
          reason: adjReason,
          documentRef: adjDocRef || undefined
        })
      });

      if (res.ok) {
        alert('🎉 Financial adjustment recorded successfully.');
        setAdjModalOpen(false);
        setAdjAmount('');
        setAdjReason('');
        setAdjDocRef('');
        fetchStatements();
      } else {
        alert('Failed to record adjustment: ' + (res.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Error recording adjustment: ' + err.message);
    } finally {
      setAdjSubmitting(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payStudentId || !payAmount || Number(payAmount) <= 0) {
      alert('Please provide student and valid payment amount.');
      return;
    }

    setPaySubmitting(true);
    try {
      const res = await safeFetchJson('/api/admin/finance/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: payStudentId,
          amount: Number(payAmount),
          transactionReference: payRef || undefined,
          bankName: payBank,
          paymentDate: payDate
        })
      });

      if (res.ok) {
        alert('🎉 Payment recorded and student balance updated successfully.');
        setPayModalOpen(false);
        setPayAmount('');
        setPayRef('');
        fetchStatements();
      } else {
        alert('Failed to record payment: ' + (res.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Error recording payment: ' + err.message);
    } finally {
      setPaySubmitting(false);
    }
  };

  return (
    <div className="space-y-6" id="finance-management-hub">
      {/* Top Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              PHASE 4G CANONICAL ENGINE
            </span>
            <span className="text-xs text-slate-400">Double-Entry Student Accounting</span>
          </div>
          <h2 className="text-2xl font-bold text-white mt-1">Finance & Student Ledger Hub</h2>
          <p className="text-sm text-slate-400">
            Real-time financial obligations, itemized billing, fee waivers, and verified payment allocations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setChargeModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-medium text-sm rounded-xl transition shadow-lg shadow-amber-600/20"
          >
            <PlusCircle className="w-4 h-4" />
            Issue Fee Invoice
          </button>
          <button
            onClick={() => setPayModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm rounded-xl transition shadow-lg shadow-emerald-600/20"
          >
            <CreditCard className="w-4 h-4" />
            Record Payment
          </button>
          <button
            onClick={() => setAdjModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-sm rounded-xl transition"
          >
            <Tag className="w-4 h-4" />
            Waiver / Adjustment
          </button>
          <button
            onClick={fetchStatements}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition"
            title="Refresh Ledger"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Aggregate Financial Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold tracking-wider uppercase">Total Valid Charges</span>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white">{totalBilled.toLocaleString()} <span className="text-sm font-normal text-slate-400">ETB</span></div>
          <div className="text-xs text-slate-500 mt-1">Total tuition & fees billed to students</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold tracking-wider uppercase">Verified Collections</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-400">{totalCollected.toLocaleString()} <span className="text-sm font-normal text-emerald-500/70">ETB</span></div>
          <div className="text-xs text-slate-500 mt-1">Bank deposits & verified receipts</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold tracking-wider uppercase">Outstanding Balance</span>
            <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-rose-400">{totalOutstanding.toLocaleString()} <span className="text-sm font-normal text-rose-500/70">ETB</span></div>
          <div className="text-xs text-slate-500 mt-1">Pending receivables & overdue tuition</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold tracking-wider uppercase">Waivers & Adjustments</span>
            <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
              <Tag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-purple-400">{totalWaivers.toLocaleString()} <span className="text-sm font-normal text-purple-500/70">ETB</span></div>
          <div className="text-xs text-slate-500 mt-1">Scholarships & authorized discounts</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search student name, ID, application number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={selectedCampusFilter}
            onChange={(e) => setSelectedCampusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Campuses</option>
            {campuses.map((c) => (
              <option key={c.id} value={c.id}>
                {renderText(c.name)} ({c.code})
              </option>
            ))}
          </select>

          <select
            value={selectedStandingFilter}
            onChange={(e) => setSelectedStandingFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Financial Standings</option>
            <option value="CLEARED">Cleared (0 ETB Balance)</option>
            <option value="OUTSTANDING_BALANCE">Outstanding Balance</option>
            <option value="CREDIT_SURPLUS">Credit Surplus</option>
          </select>
        </div>
      </div>

      {/* Main Ledger Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-4 font-semibold">Student Identity</th>
                <th className="px-6 py-4 font-semibold">Campus & Program</th>
                <th className="px-6 py-4 font-semibold text-right">Total Charges</th>
                <th className="px-6 py-4 font-semibold text-right">Verified Paid</th>
                <th className="px-6 py-4 font-semibold text-right">Waivers/Discounts</th>
                <th className="px-6 py-4 font-semibold text-right">Net Balance</th>
                <th className="px-6 py-4 font-semibold text-center">Standing</th>
                <th className="px-6 py-4 font-semibold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-amber-500" />
                    Calculating canonical ledger balances...
                  </td>
                </tr>
              ) : filteredStatements.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    No student financial records found matching current filters.
                  </td>
                </tr>
              ) : (
                filteredStatements.map((stmt) => {
                  const campus = campuses.find((c) => c.id === stmt.campusId);
                  const program = programs.find((p) => p.id === stmt.programId);

                  return (
                    <tr key={stmt.studentId} className="hover:bg-slate-800/40 transition">
                      <td className="px-6 py-4">
                        <div className="font-medium text-white">{stmt.studentName}</div>
                        <div className="text-xs text-amber-400/80 font-mono mt-0.5">{stmt.officialStudentId}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-slate-200">{renderText(program?.name || stmt.programId)}</div>
                        <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <Building2 className="w-3 h-3 text-slate-500" />
                          {renderText(campus?.name || stmt.campusId)} ({stmt.studyLevel})
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-medium text-slate-200">
                        {stmt.totalCharges.toLocaleString()} ETB
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-medium text-emerald-400">
                        {stmt.totalVerifiedPayments.toLocaleString()} ETB
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-purple-400">
                        {stmt.totalAdjustments > 0 ? `-${stmt.totalAdjustments.toLocaleString()} ETB` : '0 ETB'}
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-bold">
                        <span className={stmt.netBalance > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                          {stmt.netBalance.toLocaleString()} ETB
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {stmt.financialStanding === 'CLEARED' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 className="w-3 h-3" />
                            CLEARED
                          </span>
                        ) : stmt.financialStanding === 'OUTSTANDING_BALANCE' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            <AlertCircle className="w-3 h-3" />
                            BALANCE DUE
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                            <Sparkles className="w-3 h-3" />
                            SURPLUS
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => setSelectedStatement(stmt)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 rounded-lg text-xs font-medium transition"
                        >
                          View Statement
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Statement Detail Drawer / Modal */}
      {selectedStatement && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            {/* Header */}
            <div className="p-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-amber-400">{selectedStatement.officialStudentId}</span>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="text-xs text-slate-400">{selectedStatement.studyLevel}</span>
                </div>
                <h3 className="text-xl font-bold text-white mt-0.5">{selectedStatement.studentName}</h3>
              </div>
              <button
                onClick={() => setSelectedStatement(null)}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                  <div className="text-xs text-slate-400">Total Billed</div>
                  <div className="text-lg font-bold text-white mt-1 font-mono">{selectedStatement.totalCharges.toLocaleString()} ETB</div>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                  <div className="text-xs text-slate-400">Total Paid (Verified)</div>
                  <div className="text-lg font-bold text-emerald-400 mt-1 font-mono">{selectedStatement.totalVerifiedPayments.toLocaleString()} ETB</div>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                  <div className="text-xs text-slate-400">Waivers / Discounts</div>
                  <div className="text-lg font-bold text-purple-400 mt-1 font-mono">{selectedStatement.totalAdjustments.toLocaleString()} ETB</div>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                  <div className="text-xs text-slate-400">Net Current Balance</div>
                  <div className={`text-lg font-bold mt-1 font-mono ${selectedStatement.netBalance > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {selectedStatement.netBalance.toLocaleString()} ETB
                  </div>
                </div>
              </div>

              {/* Invoiced Charges (Debits) */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-400" />
                    Itemized Charges & Invoices ({selectedStatement.charges.length})
                  </h4>
                  <button
                    onClick={() => {
                      setTargetStudentId(selectedStatement.studentId);
                      setChargeModalOpen(true);
                    }}
                    className="text-xs text-amber-400 hover:text-amber-300 font-medium"
                  >
                    + Add Charge
                  </button>
                </div>
                <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="px-4 py-2.5">Charge ID / Type</th>
                        <th className="px-4 py-2.5">Description</th>
                        <th className="px-4 py-2.5">Academic Term</th>
                        <th className="px-4 py-2.5 text-right">Amount</th>
                        <th className="px-4 py-2.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {selectedStatement.charges.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-slate-500">No charges recorded</td>
                        </tr>
                      ) : (
                        selectedStatement.charges.map((c) => (
                          <tr key={c.id} className="hover:bg-slate-900/40">
                            <td className="px-4 py-2.5 font-mono text-slate-300">
                              <div>{c.id}</div>
                              <div className="text-[10px] text-slate-500">{c.chargeType}</div>
                            </td>
                            <td className="px-4 py-2.5 text-white">{c.description}</td>
                            <td className="px-4 py-2.5 text-slate-400">{c.academicYear} {c.semester ? `(Sem ${c.semester})` : ''}</td>
                            <td className="px-4 py-2.5 text-right font-mono font-medium text-slate-100">{c.amount.toLocaleString()} ETB</td>
                            <td className="px-4 py-2.5 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                c.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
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

              {/* Verified Payments & Receipts (Credits) */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-emerald-400" />
                    Payments & Bank Receipts ({selectedStatement.payments.length})
                  </h4>
                  <button
                    onClick={() => {
                      setPayStudentId(selectedStatement.studentId);
                      setPayModalOpen(true);
                    }}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
                  >
                    + Record Payment
                  </button>
                </div>
                <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="px-4 py-2.5">Payment ID / Ref</th>
                        <th className="px-4 py-2.5">Bank & Method</th>
                        <th className="px-4 py-2.5">Date</th>
                        <th className="px-4 py-2.5 text-right">Amount</th>
                        <th className="px-4 py-2.5 text-center">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {selectedStatement.payments.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-slate-500">No payment records found</td>
                        </tr>
                      ) : (
                        selectedStatement.payments.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-900/40">
                            <td className="px-4 py-2.5 font-mono text-slate-300">
                              <div>{p.id}</div>
                              <div className="text-[10px] text-amber-400">{p.transactionReference || 'REF: NONE'}</div>
                            </td>
                            <td className="px-4 py-2.5 text-slate-300">{p.bankName || 'Direct Transfer'} ({p.paymentType})</td>
                            <td className="px-4 py-2.5 text-slate-400">{new Date(p.paymentDate || p.createdAt || '').toLocaleDateString()}</td>
                            <td className="px-4 py-2.5 text-right font-mono font-medium text-emerald-400">{p.amount.toLocaleString()} ETB</td>
                            <td className="px-4 py-2.5 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                p.status === 'VERIFIED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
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

              {/* Adjustments & Waivers */}
              {selectedStatement.adjustments.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2 mb-3">
                    <Tag className="w-4 h-4 text-purple-400" />
                    Authorized Adjustments & Waivers ({selectedStatement.adjustments.length})
                  </h4>
                  <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="px-4 py-2.5">Adjustment ID / Type</th>
                          <th className="px-4 py-2.5">Reason & Justification</th>
                          <th className="px-4 py-2.5">Approved By</th>
                          <th className="px-4 py-2.5 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50">
                        {selectedStatement.adjustments.map((a) => (
                          <tr key={a.id} className="hover:bg-slate-900/40">
                            <td className="px-4 py-2.5 font-mono text-slate-300">
                              <div>{a.id}</div>
                              <div className="text-[10px] text-purple-400">{a.type}</div>
                            </td>
                            <td className="px-4 py-2.5 text-white">{a.reason}</td>
                            <td className="px-4 py-2.5 text-slate-400">{a.approvedBy} ({new Date(a.approvedAt).toLocaleDateString()})</td>
                            <td className="px-4 py-2.5 text-right font-mono font-medium text-purple-400">-{a.amount.toLocaleString()} ETB</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedStatement(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-medium transition"
              >
                Close Statement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Issue Fee Invoice (Charge) */}
      {chargeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-1">Issue Fee Invoice / Charge</h3>
            <p className="text-xs text-slate-400 mb-4">Post a new debit charge obligation to a student account.</p>

            <form onSubmit={handleCreateCharge} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Student</label>
                <select
                  value={targetStudentId}
                  onChange={(e) => setTargetStudentId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  required
                >
                  <option value="">-- Select Student --</option>
                  {statements.map((s) => (
                    <option key={s.studentId} value={s.studentId}>
                      {s.studentName} ({s.officialStudentId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Charge Type</label>
                  <select
                    value={chargeType}
                    onChange={(e) => setChargeType(e.target.value as ChargeType)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="TUITION_TERM">Tuition (Semester)</option>
                    <option value="TUITION_MONTHLY">Tuition (Monthly)</option>
                    <option value="REGISTRATION_FEE">Registration Fee</option>
                    <option value="LAB_FEE">Lab / Practical Fee</option>
                    <option value="RE_EXAM_FEE">Re-Exam / Retake Fee</option>
                    <option value="GRADUATION_FEE">Graduation Fee</option>
                    <option value="ID_REPLACEMENT">ID Replacement</option>
                    <option value="OTHER">Other Institutional Charge</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Amount (ETB)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="e.g. 2500"
                    value={chargeAmount}
                    onChange={(e) => setChargeAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500 font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Charge Description</label>
                <input
                  type="text"
                  placeholder="e.g. Term 1 Accounting Tuition Installment"
                  value={chargeDesc}
                  onChange={(e) => setChargeDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Academic Year</label>
                  <input
                    type="text"
                    value={chargeYear}
                    onChange={(e) => setChargeYear(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Semester / Term</label>
                  <input
                    type="text"
                    value={chargeSemester}
                    onChange={(e) => setChargeSemester(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setChargeModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={chargeSubmitting}
                  className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-medium text-sm rounded-xl transition"
                >
                  {chargeSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Post Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Record Payment */}
      {payModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-1">Record Verified Payment</h3>
            <p className="text-xs text-slate-400 mb-4">Record a bank deposit, Telebirr transfer, or cash payment.</p>

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Student</label>
                <select
                  value={payStudentId}
                  onChange={(e) => setPayStudentId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                  required
                >
                  <option value="">-- Select Student --</option>
                  {statements.map((s) => (
                    <option key={s.studentId} value={s.studentId}>
                      {s.studentName} ({s.officialStudentId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Amount (ETB)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="e.g. 2000"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Transaction Ref #</label>
                  <input
                    type="text"
                    placeholder="e.g. FT260812999"
                    value={payRef}
                    onChange={(e) => setPayRef(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Bank / Provider</label>
                  <input
                    type="text"
                    value={payBank}
                    onChange={(e) => setPayBank(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Date</label>
                  <input
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setPayModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paySubmitting}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm rounded-xl transition"
                >
                  {paySubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Record & Clear Balance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Financial Adjustment / Waiver */}
      {adjModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-1">Grant Waiver or Financial Adjustment</h3>
            <p className="text-xs text-slate-400 mb-4">Apply institutional scholarship waivers, discounts, or corrections.</p>

            <form onSubmit={handleCreateAdjustment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Student</label>
                <select
                  value={adjStudentId}
                  onChange={(e) => setAdjStudentId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-purple-500"
                  required
                >
                  <option value="">-- Select Student --</option>
                  {statements.map((s) => (
                    <option key={s.studentId} value={s.studentId}>
                      {s.studentName} ({s.officialStudentId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Adjustment Type</label>
                  <select
                    value={adjType}
                    onChange={(e) => setAdjType(e.target.value as AdjustmentType)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-purple-500"
                  >
                    <option value="SCHOLARSHIP_WAIVER">Scholarship Waiver</option>
                    <option value="DISCOUNT">Institutional Discount</option>
                    <option value="CORRECTION">Ledger Correction</option>
                    <option value="REFUND">Refund Reversal</option>
                    <option value="PENALTY">Late Penalty Charge</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Amount (ETB)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="e.g. 500"
                    value={adjAmount}
                    onChange={(e) => setAdjAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-purple-500 font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Mandatory Reason / Approval Basis</label>
                <textarea
                  rows={2}
                  placeholder="e.g. 25% Academic Excellence Scholarship approved by Dean"
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Supporting Document Reference (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. SCH-2026-LETTER-88"
                  value={adjDocRef}
                  onChange={(e) => setAdjDocRef(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setAdjModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjSubmitting}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-medium text-sm rounded-xl transition"
                >
                  {adjSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Authorize Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
