// Mock data for Faculty module — Dr. Anita Sharma (usr-fac-1), CSE Dept

// ─── Types ─────────────────────────────────────────────────────────────────────

export type AssessmentStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "evaluated"
  | "published";

export type SubmissionStatus =
  | "pending"
  | "submitted"
  | "late"
  | "evaluated"
  | "published"
  | "missing";

export type LatePolicy = "allowed" | "rejected" | "pending_review";

export interface MyStudentInfo {
  id: string;
  name: string;
  enrollmentNo: string;
  email: string;
}

export interface MySection {
  id: string;
  name: string; // "A" | "B"
  program: string;
  year: number;
  semester: number;
  enrolled: number;
  students: MyStudentInfo[];
}

export interface MySubject {
  id: string;
  subjectCode: string;
  subjectName: string;
  type: "theory" | "lab" | "project" | "elective";
  credits: number;
  semester: number;
  sectionIds: string[];
  totalStudents: number;
  assessmentsCreated: number;
  assessmentsPublished: number;
}

export interface FacultyAssessment {
  id: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  sectionIds: string[];
  /** 1–10 = teaching week; 11 = assessment week */
  weekNumber: number;
  title: string;
  type: "quiz" | "assignment" | "lab" | "midterm" | "project" | "presentation" | "final";
  maxMarks: number;
  weightage: number;
  dueDate: string;
  submissionStart: string;
  submissionEnd: string;
  instructions: string;
  status: AssessmentStatus;
  totalStudents: number;
  submissionsReceived: number;
  lateSubmissions: number;
  evaluatedCount: number;
  publishedAt?: string;
  createdAt: string;
}

export interface FacultySubmission {
  id: string;
  assessmentId: string;
  assessmentTitle: string;
  subjectCode: string;
  weekNumber: number;
  studentId: string;
  studentName: string;
  enrollmentNo: string;
  sectionId: string;
  sectionName: string;
  submittedAt: string | null;
  status: SubmissionStatus;
  isLate: boolean;
  latePolicy: LatePolicy | null;
  marksObtained: number | null;
  remarks: string | null;
  isPublished: boolean;
}

// ─── Sections ──────────────────────────────────────────────────────────────────

export const MY_SECTIONS: MySection[] = [
  {
    id: "sec-1",
    name: "A",
    program: "B.Tech CSE",
    year: 2,
    semester: 3,
    enrolled: 5,
    students: [
      { id: "std-1", name: "Rahul Sharma",  enrollmentNo: "CS2101", email: "rahul.s@student.edu" },
      { id: "std-2", name: "Priya Patel",   enrollmentNo: "CS2102", email: "priya.p@student.edu" },
      { id: "std-3", name: "Amit Kumar",    enrollmentNo: "CS2103", email: "amit.k@student.edu" },
      { id: "std-4", name: "Sneha Gupta",   enrollmentNo: "CS2104", email: "sneha.g@student.edu" },
      { id: "std-5", name: "Arjun Singh",   enrollmentNo: "CS2105", email: "arjun.s@student.edu" },
    ],
  },
  {
    id: "sec-2",
    name: "B",
    program: "B.Tech CSE",
    year: 2,
    semester: 3,
    enrolled: 5,
    students: [
      { id: "std-6",  name: "Kavya Reddy",   enrollmentNo: "CS2106", email: "kavya.r@student.edu" },
      { id: "std-7",  name: "Rohit Verma",   enrollmentNo: "CS2107", email: "rohit.v@student.edu" },
      { id: "std-8",  name: "Ananya Das",    enrollmentNo: "CS2108", email: "ananya.d@student.edu" },
      { id: "std-9",  name: "Vikram Joshi",  enrollmentNo: "CS2109", email: "vikram.j@student.edu" },
      { id: "std-10", name: "Pooja Nair",    enrollmentNo: "CS2110", email: "pooja.n@student.edu" },
    ],
  },
];

// ─── Subjects ──────────────────────────────────────────────────────────────────

