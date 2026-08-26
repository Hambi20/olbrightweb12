import { DatabaseSchema } from './db';
import { 
  LMSCourseResource, 
  LMSCourseAnnouncement, 
  LMSAssignment, 
  LMSAssignmentSubmission, 
  DigitalLibraryResource,
  AcademicClassSection,
  Course,
  TVETModule,
  Instructor,
  StudentRegistration,
  InstitutionalNotification
} from '../types';

export interface StudentLMSCourseWorkspace {
  section: AcademicClassSection;
  course?: Course | TVETModule;
  instructor?: Instructor;
  resources: LMSCourseResource[];
  announcements: LMSCourseAnnouncement[];
  assignments: Array<LMSAssignment & { mySubmission?: LMSAssignmentSubmission }>;
}

export interface InstructorLMSWorkspace {
  section: AcademicClassSection;
  course?: Course | TVETModule;
  resourcesCount: number;
  announcementsCount: number;
  assignmentsCount: number;
  pendingSubmissionsCount: number;
  totalSubmissionsCount: number;
}

/**
 * Returns all course workspaces for a specific student based on canonical section enrollment.
 */
export function getStudentLMSWorkspaces(
  studentQuery: string,
  database: DatabaseSchema
): { student: StudentRegistration; workspaces: StudentLMSCourseWorkspace[] } {
  const student = (database.students || []).find(
    (s) => s.id === studentQuery || s.studentId === studentQuery || s.applicationNumber === studentQuery
  );

  if (!student) {
    throw new Error(`Student with identifier "${studentQuery}" was not found.`);
  }

  const studentIdentifiers = [student.id, student.studentId, student.applicationNumber].filter(Boolean);

  // Find class sections where student is enrolled
  let enrolledSections = (database.classSections || []).filter((sec) =>
    (sec.enrolledStudentIds || []).some((id) => studentIdentifiers.includes(id))
  );

  // Fallback: If student has not been assigned a section yet, match default sections by student's campus & enrolled program
  if (enrolledSections.length === 0 && student.campusId && student.programId) {
    const campusSections = (database.classSections || []).filter(
      (sec) => sec.campusId === student.campusId && sec.status === 'ACTIVE'
    );
    if (campusSections.length > 0) {
      enrolledSections = campusSections;
    }
  }

  const workspaces: StudentLMSCourseWorkspace[] = enrolledSections.map((sec) => {
    const course = (database.courses || []).find((c) => c.id === sec.courseId) ||
      (database.tvetModules || []).find((m) => m.id === sec.courseId);
    
    const instructor = (database.instructors || []).find((i) => i.id === sec.instructorId);

    // Resources matching section or course-wide in same campus/year
    const resources = (database.lmsResources || []).filter((r) => 
      r.isPublished && (
        (r.sectionId && r.sectionId === sec.id) ||
        (!r.sectionId && r.courseId === sec.courseId && r.campusId === sec.campusId)
      )
    );

    // Announcements matching section or course-wide
    const announcements = (database.lmsAnnouncements || []).filter((a) =>
      (a.sectionId && a.sectionId === sec.id) ||
      (!a.sectionId && a.courseId === sec.courseId && a.campusId === sec.campusId)
    ).sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Assignments for this section
    const assignments = (database.lmsAssignments || []).filter((asn) =>
      asn.sectionId === sec.id && asn.status !== 'DRAFT'
    );

    const assignmentsWithSubmissions = assignments.map((asn) => {
      const mySub = (database.lmsSubmissions || []).find((sub) =>
        sub.assignmentId === asn.id &&
        (sub.studentId === student.id || (student.studentId && sub.studentId === student.studentId) || (student.applicationNumber && sub.studentAppNumber === student.applicationNumber))
      );
      return {
        ...asn,
        mySubmission: mySub
      };
    });

    return {
      section: sec,
      course,
      instructor,
      resources,
      announcements,
      assignments: assignmentsWithSubmissions
    };
  });

  return { student, workspaces };
}

/**
 * Returns instructor section workspaces with aggregated material & submission metrics.
 */
export function getInstructorLMSWorkspaces(
  instructorId: string | undefined,
  campusId: string | undefined,
  role: string,
  database: DatabaseSchema
): InstructorLMSWorkspace[] {
  let sections = database.classSections || [];

  if (role === 'INSTRUCTOR' && instructorId) {
    sections = sections.filter((s) => s.instructorId === instructorId);
  } else if (campusId && role === 'CAMPUS_ADMIN') {
    sections = sections.filter((s) => s.campusId === campusId);
  }

  return sections.map((sec) => {
    const course = (database.courses || []).find((c) => c.id === sec.courseId) ||
      (database.tvetModules || []).find((m) => m.id === sec.courseId);

    const resources = (database.lmsResources || []).filter((r) => r.sectionId === sec.id || (!r.sectionId && r.courseId === sec.courseId));
    const announcements = (database.lmsAnnouncements || []).filter((a) => a.sectionId === sec.id || (!a.sectionId && a.courseId === sec.courseId));
    const assignments = (database.lmsAssignments || []).filter((a) => a.sectionId === sec.id);
    
    const assignmentIds = assignments.map((a) => a.id);
    const submissions = (database.lmsSubmissions || []).filter((s) => assignmentIds.includes(s.assignmentId));
    const pendingSubmissions = submissions.filter((s) => s.status === 'SUBMITTED' || s.status === 'LATE');

    return {
      section: sec,
      course,
      resourcesCount: resources.length,
      announcementsCount: announcements.length,
      assignmentsCount: assignments.length,
      pendingSubmissionsCount: pendingSubmissions.length,
      totalSubmissionsCount: submissions.length
    };
  });
}

/**
 * Validates file upload constraints (size <= 50MB, valid academic extensions).
 */
export function validateAcademicFileUpload(
  fileName: string,
  fileSize?: number
): { valid: boolean; error?: string } {
  if (!fileName || typeof fileName !== 'string') {
    return { valid: false, error: 'Invalid or missing file name.' };
  }

  // Max 50MB
  if (fileSize && fileSize > 50 * 1024 * 1024) {
    return { valid: false, error: 'Uploaded file exceeds the maximum allowed size of 50 MB.' };
  }

  const allowedExtensions = [
    '.pdf', '.docx', '.doc', '.pptx', '.ppt', '.xlsx', '.xls', 
    '.zip', '.rar', '.epub', '.txt', '.png', '.jpg', '.jpeg', '.mp4'
  ];

  const lower = fileName.toLowerCase();
  const hasValidExt = allowedExtensions.some((ext) => lower.endsWith(ext));

  if (!hasValidExt) {
    return { 
      valid: false, 
      error: `Unsupported file extension. Allowed formats: PDF, Word, PowerPoint, Excel, EPUB, ZIP, MP4, JPEG, PNG.` 
    };
  }

  return { valid: true };
}
