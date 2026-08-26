import React, { useState, useEffect } from 'react';
import { ReferralCampaign, Program } from '../types';
import { Tag, Plus, CheckCircle, Percent, AlertCircle, X, Check, Building2, BookOpen, Loader2, Trash2 } from 'lucide-react';
import { safeFetchJson } from '../lib/api';

// List of Active Departments for Filtering
const ACTIVE_DEPARTMENTS = [
  'Computer Science',
  'Accounting & Finance',
  'Business Management',
  'Pharmacy',
  'Nursing',
  'Automotive Technology',
  'Information Technology'
];

export const ReferralManager: React.FC = () => {
  const [campaigns, setCampaigns] = useState<ReferralCampaign[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Validation Workbench State
  const [testCode, setTestCode] = useState('OLB25');
  const [testCampus, setTestCampus] = useState('dire_dawa');
  const [testProgram, setTestProgram] = useState('acc_degree');
  const [validationResult, setValidationResult] = useState<any | null>(null);
  const [validating, setValidating] = useState(false);

  // New Code Modal State aligned with AI Studio Specification
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    campaignName: '',
    code: '',
    campus: 'ALL_CAMPUSES',
    discountMode: 'FIXED_AMOUNT' as 'PERCENTAGE' | 'FIXED_AMOUNT',
    discountValue: 300,
    appliedFeeType: 'BOTH_REGISTRATION_AND_MONTHLY' as 'REGISTRATION_FEE_ONLY' | 'MONTHLY_TUITION_ONLY' | 'BOTH_REGISTRATION_AND_MONTHLY',
    fixedApplicationRule: 'TOTAL' as 'TOTAL' | 'PER_FEE_ITEM', // Determines if 300 ETB is applied once to total or split/duplicated across fees
    targetPrograms: [] as ('DEGREE' | 'TVET' | 'SHORT_TERM')[],
    eligibleDepartments: [] as string[],
    selectedProgramIds: [] as string[],
    usageLimit: 100,
    expiryDate: '2026-12-31'
  });

  const resetForm = () => {
    setForm({
      campaignName: '',
      code: '',
      campus: 'ALL_CAMPUSES',
      discountMode: 'FIXED_AMOUNT',
      discountValue: 300,
      appliedFeeType: 'BOTH_REGISTRATION_AND_MONTHLY',
      fixedApplicationRule: 'TOTAL',
      targetPrograms: [],
      eligibleDepartments: [],
      selectedProgramIds: [],
      usageLimit: 100,
      expiryDate: '2026-12-31'
    });
    setFormError(null);
  };

  const openModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const data = await safeFetchJson('/api/admin/referrals').catch(() => []);
      setCampaigns(Array.isArray(data) ? data : []);
      const progData = await safeFetchJson('/api/admin/programs').catch(() => []);
      setPrograms(Array.isArray(progData) ? progData : []);
    } catch (err: any) {
      console.error('Failed to load referral campaigns or programs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleValidateCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!testCode.trim()) return;

    setValidating(true);
    try {
      const data = await safeFetchJson('/api/referrals/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: testCode,
          campusId: testCampus,
          programId: testProgram
        })
      });
      setValidationResult(data);
    } catch (err) {
      console.error('Failed to validate referral code:', err);
    } finally {
      setValidating(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
    handleValidateCode();
  }, []);

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.campaignName.trim()) {
      setFormError('Campaign name is required.');
      return;
    }

    if (!form.code.trim()) {
      setFormError('Promo code is required.');
      return;
    }

    setSubmitting(true);

    // Map UI form to AI Studio System Instruction Specification
    const formattedPayload = {
      campaign_details: {
        campaign_name: form.campaignName,
        promo_code: form.code.toUpperCase().trim(),
        campus: form.campus
      },
      discount_structure: {
        discount_mode: form.discountMode,
        discount_value: Number(form.discountValue),
        currency: 'ETB',
        applied_fee_type: form.appliedFeeType,
        fixed_application_rule: form.discountMode === 'FIXED_AMOUNT' ? form.fixedApplicationRule : undefined
      },
      eligibility_and_scope: {
        target_programs: form.targetPrograms,
        eligible_departments: form.eligibleDepartments.length > 0 ? form.eligibleDepartments : ['ALL_ACTIVE_DEPARTMENTS'],
        program_ids: form.selectedProgramIds
      },
      rules_and_limits: {
        usage_limit: Number(form.usageLimit),
        expiry_date: form.expiryDate,
        is_active: true
      },
      adminName: 'Super Admin'
    };

    try {
      await safeFetchJson('/api/admin/referrals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formattedPayload)
      });

      setIsModalOpen(false);
      resetForm();
      fetchCampaigns();
    } catch (err: any) {
      console.error('Failed to create referral campaign:', err);
      setFormError(err.message || 'Failed to create campaign. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (c: ReferralCampaign) => {
    setActionError(null);
    const newStatus = c.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await safeFetchJson(`/api/admin/referrals/${c.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, adminName: 'Super Admin' })
      });
      fetchCampaigns();
    } catch (err: any) {
      console.error('Failed to toggle campaign status:', err);
      setActionError(err.message || 'Failed to update status');
    }
  };

  const handleDeleteCampaign = async (c: ReferralCampaign) => {
    if (!window.confirm(`Are you sure you want to delete referral campaign "${c.code}"?`)) return;
    setActionError(null);
    try {
      await safeFetchJson(`/api/admin/referrals/${c.id}`, {
        method: 'DELETE'
      });
      fetchCampaigns();
    } catch (err: any) {
      console.error('Failed to delete campaign:', err);
      setActionError(err.message || 'Failed to delete campaign');
    }
  };

  // Level Selection Handlers
  const handleToggleTargetProgram = (programType: 'DEGREE' | 'TVET' | 'SHORT_TERM') => {
    setForm(prev => {
      const exists = prev.targetPrograms.includes(programType);
      const updatedPrograms = exists
        ? prev.targetPrograms.filter(p => p !== programType)
        : [...prev.targetPrograms, programType];

      // Auto-select corresponding program IDs based on level
      const matchingIds = programs
        ? programs
            .filter(p => {
              if (programType === 'DEGREE') return p.studyLevel === 'DEGREE';
              if (programType === 'TVET') return p.studyLevel === 'DIPLOMA';
              if (programType === 'SHORT_TERM') return p.studyLevel === 'SHORT_TRAINING';
              return false;
            })
            .map(p => p.id)
        : [];

      const updatedIds = exists
        ? prev.selectedProgramIds.filter(id => !matchingIds.includes(id))
        : Array.from(new Set([...prev.selectedProgramIds, ...matchingIds]));

      return {
        ...prev,
        targetPrograms: updatedPrograms,
        selectedProgramIds: updatedIds
      };
    });
  };

  const handleToggleDepartment = (dept: string) => {
    setForm(prev => {
      const exists = prev.eligibleDepartments.includes(dept);
      return {
        ...prev,
        eligibleDepartments: exists
          ? prev.eligibleDepartments.filter(d => d !== dept)
          : [...prev.eligibleDepartments, dept]
      };
    });
  };

  const handleSelectAllDepartments = () => {
    setForm(prev => ({ ...prev, eligibleDepartments: [...ACTIVE_DEPARTMENTS] }));
  };

  const handleClearDepartments = () => {
    setForm(prev => ({ ...prev, eligibleDepartments: [] }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center space-x-2">
            <Tag className="w-5 h-5 text-orange-500" />
            <span>Referral Code & Discount Campaign Engine</span>
          </h2>
          <p className="text-xs text-slate-400">
            Create promo codes with flexible Birr (ETB) or percentage discounts, department constraints, and fee application rules.
          </p>
        </div>

        <button
          onClick={openModal}
          className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center space-x-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Promo Campaign</span>
        </button>
      </div>

      {actionError && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError(null)} className="text-rose-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Live Validation & Calculation Workbench */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-white text-sm flex items-center space-x-2">
              <Percent className="w-4 h-4 text-purple-400" />
              <span>Student Referral Validation & Fee Calculation Engine</span>
            </h3>
            <p className="text-xs text-slate-400">
              Check promo code existence, calculate ETB/Percentage discounts on tuition or registration fees, and verify flags.
            </p>
          </div>
          {validationResult && (
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center space-x-1.5 ${
                validationResult.valid
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
              }`}
            >
              {validationResult.valid ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              <span>{validationResult.valid ? 'VALID CODE' : 'INVALID / NOT FOUND'}</span>
            </span>
          )}
        </div>

        <form onSubmit={handleValidateCode} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Referral Code to Validate</label>
            <input
              type="text"
              value={testCode}
              onChange={(e) => setTestCode(e.target.value.toUpperCase())}
              placeholder="e.g. OLB25"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-orange-400 font-mono font-bold uppercase"
              required
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Target Campus</label>
            <select
              value={testCampus}
              onChange={(e) => setTestCampus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            >
              <option value="dire_dawa">Dire Dawa Campus</option>
              <option value="nekemte">Nekemte Campus</option>
              <option value="addis_ababa">Addis Ababa Campus</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Academic Program</label>
            <select
              value={testProgram}
              onChange={(e) => setTestProgram(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
            >
              <option value="acc_degree">Accounting & Finance (Degree)</option>
              <option value="cs_degree">Computer Science (Degree)</option>
              <option value="mgmt_degree">Business Management (Degree)</option>
              <option value="pharma_degree">Pharmacy (Degree)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={validating}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center space-x-1"
            >
              <span>{validating ? 'Calculating...' : 'Validate & Calculate Discount'}</span>
            </button>
          </div>
        </form>

        {validationResult && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs space-y-3">
            <p className={`font-semibold ${validationResult.valid ? 'text-emerald-400' : 'text-rose-400'}`}>
              {validationResult.message}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800 text-slate-300">
              <div>
                <span className="text-slate-500 text-[11px] block mb-0.5">Registration Fee:</span>
                <span className="font-bold text-white">{validationResult.originalRegistrationFee || 0} ETB</span>
              </div>

              <div>
                <span className="text-slate-500 text-[11px] block mb-0.5">Original Tuition:</span>
                <span className="font-bold text-white">{validationResult.originalTuitionFee || 0} ETB</span>
              </div>

              <div>
                <span className="text-slate-500 text-[11px] block mb-0.5">Discount Applied:</span>
                <span className="font-bold text-purple-400">
                  -{validationResult.discountAmount || 0} ETB
                  {validationResult.discountPercentageApplied ? ` (${validationResult.discountPercentageApplied}%)` : ''}
                </span>
              </div>

              <div>
                <span className="text-slate-500 text-[11px] block mb-0.5">Final Amount Due:</span>
                <span className="font-bold text-orange-400 text-sm">{validationResult.finalTotal || 0} ETB</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {campaigns.map((c) => (
          <div
            key={c.id}
            className={`bg-slate-900 border rounded-2xl p-5 shadow-md space-y-4 ${
              c.status === 'ACTIVE' ? 'border-purple-500/30' : 'border-slate-800 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-mono font-black text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20">
                  {c.code}
                </span>
                <h3 className="font-bold text-white text-sm mt-2">{c.campaignName}</h3>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleToggleStatus(c)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                    c.status === 'ACTIVE'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {c.status}
                </button>
                <button
                  onClick={() => handleDeleteCampaign(c)}
                  title="Delete Campaign"
                  className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Discount Value:</span>
                <span className="font-bold text-orange-400">
                  {c.discountType === 'PERCENTAGE' ? `${c.discountValue}%` : `${c.discountValue} ETB`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Applies To:</span>
                <span className="font-semibold text-white uppercase">{c.appliesTo?.replace(/_/g, ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span>Usage Progress:</span>
                <span className="font-mono font-bold text-slate-200">
                  {c.usedCount || 0} / {c.usageLimit} uses
                </span>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex justify-between pt-1 border-t border-slate-800">
              <span>Expires: {c.expiryDate}</span>
              <span className="text-purple-400 font-semibold">
                {c.usageLimit - (c.usedCount || 0)} spots left
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* New Campaign Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateCampaign}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-xl w-full space-y-5 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Tag className="w-4 h-4 text-orange-500" />
                <span>Create Referral Campaign</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {formError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* 1. General Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Campaign Name *</label>
                  <input
                    type="text"
                    value={form.campaignName}
                    onChange={(e) => setForm({ ...form, campaignName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:border-orange-500 focus:outline-none"
                    placeholder="e.g. 300 ETB Referral Promo"
                    required
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Promo Code *</label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-orange-400 font-mono font-bold uppercase focus:border-orange-500 focus:outline-none"
                    placeholder="e.g. REF300B"
                    required
                  />
                </div>
              </div>

              {/* Campus Selector */}
              <div>
                <label className="text-slate-400 block mb-1 flex items-center space-x-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Target Campus</span>
                </label>
                <select
                  value={form.campus}
                  onChange={(e) => setForm({ ...form, campus: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                >
                  <option value="ALL_CAMPUSES">All Campuses</option>
                  <option value="dire_dawa">Dire Dawa Campus</option>
                  <option value="nekemte">Nekemte Campus</option>
                  <option value="addis_ababa">Addis Ababa campus</option>
                </select>
              </div>

              {/* 2. Discount Configuration */}
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-3">
                <span className="text-slate-300 font-bold block text-[11px] uppercase tracking-wider text-orange-400">
                  Discount Configuration
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Discount Mode</label>
                    <select
                      value={form.discountMode}
                      onChange={(e) => setForm({ ...form, discountMode: e.target.value as any })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-semibold"
                    >
                      <option value="FIXED_AMOUNT">Fixed Amount (ETB / Birr)</option>
                      <option value="PERCENTAGE">Percentage (%)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">
                      {form.discountMode === 'FIXED_AMOUNT' ? 'Discount Value (Birr)' : 'Discount Value (%)'}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={form.discountValue}
                        onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-bold"
                        required
                      />
                      <span className="absolute right-3 top-2.5 text-slate-500 font-bold">
                        {form.discountMode === 'FIXED_AMOUNT' ? 'ETB' : '%'}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Applied Fee Type</label>
                  <select
                    value={form.appliedFeeType}
                    onChange={(e) => setForm({ ...form, appliedFeeType: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white"
                  >
                    <option value="BOTH_REGISTRATION_AND_MONTHLY">Both Registration & Monthly Tuition</option>
                    <option value="REGISTRATION_FEE_ONLY">Registration Fee Only</option>
                    <option value="MONTHLY_TUITION_ONLY">Monthly Tuition Fee Only</option>
                  </select>
                </div>

                {/* Clarification Rule for Fixed Birr Discount on BOTH fees */}
                {form.discountMode === 'FIXED_AMOUNT' && form.appliedFeeType === 'BOTH_REGISTRATION_AND_MONTHLY' && (
                  <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-[11px] text-purple-300 space-y-1.5">
                    <span className="font-bold block">Fixed Birr Application Logic:</span>
                    <div className="flex space-x-3">
                      <label className="flex items-center space-x-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="fixedRule"
                          checked={form.fixedApplicationRule === 'TOTAL'}
                          onChange={() => setForm({ ...form, fixedApplicationRule: 'TOTAL' })}
                          className="text-orange-500 focus:ring-0"
                        />
                        <span>Apply {form.discountValue} ETB Total once</span>
                      </label>

                      <label className="flex items-center space-x-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="fixedRule"
                          checked={form.fixedApplicationRule === 'PER_FEE_ITEM'}
                          onChange={() => setForm({ ...form, fixedApplicationRule: 'PER_FEE_ITEM' })}
                          className="text-orange-500 focus:ring-0"
                        />
                        <span>Apply {form.discountValue} ETB per fee item</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Program & Department Filters */}
              <div className="space-y-2">
                <label className="text-slate-300 font-bold block flex items-center space-x-1">
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>Target Programs (Select Category)</span>
                </label>
                <div className="flex space-x-2">
                  {[
                    { id: 'DEGREE', label: 'Degree' },
                    { id: 'TVET', label: 'TVET (Diploma)' },
                    { id: 'SHORT_TERM', label: 'Short Term Courses' }
                  ].map((p) => {
                    const isSelected = form.targetPrograms.includes(p.id as any);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleToggleTargetProgram(p.id as any)}
                        className={`flex-1 py-2 px-3 rounded-xl border font-bold text-[11px] flex items-center justify-center space-x-1 transition-all ${
                          isSelected
                            ? 'bg-orange-500/20 border-orange-500 text-orange-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                        <span>{p.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Eligible Active Departments Multi-Select */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-slate-400 font-semibold text-xs">Eligible Active Departments</label>
                  <div className="space-x-1 text-[10px]">
                    <button type="button" onClick={handleSelectAllDepartments} className="text-amber-400 hover:underline">
                      Select All
                    </button>
                    <span className="text-slate-600">|</span>
                    <button type="button" onClick={handleClearDepartments} className="text-slate-400 hover:underline">
                      Clear
                    </button>
                  </div>
                </div>

                <div className="max-h-36 overflow-y-auto bg-slate-950 border border-slate-700 rounded-xl p-2 space-y-1">
                  {ACTIVE_DEPARTMENTS.map((dept) => {
                    const isChecked = form.eligibleDepartments.includes(dept);
                    return (
                      <label
                        key={dept}
                        className="flex items-center space-x-2 text-slate-200 hover:bg-slate-900 p-1.5 rounded cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleDepartment(dept)}
                          className="rounded border-slate-700 text-orange-500 focus:ring-0"
                        />
                        <span className="text-xs">{dept}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 4. Limits & Expiry */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 text-xs">Max Usage Limit</label>
                  <input
                    type="number"
                    value={form.usageLimit}
                    onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white text-xs"
                    placeholder="e.g. 100 (-1 for unlimited)"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 text-xs">Expiry Date</label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white text-xs"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={submitting}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 text-white rounded-xl text-xs font-bold shadow-md flex items-center space-x-1.5 cursor-pointer"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{submitting ? 'Creating...' : 'Create Campaign'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};