export const MY_SUBJECTS: MySubject[] = [
  {
    id: "sub-1",
    subjectCode: "CS201",
    subjectName: "Data Structures",
    type: "theory",
    credits: 4,
    semester: 3,
    sectionIds: ["sec-1", "sec-2"],
    totalStudents: 10,
    assessmentsCreated: 6,
    assessmentsPublished: 2,
  },
  {
    id: "sub-2",
    subjectCode: "CS203",
    subjectName: "Design & Analysis of Algorithms",
    type: "theory",
    credits: 3,
    semester: 3,
    sectionIds: ["sec-1"],
    totalStudents: 5,
    assessmentsCreated: 4,
    assessmentsPublished: 0,
  },
];

// ─── Assessments ───────────────────────────────────────────────────────────────

export const FACULTY_ASSESSMENTS: FacultyAssessment[] = [
  // ── Week 1 ──
  {
    id: "fa-1",
    subjectId: "sub-1", subjectCode: "CS201", subjectName: "Data Structures",
    sectionIds: ["sec-1", "sec-2"],
    weekNumber: 1,
    title: "Quiz 1 — Arrays & Linked Lists",
    type: "quiz", maxMarks: 10, weightage: 5,
    dueDate: "2026-01-15",
    submissionStart: "2026-01-13", submissionEnd: "2026-01-15",
    instructions: "Covers arrays, single and double linked lists. 10 MCQs.",
    status: "published",
    totalStudents: 10, submissionsReceived: 10, lateSubmissions: 0, evaluatedCount: 10,
    publishedAt: "2026-01-17",
    createdAt: "2026-01-10",
  },
  // ── Week 2 ──
  {
    id: "fa-2",
    subjectId: "sub-1", subjectCode: "CS201", subjectName: "Data Structures",
    sectionIds: ["sec-1", "sec-2"],
    weekNumber: 2,
    title: "Assignment 1 — Stack & Queue Implementation",
    type: "assignment", maxMarks: 20, weightage: 10,
    dueDate: "2026-01-22",
    submissionStart: "2026-01-18", submissionEnd: "2026-01-22",
    instructions: "Implement stack and queue using arrays and linked lists in C++. Submit zip file.",
    status: "published",
    totalStudents: 10, submissionsReceived: 10, lateSubmissions: 1, evaluatedCount: 10,
    publishedAt: "2026-01-26",
    createdAt: "2026-01-17",
  },
  // ── Week 3 ──
  {
    id: "fa-3",
    subjectId: "sub-2", subjectCode: "CS203", subjectName: "Design & Analysis of Algorithms",
    sectionIds: ["sec-1"],
    weekNumber: 3,
    title: "Quiz 1 — Complexity Analysis",
    type: "quiz", maxMarks: 10, weightage: 5,
    dueDate: "2026-01-29",
    submissionStart: "2026-01-27", submissionEnd: "2026-01-29",
    instructions: "Big-O, Theta, Omega notation. Recurrence relations.",
    status: "evaluated",
    totalStudents: 5, submissionsReceived: 5, lateSubmissions: 0, evaluatedCount: 5,
    createdAt: "2026-01-24",
  },
  // ── Week 4 ──
  {
    id: "fa-4",
    subjectId: "sub-1", subjectCode: "CS201", subjectName: "Data Structures",
    sectionIds: ["sec-1", "sec-2"],
    weekNumber: 4,
    title: "Lab Work 1 — Binary Trees",
    type: "lab", maxMarks: 15, weightage: 8,
    dueDate: "2026-02-05",
    submissionStart: "2026-02-03", submissionEnd: "2026-02-05",
    instructions: "Build BST with insert, delete, search, and traversal functions. Report + code.",
    status: "approved",
    totalStudents: 10, submissionsReceived: 7, lateSubmissions: 2, evaluatedCount: 0,
    createdAt: "2026-01-31",
  },
  // ── Week 5 ──
  {
    id: "fa-5",
    subjectId: "sub-2", subjectCode: "CS203", subjectName: "Design & Analysis of Algorithms",
    sectionIds: ["sec-1"],
    weekNumber: 5,
    title: "Assignment 1 — Sorting Algorithms",
    type: "assignment", maxMarks: 25, weightage: 12,
    dueDate: "2026-02-12",
    submissionStart: "2026-02-09", submissionEnd: "2026-02-12",
    instructions: "Implement merge sort, quick sort, heap sort. Analyze empirical vs theoretical complexity.",
    status: "approved",
    totalStudents: 5, submissionsReceived: 4, lateSubmissions: 0, evaluatedCount: 0,
    createdAt: "2026-02-07",
  },
  // ── Week 6 (current) ──
  {
    id: "fa-6",
    subjectId: "sub-1", subjectCode: "CS201", subjectName: "Data Structures",
    sectionIds: ["sec-1", "sec-2"],
    weekNumber: 6,
    title: "Quiz 2 — Graphs & Hashing",
    type: "quiz", maxMarks: 10, weightage: 5,
    dueDate: "2026-02-19",
    submissionStart: "2026-02-17", submissionEnd: "2026-02-19",
    instructions: "Graph representations, BFS, DFS, hash tables.",
    status: "pending_approval",
    totalStudents: 10, submissionsReceived: 0, lateSubmissions: 0, evaluatedCount: 0,
    createdAt: "2026-02-14",
  },
  // ── Week 7 ──
  {
    id: "fa-7",
    subjectId: "sub-2", subjectCode: "CS203", subjectName: "Design & Analysis of Algorithms",
    sectionIds: ["sec-1"],
    weekNumber: 7,
    title: "Lab Assignment — Dynamic Programming",
    type: "lab", maxMarks: 20, weightage: 10,
    dueDate: "2026-02-26",
    submissionStart: "2026-02-24", submissionEnd: "2026-02-26",
    instructions: "Implement DP solutions for LCS, 0/1 Knapsack, and Matrix Chain Multiplication.",
    status: "draft",
    totalStudents: 5, submissionsReceived: 0, lateSubmissions: 0, evaluatedCount: 0,
    createdAt: "2026-02-15",
  },
  // ── Week 9 ──
  {
    id: "fa-8",
    subjectId: "sub-1", subjectCode: "CS201", subjectName: "Data Structures",
    sectionIds: ["sec-1", "sec-2"],
    weekNumber: 9,
    title: "Project — Custom Data Structures Library",
    type: "project", maxMarks: 30, weightage: 15,
    dueDate: "2026-03-12",
    submissionStart: "2026-03-09", submissionEnd: "2026-03-12",
    instructions: "Build a reusable library in C++ implementing at least 5 data structures with full documentation.",
    status: "draft",
    totalStudents: 10, submissionsReceived: 0, lateSubmissions: 0, evaluatedCount: 0,
    createdAt: "2026-02-20",
  },
  // ── Assessment Week (11) ──
  {
    id: "fa-9",
    subjectId: "sub-1", subjectCode: "CS201", subjectName: "Data Structures",
    sectionIds: ["sec-1", "sec-2"],
    weekNumber: 11,
    title: "Midterm Examination — CS201",
    type: "midterm", maxMarks: 50, weightage: 25,
    dueDate: "2026-03-28",
    submissionStart: "2026-03-28", submissionEnd: "2026-03-28",
    instructions: "Written examination. Duration: 2.5 hours. All units covered.",
    status: "draft",
    totalStudents: 10, submissionsReceived: 0, lateSubmissions: 0, evaluatedCount: 0,
    createdAt: "2026-02-20",
  },
  {
    id: "fa-10",
    subjectId: "sub-2", subjectCode: "CS203", subjectName: "Design & Analysis of Algorithms",
    sectionIds: ["sec-1"],
    weekNumber: 11,
    title: "Midterm Examination — CS203",
    type: "midterm", maxMarks: 50, weightage: 25,
    dueDate: "2026-03-29",
    submissionStart: "2026-03-29", submissionEnd: "2026-03-29",
    instructions: "Written examination. Duration: 2 hours.",
    status: "draft",
    totalStudents: 5, submissionsReceived: 0, lateSubmissions: 0, evaluatedCount: 0,
    createdAt: "2026-02-20",
  },
];

