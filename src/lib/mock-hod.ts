// Mock data for HOD module — CSE Department (dept-1)

// ─── Subject–Faculty assignments ─────────────────────────────────────────────
export interface SubjectAssignment {
  id: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  type: "theory" | "lab" | "project" | "elective";
  credits: number;
  semester: number;
  facultyId: string | null;
  facultyName: string | null;
  sections: string[]; // section ids
  enrolledCount: number;
}

export const SUBJECT_ASSIGNMENTS: SubjectAssignment[] = [
  { id: "sa-1", subjectId: "sub-1", subjectCode: "CS201", subjectName: "Data Structures",      type: "theory", credits: 4, semester: 3, facultyId: "usr-fac-1", facultyName: "Dr. Anita Sharma",  sections: ["sec-1", "sec-2"], enrolledCount: 112 },
  { id: "sa-2", subjectId: "sub-2", subjectCode: "CS202", subjectName: "Database Systems",     type: "theory", credits: 4, semester: 3, facultyId: "usr-fac-2", facultyName: "Prof. Mark Davis",   sections: ["sec-1", "sec-2", "sec-3"], enrolledCount: 168 },
  { id: "sa-3", subjectId: "sub-3", subjectCode: "CS203L", subjectName: "OS Lab",              type: "lab",    credits: 2, semester: 3, facultyId: "usr-fac-3", facultyName: "Dr. Priya Thomas",   sections: ["sec-1"], enrolledCount: 55 },
  { id: "sa-4", subjectId: "sub-4", subjectCode: "CS204", subjectName: "Computer Networks",    type: "theory", credits: 4, semester: 4, facultyId: "usr-fac-4", facultyName: "Dr. Alex Chen",      sections: ["sec-2"], enrolledCount: 58 },
  { id: "sa-5", subjectId: "sub-5", subjectCode: "CS205", subjectName: "Software Engineering", type: "theory", credits: 3, semester: 4, facultyId: "usr-fac-5", facultyName: "Prof. Lisa Johnson", sections: ["sec-3"], enrolledCount: 54 },
  { id: "sa-6", subjectId: "sub-6", subjectCode: "CS206", subjectName: "Machine Learning",     type: "elective", credits: 3, semester: 5, facultyId: null,         facultyName: null,                sections: [],         enrolledCount: 0  },
  { id: "sa-7", subjectId: "sub-7", subjectCode: "CS207L", subjectName: "Networks Lab",        type: "lab",    credits: 2, semester: 4, facultyId: "usr-fac-4", facultyName: "Dr. Alex Chen",      sections: ["sec-2"], enrolledCount: 58 },
];

// ─── Sections with student counts ────────────────────────────────────────────
export interface SectionInfo {
  id: string;
  name: string;
  program: string;
  year: number;
  semester: number;
  capacity: number;
  enrolled: number;
  classTeacherId: string;
  classTeacherName: string;
  subjects: string[]; // subject codes
}

export const HOD_SECTIONS: SectionInfo[] = [
  { id: "sec-1", name: "A", program: "B.Tech CSE", year: 2, semester: 3, capacity: 60, enrolled: 55, classTeacherId: "usr-fac-1", classTeacherName: "Dr. Anita Sharma",  subjects: ["CS201", "CS202", "CS203L"] },
  { id: "sec-2", name: "B", program: "B.Tech CSE", year: 2, semester: 3, capacity: 60, enrolled: 58, classTeacherId: "usr-fac-2", classTeacherName: "Prof. Mark Davis",   subjects: ["CS201", "CS202", "CS204", "CS207L"] },
  { id: "sec-3", name: "C", program: "B.Tech CSE", year: 2, semester: 3, capacity: 60, enrolled: 54, classTeacherId: "usr-fac-5", classTeacherName: "Prof. Lisa Johnson", subjects: ["CS202", "CS205"] },
];

// ─── Faculty list ─────────────────────────────────────────────────────────────
export interface FacultyMember {
  id: string;
  name: string;
  email: string;
  designation: string;
  qualification: string;
  subjectsAssigned: number;
  totalStudents: number;
  assessmentsCreated: number;
  assessmentsGraded: number;
  avgDelayDays: number;
  completionRate: number;
  status: "active" | "on-leave";
}

