import { DatabaseSchema } from './db';
import { 
  StudentCharge, 
  PaymentRecord, 
  FinancialAdjustment, 
  PaymentAllocation, 
  StudentFinancialStatement, 
  FinancialStanding 
} from '../types';

/**
 * Derives a canonical StudentFinancialStatement on-the-fly for any given student ID.
 * Formula:
 * TOTAL VALID CHARGES - TOTAL VERIFIED PAYMENTS - APPROVED WAIVERS/DISCOUNTS + PENALTIES = NET BALANCE
 */
export function calculateStudentFinancialStatement(
  studentId: string, 
  database: DatabaseSchema
): StudentFinancialStatement {
  const student = (database.students || []).find(
    (s) => s.id === studentId || s.studentId === studentId || s.applicationNumber === studentId
  );

  if (!student) {
    throw new Error(`Student not found for ID or Application Number "${studentId}"`);
  }

  // 1. Gather all charges belonging to this student (excluding cancelled charges)
  const allCharges = (database.studentCharges || []).filter(
    (c) => c.studentId === student.id && c.status !== 'CANCELLED'
  );

  // 2. If student has no charges registered yet, synthesize default initial charges if feeBreakdown exists
  const effectiveCharges: StudentCharge[] = [...allCharges];
  if (effectiveCharges.length === 0 && student.feeBreakdown) {
    const regFee = student.feeBreakdown.originalRegistrationFee || 0;
    const tuitionFee = student.feeBreakdown.originalTuitionFee || student.feeBreakdown.originalMonthlyTuition || 0;

    if (regFee > 0) {
      effectiveCharges.push({
        id: `CHG-SYNTH-REG-${student.id}`,
        studentId: student.id,
        campusId: student.campusId,
        academicYear: '2025/2026',
        chargeType: 'REGISTRATION_FEE',
        description: 'Initial Admission Registration Fee',
        amount: regFee,
        createdAt: student.createdAt || new Date().toISOString(),
        createdBy: 'SYSTEM_SYNTHESIZED',
        status: student.paymentStatus === 'VERIFIED' ? 'PAID' : 'PENDING'
      });
    }

    if (tuitionFee > 0) {
      effectiveCharges.push({
        id: `CHG-SYNTH-TUI-${student.id}`,
        studentId: student.id,
        campusId: student.campusId,
        academicYear: '2025/2026',
        semester: '1',
        chargeType: 'TUITION_TERM',
        description: 'Semester 1 Program Tuition Fee',
        amount: tuitionFee,
        createdAt: student.createdAt || new Date().toISOString(),
        createdBy: 'SYSTEM_SYNTHESIZED',
        status: student.paymentStatus === 'VERIFIED' ? 'PAID' : 'PENDING'
      });
    }
  }

  // 3. Gather all Payments belonging to this student
  const studentPayments = (database.payments || []).filter(
    (p) => p.studentId === student.id || p.applicationNumber === student.applicationNumber
  );

  // 4. Gather all Financial Adjustments
  const studentAdjustments = (database.financialAdjustments || []).filter(
    (a) => a.studentId === student.id
  );

  // 5. Gather all Payment Allocations
  const studentAllocations = (database.paymentAllocations || []).filter(
    (pa) => studentPayments.some((p) => p.id === pa.paymentId) || effectiveCharges.some((c) => c.id === pa.chargeId)
  );

  // 6. Compute Totals
  const totalCharges = effectiveCharges.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);

  // Only VERIFIED payments reduce student balance
  const totalVerifiedPayments = studentPayments
    .filter((p) => p.status === 'VERIFIED')
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const totalPendingPayments = studentPayments
    .filter((p) => p.status === 'PENDING')
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  // Adjustments: Waivers, Discounts, Scholarships reduce balance. Penalties increase balance. Refunds increase balance.
  let totalAdjustments = 0;
  studentAdjustments.forEach((adj) => {
    const val = Number(adj.amount) || 0;
    if (adj.type === 'SCHOLARSHIP_WAIVER' || adj.type === 'DISCOUNT' || adj.type === 'CORRECTION') {
      totalAdjustments += val; // reduces balance
    } else if (adj.type === 'PENALTY' || adj.type === 'REFUND') {
      totalAdjustments -= val; // increases remaining balance
    }
  });

  // Net Balance: Charges minus verified payments and waivers (negative value indicates credit surplus)
  const netBalance = totalCharges - totalVerifiedPayments - totalAdjustments;

  // Calculate Standing
  let financialStanding: FinancialStanding = 'CLEARED';
  if (netBalance > 0) {
    financialStanding = 'OUTSTANDING_BALANCE';
  } else if (netBalance < 0) {
    financialStanding = 'CREDIT_SURPLUS';
  } else {
    financialStanding = 'CLEARED';
  }

  return {
    studentId: student.id,
    studentName: student.fullName,
    officialStudentId: student.studentId || student.applicationNumber,
    campusId: student.campusId,
    programId: student.programId,
    studyLevel: student.studyLevel || 'DEGREE',
    totalCharges,
    totalVerifiedPayments,
    totalPendingPayments,
    totalAdjustments,
    netBalance,
    financialStanding,
    charges: effectiveCharges,
    payments: studentPayments,
    adjustments: studentAdjustments,
    allocations: studentAllocations,
    statementGeneratedAt: new Date().toISOString()
  };
}