// ─── Submissions ───────────────────────────────────────────────────────────────

// Helper to build submissions
function buildSubs(
  assessmentId: string,
  title: string,
  subjectCode: string,
  weekNumber: number,
  rows: {
    std: [string, string, string]; // [id, name, enrolNo]
    sec: [string, string];         // [sectionId, sectionName]
    submittedAt: string | null;
    status: SubmissionStatus;
    isLate: boolean;
    latePolicy: LatePolicy | null;
    marks: number | null;
    remarks: string | null;
    isPublished: boolean;
  }[]
): FacultySubmission[] {
  return rows.map((r, i) => ({
    id: `${assessmentId}-sub-${i + 1}`,
    assessmentId,
    assessmentTitle: title,
    subjectCode,
    weekNumber,
    studentId: r.std[0],
    studentName: r.std[1],
    enrollmentNo: r.std[2],
    sectionId: r.sec[0],
    sectionName: r.sec[1],
    submittedAt: r.submittedAt,
    status: r.status,
    isLate: r.isLate,
    latePolicy: r.latePolicy,
    marksObtained: r.marks,
    remarks: r.remarks,
    isPublished: r.isPublished,
  }));
}

const secA: [string, string] = ["sec-1", "A"];
const secB: [string, string] = ["sec-2", "B"];