export const HOD_FACULTY: FacultyMember[] = [
  { id: "usr-fac-1", name: "Dr. Anita Sharma",  email: "anita.sharma@university.edu",  designation: "Associate Professor", qualification: "Ph.D CS",     subjectsAssigned: 1, totalStudents: 112, assessmentsCreated: 6,  assessmentsGraded: 6,  avgDelayDays: 0.5, completionRate: 100, status: "active"    },
  { id: "usr-fac-2", name: "Prof. Mark Davis",   email: "mark.davis@university.edu",    designation: "Professor",           qualification: "Ph.D AI",     subjectsAssigned: 1, totalStudents: 168, assessmentsCreated: 6,  assessmentsGraded: 5,  avgDelayDays: 1.2, completionRate: 83,  status: "active"    },
  { id: "usr-fac-3", name: "Dr. Priya Thomas",   email: "priya.thomas@university.edu",  designation: "Assistant Professor", qualification: "Ph.D SE",     subjectsAssigned: 1, totalStudents: 55,  assessmentsCreated: 4,  assessmentsGraded: 4,  avgDelayDays: 0.8, completionRate: 100, status: "active"    },
  { id: "usr-fac-4", name: "Dr. Alex Chen",      email: "alex.chen@university.edu",     designation: "Associate Professor", qualification: "Ph.D Networks", subjectsAssigned: 2, totalStudents: 116, assessmentsCreated: 8,  assessmentsGraded: 6,  avgDelayDays: 2.1, completionRate: 75,  status: "active"    },
  { id: "usr-fac-5", name: "Prof. Lisa Johnson", email: "lisa.j@university.edu",        designation: "Professor",           qualification: "Ph.D CS",     subjectsAssigned: 1, totalStudents: 54,  assessmentsCreated: 5,  assessmentsGraded: 3,  avgDelayDays: 3.5, completionRate: 60,  status: "on-leave"  },
];

// ─── Assessments with approval status ────────────────────────────────────────
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface HodAssessment {
  id: string;
  subjectCode: string;
  subjectName: string;
  facultyId: string;
  facultyName: string;
  weekNumber: number;
  title: string;
  type: "quiz" | "assignment" | "lab" | "midterm" | "project";
  maxMarks: number;
  weightage: number;
  dueDate: string;
  isPublished: boolean;
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  submittedAt: string;
  totalStudents: number;
  submissionsReceived: number;
}

