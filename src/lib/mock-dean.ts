// Mock data for Dean analytics module

export interface DeptPerf {
  id: string;
  name: string;
  shortName: string;
  studentCount: number;
  facultyCount: number;
  avgScore: number;
  passRate: number;
  submissionRate: number;
  weakStudentCount: number;
  color: string;
}

export const DEPT_PERF: DeptPerf[] = [
  { id: "d1", name: "Computer Science & Engineering", shortName: "CSE", studentCount: 340, facultyCount: 22, avgScore: 74, passRate: 92, submissionRate: 96, weakStudentCount: 12, color: "#6366f1" },
  { id: "d2", name: "Electronics & Communication", shortName: "ECE", studentCount: 290, facultyCount: 18, avgScore: 71, passRate: 88, submissionRate: 91, weakStudentCount: 18, color: "#10b981" },
  { id: "d3", name: "Mechanical Engineering", shortName: "ME",  studentCount: 255, facultyCount: 16, avgScore: 68, passRate: 84, submissionRate: 88, weakStudentCount: 24, color: "#f59e0b" },
  { id: "d4", name: "Civil Engineering", shortName: "CE",  studentCount: 210, facultyCount: 14, avgScore: 66, passRate: 82, submissionRate: 85, weakStudentCount: 28, color: "#ef4444" },
  { id: "d5", name: "Information Technology", shortName: "IT",  studentCount: 305, facultyCount: 20, avgScore: 73, passRate: 90, submissionRate: 94, weakStudentCount: 15, color: "#8b5cf6" },
];

// ─── Grade Distributions (per dept) ─────────────────────────────────────────
export interface GradeDistRow {
  deptId: string;
  deptName: string;
  O: number; "A+": number; A: number; "B+": number;
  B: number; C: number; P: number; F: number;
}

export const GRADE_DIST: GradeDistRow[] = [
  { deptId: "d1", deptName: "CSE", O: 42, "A+": 61, A: 80, "B+": 72, B: 52, C: 22, P: 8,  F: 3  },
  { deptId: "d2", deptName: "ECE", O: 28, "A+": 48, A: 65, "B+": 75, B: 45, C: 18, P: 7,  F: 4  },
  { deptId: "d3", deptName: "ME",  O: 18, "A+": 38, A: 55, "B+": 68, B: 48, C: 18, P: 8,  F: 2  },
  { deptId: "d4", deptName: "CE",  O: 14, "A+": 30, A: 48, "B+": 60, B: 35, C: 14, P: 7,  F: 2  },
  { deptId: "d5", deptName: "IT",  O: 36, "A+": 55, A: 76, "B+": 70, B: 44, C: 16, P: 6,  F: 2  },
];

export const GRADE_COLORS: Record<string, string> = {
  "O":   "#6366f1",
  "A+":  "#10b981",
  "A":   "#3b82f6",
  "B+":  "#f59e0b",
  "B":   "#8b5cf6",
  "C":   "#ec4899",
  "P":   "#64748b",
  "F":   "#ef4444",
};

// ─── Subject Performance ─────────────────────────────────────────────────────
export interface SubjectPerf {
  id: string;
  code: string;
  name: string;
  dept: string;
  avgScore: number;
  passRate: number;
  submissionRate: number;
  enrolledCount: number;
}