const studentsA: [string, string, string][] = [
  ["std-1", "Rahul Sharma",  "CS2101"],
  ["std-2", "Priya Patel",   "CS2102"],
  ["std-3", "Amit Kumar",    "CS2103"],
  ["std-4", "Sneha Gupta",   "CS2104"],
  ["std-5", "Arjun Singh",   "CS2105"],
];
const studentsB: [string, string, string][] = [
  ["std-6",  "Kavya Reddy",  "CS2106"],
  ["std-7",  "Rohit Verma",  "CS2107"],
  ["std-8",  "Ananya Das",   "CS2108"],
  ["std-9",  "Vikram Joshi", "CS2109"],
  ["std-10", "Pooja Nair",   "CS2110"],
];

// fa-1: Quiz 1 CS201 — all published
const fa1Subs = buildSubs("fa-1", "Quiz 1 — Arrays & Linked Lists", "CS201", 1, [
  ...studentsA.map((s) => ({ std: s, sec: secA, submittedAt: "2026-01-15 10:22", status: "published" as SubmissionStatus, isLate: false, latePolicy: null, marks: [8, 9, 7, 10, 8][studentsA.indexOf(s)], remarks: ["Good work", "Excellent", "Needs improvement", "Perfect score", "Good"][studentsA.indexOf(s)], isPublished: true })),
  ...studentsB.map((s) => ({ std: s, sec: secB, submittedAt: "2026-01-15 11:05", status: "published" as SubmissionStatus, isLate: false, latePolicy: null, marks: [9, 7, 8, 6, 10][studentsB.indexOf(s)], remarks: ["Very good", "Satisfactory", "Good", "Average", "Outstanding"][studentsB.indexOf(s)], isPublished: true })),
]);

// fa-2: Assignment 1 CS201 — published, 1 late allowed
const fa2Subs = buildSubs("fa-2", "Assignment 1 — Stack & Queue Implementation", "CS201", 2, [
  { std: studentsA[0], sec: secA, submittedAt: "2026-01-22 09:00", status: "published", isLate: false, latePolicy: null, marks: 17, remarks: "Good implementation, minor issues with edge cases", isPublished: true },
  { std: studentsA[1], sec: secA, submittedAt: "2026-01-22 14:30", status: "published", isLate: false, latePolicy: null, marks: 19, remarks: "Excellent code quality!", isPublished: true },
  { std: studentsA[2], sec: secA, submittedAt: "2026-01-22 23:55", status: "published", isLate: false, latePolicy: null, marks: 15, remarks: "Correct but could be more efficient", isPublished: true },
  { std: studentsA[3], sec: secA, submittedAt: "2026-01-24 10:00", status: "published", isLate: true,  latePolicy: "allowed", marks: 16, remarks: "Late submission accepted; deducted 2 marks", isPublished: true },
  { std: studentsA[4], sec: secA, submittedAt: "2026-01-22 16:00", status: "published", isLate: false, latePolicy: null, marks: 18, remarks: "Clean code and good documentation", isPublished: true },
  ...studentsB.map((s, i) => ({ std: s, sec: secB, submittedAt: "2026-01-22 12:00", status: "published" as SubmissionStatus, isLate: false, latePolicy: null, marks: [16, 14, 18, 15, 20][i], remarks: ["Good", "Needs more comments", "Excellent!", "Adequate", "Perfect"][i], isPublished: true })),
]);