export const HOD_ASSESSMENTS: HodAssessment[] = [
  { id: "ha-1",  subjectCode: "CS201", subjectName: "Data Structures",      facultyId: "usr-fac-1", facultyName: "Dr. Anita Sharma",  weekNumber: 1,  title: "Week 1 Quiz – Arrays",                type: "quiz",       maxMarks: 20, weightage: 5,  dueDate: "2025-07-11", isPublished: true,  approvalStatus: "approved",  submittedAt: "2025-07-05", totalStudents: 112, submissionsReceived: 108 },
  { id: "ha-2",  subjectCode: "CS201", subjectName: "Data Structures",      facultyId: "usr-fac-1", facultyName: "Dr. Anita Sharma",  weekNumber: 2,  title: "Week 2 Assignment – Linked Lists",    type: "assignment", maxMarks: 30, weightage: 7,  dueDate: "2025-07-18", isPublished: true,  approvalStatus: "approved",  submittedAt: "2025-07-12", totalStudents: 112, submissionsReceived: 104 },
  { id: "ha-3",  subjectCode: "CS201", subjectName: "Data Structures",      facultyId: "usr-fac-1", facultyName: "Dr. Anita Sharma",  weekNumber: 3,  title: "Week 3 Quiz – Trees",                 type: "quiz",       maxMarks: 20, weightage: 5,  dueDate: "2025-07-25", isPublished: true,  approvalStatus: "approved",  submittedAt: "2025-07-19", totalStudents: 112, submissionsReceived: 110 },
  { id: "ha-4",  subjectCode: "CS201", subjectName: "Data Structures",      facultyId: "usr-fac-1", facultyName: "Dr. Anita Sharma",  weekNumber: 4,  title: "Week 4 Lab – BST Implementation",     type: "lab",        maxMarks: 50, weightage: 10, dueDate: "2025-08-01", isPublished: true,  approvalStatus: "approved",  submittedAt: "2025-07-26", totalStudents: 112, submissionsReceived: 105 },
  { id: "ha-5",  subjectCode: "CS201", subjectName: "Data Structures",      facultyId: "usr-fac-1", facultyName: "Dr. Anita Sharma",  weekNumber: 5,  title: "Week 5 Quiz – Graphs",                type: "quiz",       maxMarks: 20, weightage: 5,  dueDate: "2025-08-08", isPublished: true,  approvalStatus: "approved",  submittedAt: "2025-08-02", totalStudents: 112, submissionsReceived: 99  },
  { id: "ha-6",  subjectCode: "CS201", subjectName: "Data Structures",      facultyId: "usr-fac-1", facultyName: "Dr. Anita Sharma",  weekNumber: 6,  title: "Week 6 Assignment – Sorting",         type: "assignment", maxMarks: 30, weightage: 7,  dueDate: "2025-08-15", isPublished: false, approvalStatus: "pending",   submittedAt: "2025-08-09", totalStudents: 112, submissionsReceived: 0   },
  { id: "ha-7",  subjectCode: "CS202", subjectName: "Database Systems",     facultyId: "usr-fac-2", facultyName: "Prof. Mark Davis",   weekNumber: 1,  title: "ER Diagram Assignment",               type: "assignment", maxMarks: 25, weightage: 6,  dueDate: "2025-07-12", isPublished: true,  approvalStatus: "approved",  submittedAt: "2025-07-06", totalStudents: 168, submissionsReceived: 161 },
  { id: "ha-8",  subjectCode: "CS202", subjectName: "Database Systems",     facultyId: "usr-fac-2", facultyName: "Prof. Mark Davis",   weekNumber: 3,  title: "SQL Query Lab",                       type: "lab",        maxMarks: 40, weightage: 8,  dueDate: "2025-07-26", isPublished: true,  approvalStatus: "approved",  submittedAt: "2025-07-20", totalStudents: 168, submissionsReceived: 155 },
  { id: "ha-9",  subjectCode: "CS202", subjectName: "Database Systems",     facultyId: "usr-fac-2", facultyName: "Prof. Mark Davis",   weekNumber: 5,  title: "Normalization Quiz",                  type: "quiz",       maxMarks: 20, weightage: 5,  dueDate: "2025-08-09", isPublished: false, approvalStatus: "pending",   submittedAt: "2025-08-08", totalStudents: 168, submissionsReceived: 0   },
  { id: "ha-10", subjectCode: "CS204", subjectName: "Computer Networks",    facultyId: "usr-fac-4", facultyName: "Dr. Alex Chen",      weekNumber: 2,  title: "OSI Model Quiz",                      type: "quiz",       maxMarks: 20, weightage: 5,  dueDate: "2025-07-19", isPublished: true,  approvalStatus: "approved",  submittedAt: "2025-07-13", totalStudents: 58, submissionsReceived: 52  },
  { id: "ha-11", subjectCode: "CS204", subjectName: "Computer Networks",    facultyId: "usr-fac-4", facultyName: "Dr. Alex Chen",      weekNumber: 4,  title: "TCP/IP Assignment",                   type: "assignment", maxMarks: 30, weightage: 7,  dueDate: "2025-08-02", isPublished: false, approvalStatus: "pending",   submittedAt: "2025-08-01", totalStudents: 58, submissionsReceived: 0   },
  { id: "ha-12", subjectCode: "CS205", subjectName: "Software Engineering", facultyId: "usr-fac-5", facultyName: "Prof. Lisa Johnson", weekNumber: 1,  title: "SDLC Models Assignment",              type: "assignment", maxMarks: 25, weightage: 6,  dueDate: "2025-07-14", isPublished: false, approvalStatus: "rejected",  rejectionReason: "Marks distribution unclear. Please revise rubric.", submittedAt: "2025-07-10", totalStudents: 54, submissionsReceived: 0   },
  { id: "ha-13", subjectCode: "CS205", subjectName: "Software Engineering", facultyId: "usr-fac-5", facultyName: "Prof. Lisa Johnson", weekNumber: 3,  title: "UML Diagrams Lab",                    type: "lab",        maxMarks: 40, weightage: 8,  dueDate: "2025-07-28", isPublished: false, approvalStatus: "pending",   submittedAt: "2025-07-22", totalStudents: 54, submissionsReceived: 0   },
];