export const SUBJECT_PERF: SubjectPerf[] = [
  { id: "s1",  code: "CS301", name: "Data Structures",          dept: "CSE", avgScore: 78, passRate: 94, submissionRate: 98, enrolledCount: 120 },
  { id: "s2",  code: "CS302", name: "Database Management",      dept: "CSE", avgScore: 82, passRate: 96, submissionRate: 97, enrolledCount: 118 },
  { id: "s3",  code: "CS303", name: "Computer Networks",        dept: "CSE", avgScore: 71, passRate: 88, submissionRate: 95, enrolledCount: 115 },
  { id: "s4",  code: "CS304", name: "Software Engineering",     dept: "CSE", avgScore: 85, passRate: 97, submissionRate: 99, enrolledCount: 110 },
  { id: "s5",  code: "CS305", name: "Operating Systems",        dept: "CSE", avgScore: 76, passRate: 91, submissionRate: 96, enrolledCount: 122 },
  { id: "s6",  code: "EC301", name: "Digital Electronics",      dept: "ECE", avgScore: 73, passRate: 89, submissionRate: 93, enrolledCount: 98  },
  { id: "s7",  code: "EC302", name: "Signal Processing",        dept: "ECE", avgScore: 68, passRate: 84, submissionRate: 90, enrolledCount: 95  },
  { id: "s8",  code: "ME301", name: "Thermodynamics",           dept: "ME",  avgScore: 65, passRate: 80, submissionRate: 87, enrolledCount: 88  },
  { id: "s9",  code: "ME302", name: "Fluid Mechanics",          dept: "ME",  avgScore: 62, passRate: 77, submissionRate: 85, enrolledCount: 85  },
  { id: "s10", code: "IT301", name: "Web Technologies",         dept: "IT",  avgScore: 80, passRate: 93, submissionRate: 97, enrolledCount: 105 },
  { id: "s11", code: "IT302", name: "Machine Learning",         dept: "IT",  avgScore: 74, passRate: 89, submissionRate: 94, enrolledCount: 100 },
  { id: "s12", code: "CE301", name: "Structural Analysis",      dept: "CE",  avgScore: 64, passRate: 79, submissionRate: 84, enrolledCount: 76  },
];

// ─── Faculty Performance ─────────────────────────────────────────────────────
export interface FacultyPerf {
  id: string;
  name: string;
  dept: string;
  designation: string;
  completionRate: number;  // % assessments marked
  avgDelayDays: number;    // avg days late in submission
  assessmentsCreated: number;
  assessmentsGraded: number;
  studentsHandled: number;
  status: "excellent" | "good" | "average" | "poor";
}

export const FACULTY_PERF: FacultyPerf[] = [
  { id: "f1",  name: "Dr. Anita Roy",      dept: "CSE", designation: "Professor",       completionRate: 98, avgDelayDays: 0.5, assessmentsCreated: 12, assessmentsGraded: 12, studentsHandled: 120, status: "excellent" },
  { id: "f2",  name: "Dr. Rakesh Sharma",  dept: "CSE", designation: "Assoc. Professor", completionRate: 95, avgDelayDays: 1.2, assessmentsCreated: 10, assessmentsGraded: 10, studentsHandled: 115, status: "excellent" },
  { id: "f3",  name: "Mr. Sunil Kumar",    dept: "CSE", designation: "Asst. Professor", completionRate: 88, avgDelayDays: 2.1, assessmentsCreated: 8,  assessmentsGraded: 7,  studentsHandled: 110, status: "good"      },
  { id: "f4",  name: "Dr. Priya Nair",     dept: "ECE", designation: "Professor",       completionRate: 92, avgDelayDays: 1.5, assessmentsCreated: 11, assessmentsGraded: 10, studentsHandled: 98,  status: "excellent" },
  { id: "f5",  name: "Ms. Kavitha Menon",  dept: "ECE", designation: "Asst. Professor", completionRate: 78, avgDelayDays: 3.8, assessmentsCreated: 9,  assessmentsGraded: 7,  studentsHandled: 95,  status: "average"   },
  { id: "f6",  name: "Dr. James Mathew",   dept: "ME",  designation: "Professor",       completionRate: 85, avgDelayDays: 2.5, assessmentsCreated: 10, assessmentsGraded: 9,  studentsHandled: 88,  status: "good"      },
  { id: "f7",  name: "Mr. Anil Verma",     dept: "ME",  designation: "Asst. Professor", completionRate: 62, avgDelayDays: 6.2, assessmentsCreated: 8,  assessmentsGraded: 5,  studentsHandled: 85,  status: "poor"      },
  { id: "f8",  name: "Dr. Sunita Pillai",  dept: "IT",  designation: "Assoc. Professor", completionRate: 96, avgDelayDays: 0.8, assessmentsCreated: 12, assessmentsGraded: 12, studentsHandled: 105, status: "excellent" },
  { id: "f9",  name: "Mr. Deepak Joshi",   dept: "IT",  designation: "Asst. Professor", completionRate: 90, avgDelayDays: 1.8, assessmentsCreated: 9,  assessmentsGraded: 8,  studentsHandled: 100, status: "good"      },
  { id: "f10", name: "Dr. Lalitha Devi",   dept: "CE",  designation: "Professor",       completionRate: 82, avgDelayDays: 2.8, assessmentsCreated: 10, assessmentsGraded: 8,  studentsHandled: 76,  status: "good"      },
];