// fa-3: Quiz 1 CS203 — evaluated (not published yet)
const fa3Subs = buildSubs("fa-3", "Quiz 1 — Complexity Analysis", "CS203", 3, [
  { std: studentsA[0], sec: secA, submittedAt: "2026-01-29 10:00", status: "evaluated", isLate: false, latePolicy: null, marks: 8,  remarks: "Good understanding of Big-O",    isPublished: false },
  { std: studentsA[1], sec: secA, submittedAt: "2026-01-29 10:05", status: "evaluated", isLate: false, latePolicy: null, marks: 10, remarks: "Perfect!",                         isPublished: false },
  { std: studentsA[2], sec: secA, submittedAt: "2026-01-29 10:12", status: "evaluated", isLate: false, latePolicy: null, marks: 6,  remarks: "Recurrence relations need work",   isPublished: false },
  { std: studentsA[3], sec: secA, submittedAt: "2026-01-29 10:23", status: "evaluated", isLate: false, latePolicy: null, marks: 9,  remarks: "Very good",                        isPublished: false },
  { std: studentsA[4], sec: secA, submittedAt: "2026-01-29 10:30", status: "evaluated", isLate: false, latePolicy: null, marks: 7,  remarks: "Satisfactory",                     isPublished: false },
]);

// fa-4: Lab Work 1 CS201 — approved, mixed submissions
const fa4Subs = buildSubs("fa-4", "Lab Work 1 — Binary Trees", "CS201", 4, [
  { std: studentsA[0], sec: secA, submittedAt: "2026-02-05 08:55", status: "submitted", isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
  { std: studentsA[1], sec: secA, submittedAt: "2026-02-05 09:10", status: "submitted", isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
  { std: studentsA[2], sec: secA, submittedAt: "2026-02-07 11:00", status: "late",      isLate: true,  latePolicy: "pending_review", marks: null, remarks: null, isPublished: false },
  { std: studentsA[3], sec: secA, submittedAt: null,                status: "missing",  isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
  { std: studentsA[4], sec: secA, submittedAt: "2026-02-05 10:30", status: "submitted", isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
  { std: studentsB[0], sec: secB, submittedAt: "2026-02-05 09:45", status: "submitted", isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
  { std: studentsB[1], sec: secB, submittedAt: "2026-02-06 14:00", status: "late",      isLate: true,  latePolicy: "pending_review", marks: null, remarks: null, isPublished: false },
  { std: studentsB[2], sec: secB, submittedAt: "2026-02-05 15:00", status: "submitted", isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
  { std: studentsB[3], sec: secB, submittedAt: null,                status: "pending",  isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
  { std: studentsB[4], sec: secB, submittedAt: null,                status: "pending",  isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
]);

// fa-5: Assignment 1 CS203 — approved, 4 submitted 1 missing
const fa5Subs = buildSubs("fa-5", "Assignment 1 — Sorting Algorithms", "CS203", 5, [
  { std: studentsA[0], sec: secA, submittedAt: "2026-02-12 09:00", status: "submitted", isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
  { std: studentsA[1], sec: secA, submittedAt: "2026-02-12 10:30", status: "submitted", isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
  { std: studentsA[2], sec: secA, submittedAt: "2026-02-12 11:45", status: "submitted", isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
  { std: studentsA[3], sec: secA, submittedAt: "2026-02-12 14:00", status: "submitted", isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
  { std: studentsA[4], sec: secA, submittedAt: null,                status: "missing",  isLate: false, latePolicy: null, marks: null, remarks: null, isPublished: false },
]);

export const FACULTY_SUBMISSIONS: FacultySubmission[] = [
  ...fa1Subs,
  ...fa2Subs,
  ...fa3Subs,
  ...fa4Subs,
  ...fa5Subs,
];

// ─── Derived helpers ───────────────────────────────────────────────────────────

/** All week numbers that have at least one assessment */
export const ACTIVE_WEEKS: number[] = [
  ...new Set(FACULTY_ASSESSMENTS.map((a) => a.weekNumber)),
].sort((a, b) => a - b);

export const CURRENT_WEEK = 6;