// ─── Student submission tracking ─────────────────────────────────────────────
export interface StudentSubmission {
  id: string;
  studentId: string;
  studentName: string;
  enrollmentNo: string;
  sectionId: string;
  sectionName: string;
  assessmentId: string;
  assessmentTitle: string;
  subjectCode: string;
  submittedAt: string | null;
  status: "submitted" | "late" | "missing" | "graded";
  marksObtained: number | null;
  maxMarks: number;
}

export const STUDENT_SUBMISSIONS: StudentSubmission[] = [
  // Week 1 Quiz CS201 – Section A
  { id: "ss-1",  studentId: "usr-stu-1", studentName: "Arjun Patel",   enrollmentNo: "2024CS001", sectionId: "sec-1", sectionName: "A", assessmentId: "ha-1", assessmentTitle: "Week 1 Quiz – Arrays",      subjectCode: "CS201", submittedAt: "2025-07-10", status: "graded",    marksObtained: 17, maxMarks: 20 },
  { id: "ss-2",  studentId: "usr-stu-2", studentName: "Meera Singh",   enrollmentNo: "2024CS002", sectionId: "sec-1", sectionName: "A", assessmentId: "ha-1", assessmentTitle: "Week 1 Quiz – Arrays",      subjectCode: "CS201", submittedAt: "2025-07-11", status: "graded",    marksObtained: 14, maxMarks: 20 },
  { id: "ss-3",  studentId: "usr-stu-3", studentName: "Rahul Verma",   enrollmentNo: "2024CS003", sectionId: "sec-1", sectionName: "A", assessmentId: "ha-1", assessmentTitle: "Week 1 Quiz – Arrays",      subjectCode: "CS201", submittedAt: null,          status: "missing",   marksObtained: null, maxMarks: 20 },
  { id: "ss-4",  studentId: "usr-stu-4", studentName: "Priya Nair",    enrollmentNo: "2024CS004", sectionId: "sec-1", sectionName: "A", assessmentId: "ha-1", assessmentTitle: "Week 1 Quiz – Arrays",      subjectCode: "CS201", submittedAt: "2025-07-09", status: "graded",    marksObtained: 19, maxMarks: 20 },
  { id: "ss-5",  studentId: "usr-stu-5", studentName: "Kiran Kumar",   enrollmentNo: "2024CS005", sectionId: "sec-1", sectionName: "A", assessmentId: "ha-1", assessmentTitle: "Week 1 Quiz – Arrays",      subjectCode: "CS201", submittedAt: "2025-07-12", status: "late",      marksObtained: 12, maxMarks: 20 },
  // Week 2 Assignment CS201 – Section A
  { id: "ss-6",  studentId: "usr-stu-1", studentName: "Arjun Patel",   enrollmentNo: "2024CS001", sectionId: "sec-1", sectionName: "A", assessmentId: "ha-2", assessmentTitle: "Week 2 Assignment – Linked Lists", subjectCode: "CS201", submittedAt: "2025-07-17", status: "graded", marksObtained: 25, maxMarks: 30 },
  { id: "ss-7",  studentId: "usr-stu-2", studentName: "Meera Singh",   enrollmentNo: "2024CS002", sectionId: "sec-1", sectionName: "A", assessmentId: "ha-2", assessmentTitle: "Week 2 Assignment – Linked Lists", subjectCode: "CS201", submittedAt: "2025-07-18", status: "graded", marksObtained: 22, maxMarks: 30 },
  { id: "ss-8",  studentId: "usr-stu-3", studentName: "Rahul Verma",   enrollmentNo: "2024CS003", sectionId: "sec-1", sectionName: "A", assessmentId: "ha-2", assessmentTitle: "Week 2 Assignment – Linked Lists", subjectCode: "CS201", submittedAt: "2025-07-20", status: "late",   marksObtained: 18, maxMarks: 30 },
  { id: "ss-9",  studentId: "usr-stu-1", studentName: "Arjun Patel",   enrollmentNo: "2024CS001", sectionId: "sec-1", sectionName: "A", assessmentId: "ha-6", assessmentTitle: "Week 6 Assignment – Sorting",      subjectCode: "CS201", submittedAt: null,           status: "missing", marksObtained: null, maxMarks: 30 },
  { id: "ss-10", studentId: "usr-stu-2", studentName: "Meera Singh",   enrollmentNo: "2024CS002", sectionId: "sec-1", sectionName: "A", assessmentId: "ha-6", assessmentTitle: "Week 6 Assignment – Sorting",      subjectCode: "CS201", submittedAt: "2025-08-10", status: "submitted", marksObtained: null, maxMarks: 30 },
];