// ─── Weekly Submission Trends ────────────────────────────────────────────────
export interface WeeklyTrend {
  week: string;
  cse: number;
  ece: number;
  me: number;
  ce: number;
  it: number;
}

export const WEEKLY_TRENDS: WeeklyTrend[] = [
  { week: "Wk 1",  cse: 65, ece: 58, me: 52, ce: 48, it: 62 },
  { week: "Wk 2",  cse: 72, ece: 65, me: 60, ce: 55, it: 70 },
  { week: "Wk 3",  cse: 80, ece: 74, me: 68, ce: 62, it: 78 },
  { week: "Wk 4",  cse: 85, ece: 78, me: 72, ce: 65, it: 82 },
  { week: "Wk 5",  cse: 88, ece: 82, me: 76, ce: 70, it: 86 },
  { week: "Wk 6",  cse: 91, ece: 85, me: 79, ce: 74, it: 89 },
  { week: "Wk 7",  cse: 93, ece: 88, me: 82, ce: 78, it: 91 },
  { week: "Wk 8",  cse: 95, ece: 90, me: 85, ce: 80, it: 93 },
  { week: "Wk 9",  cse: 96, ece: 91, me: 87, ce: 82, it: 95 },
  { week: "Wk 10", cse: 96, ece: 91, me: 88, ce: 85, it: 94 },
];

// ─── Weak Students ───────────────────────────────────────────────────────────
export interface WeakStudent {
  id: string;
  name: string;
  rollNo: string;
  dept: string;
  year: number;
  avgScore: number;
  failedSubjects: number;
  riskLevel: "critical" | "high" | "moderate";
}

export const WEAK_STUDENTS: WeakStudent[] = [
  { id: "w1",  name: "Rajan Pillai",    rollNo: "21CSE047", dept: "CSE", year: 3, avgScore: 32, failedSubjects: 3, riskLevel: "critical" },
  { id: "w2",  name: "Meena Thomas",    rollNo: "21ECE028", dept: "ECE", year: 3, avgScore: 38, failedSubjects: 2, riskLevel: "critical" },
  { id: "w3",  name: "Arjun Nair",      rollNo: "22ME015",  dept: "ME",  year: 2, avgScore: 41, failedSubjects: 2, riskLevel: "high"     },
  { id: "w4",  name: "Divya Krishna",   rollNo: "22CE033",  dept: "CE",  year: 2, avgScore: 43, failedSubjects: 1, riskLevel: "high"     },
  { id: "w5",  name: "Felix Jose",      rollNo: "21CSE062", dept: "CSE", year: 3, avgScore: 44, failedSubjects: 1, riskLevel: "high"     },
  { id: "w6",  name: "Preethi Kumar",   rollNo: "23IT011",  dept: "IT",  year: 1, avgScore: 45, failedSubjects: 1, riskLevel: "high"     },
  { id: "w7",  name: "Suresh Babu",     rollNo: "22ECE019", dept: "ECE", year: 2, avgScore: 46, failedSubjects: 1, riskLevel: "moderate" },
  { id: "w8",  name: "Anupama Raj",     rollNo: "22ME041",  dept: "ME",  year: 2, avgScore: 47, failedSubjects: 1, riskLevel: "moderate" },
  { id: "w9",  name: "George Philip",   rollNo: "23CSE055", dept: "CSE", year: 1, avgScore: 47, failedSubjects: 0, riskLevel: "moderate" },
  { id: "w10", name: "Nithya Sivan",    rollNo: "22CE018",  dept: "CE",  year: 2, avgScore: 48, failedSubjects: 1, riskLevel: "moderate" },
  { id: "w11", name: "Rahul Das",       rollNo: "21IT037",  dept: "IT",  year: 3, avgScore: 48, failedSubjects: 0, riskLevel: "moderate" },
  { id: "w12", name: "Sindhu Menon",    rollNo: "23ECE044", dept: "ECE", year: 1, avgScore: 49, failedSubjects: 0, riskLevel: "moderate" },
];
