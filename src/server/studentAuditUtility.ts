import { db } from './db';
import { AuditLog, StudentRegistration } from '../types';

export interface StudentProfileIssue {
  studentId: string;
  applicationNumber: string;
  fullName: string;
  phone: string;
  campusId: string;
  programId: string;
  missingFields: string[];
}

export interface AuditRunResult {
  runAt: string;
  totalStudentsChecked: number;
  flaggedCount: number;
  flaggedStudents: StudentProfileIssue[];
  logsCreated: number;
}

/**
 * Checks a single student profile for missing mandatory fields or missing photo.
 */
export function checkStudentProfileIntegrity(student: StudentRegistration): string[] {
  const missing: string[] = [];

  // Check photo
  const hasPhoto = Boolean(
    (student.studentPhotoUrl && student.studentPhotoUrl.trim().length > 0) ||
    (student.documents && student.documents.photoUrl && student.documents.photoUrl.trim().length > 0)
  );
  if (!hasPhoto) {
    missing.push('Missing Profile Photo');
  }

  // Check essential personal information
  if (!student.fullName || student.fullName.trim() === '') {
    missing.push('Missing Full Name');
  }

  if (!student.phone || student.phone.trim() === '') {
    missing.push('Missing Phone Number');
  }

  if (!student.residence || student.residence.trim() === '') {
    missing.push('Missing Town/Residence');
  }

  if (!student.gender || student.gender.trim() === '') {
    missing.push('Missing Gender');
  }

  if (!student.birthDate || student.birthDate.trim() === '') {
    missing.push('Missing Birth Date');
  }

  if (!student.nationalIdNumber || student.nationalIdNumber.trim() === '') {
    missing.push('Missing National/Kebele ID Number');
  }

  // Check grade 12 result for Degree & Diploma programs
  if (
    (student.studyLevel === 'DEGREE' || student.studyLevel === 'DIPLOMA') &&
    (student.grade12Result === undefined || student.grade12Result === null || String(student.grade12Result).trim() === '')
  ) {
    missing.push('Missing Grade 12 / Entrance Exam Result');
  }

  // Check emergency contact
  if (
    !student.emergencyContact ||
    !student.emergencyContact.name ||
    !student.emergencyContact.phone
  ) {
    missing.push('Missing Emergency Contact Information');
  }

  return missing;
}

/**
 * Executes a full audit across all student profiles in the system.
 * Creates audit logs for flagged profiles for registrar follow-up.
 */
export function runDailyStudentProfileAudit(options?: { force?: boolean; adminName?: string }): AuditRunResult {
  const database = db.get();
  const students = database.students || [];
  const todayStr = new Date().toISOString().split('T')[0];
  const force = options?.force ?? false;
  const adminName = options?.adminName || 'Automated Registrar Bot';

  const flaggedStudents: StudentProfileIssue[] = [];
  let logsCreated = 0;

  db.save((data) => {
    if (!data.auditLogs) data.auditLogs = [];

    students.forEach((student) => {
      const missingFields = checkStudentProfileIntegrity(student);
      if (missingFields.length > 0) {
        flaggedStudents.push({
          studentId: student.id,
          applicationNumber: student.applicationNumber,
          fullName: student.fullName,
          phone: student.phone || 'N/A',
          campusId: student.campusId,
          programId: student.programId,
          missingFields
        });

        // Check if we already logged this student today (to avoid log spam unless force=true)
        const alreadyLoggedToday = data.auditLogs.some(
          (log) =>
            log.action === 'STUDENT_INCOMPLETE_PROFILE' &&
            log.target === student.applicationNumber &&
            log.timestamp &&
            log.timestamp.startsWith(todayStr)
        );

        if (!alreadyLoggedToday || force) {
          const issueText = missingFields.join(', ');
          const logEntry: AuditLog = {
            id: `log_audit_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            adminId: 'system_registrar_bot',
            adminName,
            action: 'STUDENT_INCOMPLETE_PROFILE',
            target: student.applicationNumber,
            details: `Incomplete profile for ${student.fullName} (${student.applicationNumber}). Missing: [${issueText}]. Requires Registrar follow-up.`,
            timestamp: new Date().toISOString()
          };

          data.auditLogs.unshift(logEntry);
          logsCreated++;
        }
      }
    });

    // Create an overall summary audit log
    const summaryLog: AuditLog = {
      id: `log_audit_summary_${Date.now()}`,
      adminId: 'system_registrar_bot',
      adminName,
      action: 'STUDENT_INTEGRITY_AUDIT_COMPLETED',
      target: 'Registrar Audit Engine',
      details: `Daily Profile Integrity Audit executed. Checked ${students.length} profile(s); identified ${flaggedStudents.length} student(s) with missing photos or incomplete mandatory fields for registrar follow-up.`,
      timestamp: new Date().toISOString()
    };
    data.auditLogs.unshift(summaryLog);
    logsCreated++;
  });

  return {
    runAt: new Date().toISOString(),
    totalStudentsChecked: students.length,
    flaggedCount: flaggedStudents.length,
    flaggedStudents,
    logsCreated
  };
}

/**
 * Initializes the automated daily scheduler interval (runs every 24 hrs + on startup)
 */
export function initializeDailyAuditScheduler(): void {
  console.log('🤖 Automated Registrar Daily Profile Audit Scheduler Initialized');
  
  // Run 10 seconds after server startup
  setTimeout(() => {
    try {
      console.log('🔍 Executing scheduled daily student profile integrity check...');
      const result = runDailyStudentProfileAudit({ force: false });
      console.log(`✅ Daily Student Profile Audit complete. Checked ${result.totalStudentsChecked} students, flagged ${result.flaggedCount}.`);
    } catch (err) {
      console.error('❌ Failed executing scheduled daily student profile audit:', err);
    }
  }, 10000);

  // Repeat every 24 hours (86,400,000 ms)
  setInterval(() => {
    try {
      console.log('🔍 Executing 24-hour periodic student profile integrity check...');
      const result = runDailyStudentProfileAudit({ force: false });
      console.log(`✅ Periodic Student Profile Audit complete. Checked ${result.totalStudentsChecked} students, flagged ${result.flaggedCount}.`);
    } catch (err) {
      console.error('❌ Failed executing periodic student profile audit:', err);
    }
  }, 24 * 60 * 60 * 1000);
}