// ─── Section performance ──────────────────────────────────────────────────────
export interface SectionPerformance {
  sectionId: string;
  sectionName: string;
  program: string;
  year: number;
  enrolled: number;
  avgScore: number;
  passRate: number;
  submissionRate: number;
  topScore: number;
  bottomScore: number;
  gradeDist: { grade: string; count: number }[];
}

export const SECTION_PERFORMANCE: SectionPerformance[] = [
  {
    sectionId: "sec-1", sectionName: "A", program: "B.Tech CSE", year: 2,
    enrolled: 55, avgScore: 76, passRate: 93, submissionRate: 95, topScore: 98, bottomScore: 42,
    gradeDist: [
      { grade: "O",  count: 8 }, { grade: "A+", count: 12 }, { grade: "A",  count: 15 },
      { grade: "B+", count: 10 }, { grade: "B", count: 6  }, { grade: "C",  count: 2  },
      { grade: "P",  count: 1 }, { grade: "F",  count: 1  },
    ],
  },
  {
    sectionId: "sec-2", sectionName: "B", program: "B.Tech CSE", year: 2,
    enrolled: 58, avgScore: 72, passRate: 90, submissionRate: 92, topScore: 96, bottomScore: 38,
    gradeDist: [
      { grade: "O",  count: 5 }, { grade: "A+", count: 10 }, { grade: "A",  count: 16 },
      { grade: "B+", count: 12 }, { grade: "B", count: 8  }, { grade: "C",  count: 4  },
      { grade: "P",  count: 2 }, { grade: "F",  count: 1  },
    ],
  },
  {
    sectionId: "sec-3", sectionName: "C", program: "B.Tech CSE", year: 2,
    enrolled: 54, avgScore: 69, passRate: 87, submissionRate: 88, topScore: 94, bottomScore: 35,
    gradeDist: [
      { grade: "O",  count: 3 }, { grade: "A+", count: 8  }, { grade: "A",  count: 14 },
      { grade: "B+", count: 12 }, { grade: "B", count: 8  }, { grade: "C",  count: 5  },
      { grade: "P",  count: 3 }, { grade: "F",  count: 1  },
    ],
  },
];

// ─── Subject performance ──────────────────────────────────────────────────────
export interface SubjectPerformance {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  type: string;
  totalStudents: number;
  avgScore: number;
  passRate: number;
  submissionRate: number;
  gradingStatus: "complete" | "partial" | "not-started";
  gradedCount: number;
  totalAssessments: number;
  completedAssessments: number;
}

export const SUBJECT_PERFORMANCE: SubjectPerformance[] = [
  { subjectId: "sub-1", subjectCode: "CS201", subjectName: "Data Structures",      facultyName: "Dr. Anita Sharma",  type: "theory",   totalStudents: 112, avgScore: 74, passRate: 92, submissionRate: 96, gradingStatus: "complete",  gradedCount: 112, totalAssessments: 6, completedAssessments: 5 },
  { subjectId: "sub-2", subjectCode: "CS202", subjectName: "Database Systems",     facultyName: "Prof. Mark Davis",  type: "theory",   totalStudents: 168, avgScore: 71, passRate: 88, submissionRate: 91, gradingStatus: "partial",   gradedCount: 140, totalAssessments: 6, completedAssessments: 3 },
  { subjectId: "sub-3", subjectCode: "CS203L", subjectName: "OS Lab",              facultyName: "Dr. Priya Thomas",  type: "lab",      totalStudents: 55,  avgScore: 81, passRate: 96, submissionRate: 98, gradingStatus: "complete",  gradedCount: 55,  totalAssessments: 4, completedAssessments: 4 },
  { subjectId: "sub-4", subjectCode: "CS204", subjectName: "Computer Networks",    facultyName: "Dr. Alex Chen",     type: "theory",   totalStudents: 58,  avgScore: 68, passRate: 84, submissionRate: 87, gradingStatus: "partial",   gradedCount: 40,  totalAssessments: 5, completedAssessments: 2 },
  { subjectId: "sub-5", subjectCode: "CS207L", subjectName: "Networks Lab",        facultyName: "Dr. Alex Chen",     type: "lab",      totalStudents: 58,  avgScore: 77, passRate: 93, submissionRate: 94, gradingStatus: "complete",  gradedCount: 58,  totalAssessments: 4, completedAssessments: 4 },
  { subjectId: "sub-6", subjectCode: "CS205", subjectName: "Software Engineering", facultyName: "Prof. Lisa Johnson", type: "theory",  totalStudents: 54,  avgScore: 64, passRate: 80, submissionRate: 82, gradingStatus: "not-started", gradedCount: 0, totalAssessments: 5, completedAssessments: 1 },
];

// ─── Monitoring: evaluation status per assessment ────────────────────────────
export interface EvaluationStatus {
  assessmentId: string;
  assessmentTitle: string;
  subjectCode: string;
  facultyName: string;
  dueDate: string;
  totalSubmissions: number;
  gradedCount: number;
  pendingCount: number;
  missedCount: number;
  status: "complete" | "in-progress" | "not-started" | "overdue";
}

export const EVALUATION_STATUS: EvaluationStatus[] = [
  { assessmentId: "ha-1",  assessmentTitle: "Week 1 Quiz – Arrays",         subjectCode: "CS201", facultyName: "Dr. Anita Sharma",  dueDate: "2025-07-11", totalSubmissions: 108, gradedCount: 108, pendingCount: 0,  missedCount: 4,  status: "complete"    },
  { assessmentId: "ha-2",  assessmentTitle: "Week 2 Assignment – Linked Lists", subjectCode: "CS201", facultyName: "Dr. Anita Sharma",  dueDate: "2025-07-18", totalSubmissions: 104, gradedCount: 104, pendingCount: 0,  missedCount: 8,  status: "complete"    },
  { assessmentId: "ha-3",  assessmentTitle: "Week 3 Quiz – Trees",           subjectCode: "CS201", facultyName: "Dr. Anita Sharma",  dueDate: "2025-07-25", totalSubmissions: 110, gradedCount: 110, pendingCount: 0,  missedCount: 2,  status: "complete"    },
  { assessmentId: "ha-4",  assessmentTitle: "Week 4 Lab – BST Implementation", subjectCode: "CS201", facultyName: "Dr. Anita Sharma",  dueDate: "2025-08-01", totalSubmissions: 105, gradedCount: 105, pendingCount: 0,  missedCount: 7,  status: "complete"    },
  { assessmentId: "ha-5",  assessmentTitle: "Week 5 Quiz – Graphs",          subjectCode: "CS201", facultyName: "Dr. Anita Sharma",  dueDate: "2025-08-08", totalSubmissions: 99,  gradedCount: 82,  pendingCount: 17, missedCount: 13, status: "in-progress" },
  { assessmentId: "ha-7",  assessmentTitle: "ER Diagram Assignment",         subjectCode: "CS202", facultyName: "Prof. Mark Davis",   dueDate: "2025-07-12", totalSubmissions: 161, gradedCount: 161, pendingCount: 0,  missedCount: 7,  status: "complete"    },
  { assessmentId: "ha-8",  assessmentTitle: "SQL Query Lab",                 subjectCode: "CS202", facultyName: "Prof. Mark Davis",   dueDate: "2025-07-26", totalSubmissions: 155, gradedCount: 120, pendingCount: 35, missedCount: 13, status: "in-progress" },
  { assessmentId: "ha-10", assessmentTitle: "OSI Model Quiz",                subjectCode: "CS204", facultyName: "Dr. Alex Chen",      dueDate: "2025-07-19", totalSubmissions: 52,  gradedCount: 52,  pendingCount: 0,  missedCount: 6,  status: "complete"    },
  { assessmentId: "ha-12", assessmentTitle: "SDLC Models Assignment",        subjectCode: "CS205", facultyName: "Prof. Lisa Johnson", dueDate: "2025-07-14", totalSubmissions: 0,   gradedCount: 0,   pendingCount: 0,  missedCount: 54, status: "overdue"     },
];
