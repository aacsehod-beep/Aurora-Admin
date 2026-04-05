import { Role, NavItem, AcademicYear, Term, School, Department, Program, User, AssessmentTemplate, TimetableEntry, TimeSlot, Subject, Section } from "./types";

// ─── Role Configuration ───────────────────────────────────────────────────────
export const ROLE_CONFIG: Record<Role, { label: string; color: string; bgColor: string }> = {
  admin: { label: "Admin", color: "text-red-700", bgColor: "bg-red-100" },
  dean: { label: "Dean", color: "text-purple-700", bgColor: "bg-purple-100" },
  hod: { label: "HOD", color: "text-blue-700", bgColor: "bg-blue-100" },
  faculty: { label: "Faculty", color: "text-green-700", bgColor: "bg-green-100" },
  student: { label: "Student", color: "text-orange-700", bgColor: "bg-orange-100" },
};

export const ROLE_DASHBOARDS: Record<Role, string> = {
  admin: "/dashboard/admin",
  dean: "/dashboard/dean",
  hod: "/dashboard/hod",
  faculty: "/dashboard/faculty",
  student: "/dashboard/student",
};

// ─── Navigation Items ─────────────────────────────────────────────────────────
export const NAV_ITEMS: NavItem[] = [
  // Admin
  { label: "Dashboard", href: "/dashboard/admin", icon: "LayoutDashboard", roles: ["admin"] },
  { label: "Schools", href: "/admin/schools", icon: "Building2", roles: ["admin"] },
  { label: "Departments", href: "/admin/departments", icon: "GitBranch", roles: ["admin"] },
  { label: "Programs", href: "/admin/programs", icon: "BookOpen", roles: ["admin"] },
  { label: "Sections", href: "/admin/sections", icon: "Layers", roles: ["admin"] },
  { label: "Subjects", href: "/admin/subjects", icon: "BookMarked", roles: ["admin"] },
  { label: "Users", href: "/admin/users", icon: "Users", roles: ["admin"] },
  { label: "Academic Years", href: "/admin/academic-years", icon: "CalendarDays", roles: ["admin"] },
  { label: "Terms", href: "/admin/terms", icon: "Calendar", roles: ["admin"] },
  { label: "Assessments", href: "/admin/assessments", icon: "ClipboardCheck", roles: ["admin"] },
  { label: "Reports", href: "/admin/reports", icon: "BarChart3", roles: ["admin"] },
  { label: "Gradebook", href: "/admin/gradebook", icon: "ClipboardList", roles: ["admin"] },
  { label: "Settings", href: "/admin/settings", icon: "Settings", roles: ["admin"] },

  // Dean
  { label: "Dashboard", href: "/dashboard/dean", icon: "LayoutDashboard", roles: ["dean"] },
  { label: "Analytics", href: "/dean/analytics", icon: "LineChart", roles: ["dean"] },
  { label: "Departments", href: "/dean/departments", icon: "GitBranch", roles: ["dean"] },
  { label: "Programs", href: "/dean/programs", icon: "BookOpen", roles: ["dean"] },
  { label: "Faculty", href: "/dean/faculty", icon: "UserSquare", roles: ["dean"] },
  { label: "Reports", href: "/dean/reports", icon: "BarChart3", roles: ["dean"] },

  // HOD
  { label: "Dashboard",   href: "/dashboard/hod",    icon: "LayoutDashboard", roles: ["hod"] },
  { label: "Subjects",    href: "/hod/subjects",     icon: "BookMarked",      roles: ["hod"] },
  { label: "Assessments", href: "/hod/assessments",  icon: "ClipboardCheck",  roles: ["hod"] },
  { label: "Monitoring",  href: "/hod/monitoring",   icon: "Activity",        roles: ["hod"] },
  { label: "Faculty",     href: "/hod/faculty",      icon: "Users2",          roles: ["hod"] },
  { label: "Reports",     href: "/hod/reports",      icon: "BarChart3",       roles: ["hod"] },
  { label: "Sections",    href: "/hod/sections",     icon: "Layers",          roles: ["hod"] },
  { label: "Timetable",   href: "/hod/timetable",    icon: "CalendarClock",   roles: ["hod"] },
  { label: "Gradebook",   href: "/hod/gradebook",    icon: "ClipboardList",   roles: ["hod"] },

  // Faculty
  { label: "Dashboard",   href: "/dashboard/faculty",    icon: "LayoutDashboard", roles: ["faculty"] },
  { label: "My Subjects", href: "/faculty/subjects",     icon: "BookMarked",      roles: ["faculty"] },
  { label: "Assessments", href: "/faculty/assessments",  icon: "ClipboardCheck",  roles: ["faculty"] },
  { label: "Submissions", href: "/faculty/submissions",  icon: "Upload",          roles: ["faculty"] },
  { label: "Evaluation",  href: "/faculty/evaluation",   icon: "PenLine",         roles: ["faculty"] },
  { label: "Gradebook",   href: "/faculty/gradebook",    icon: "ClipboardList",   roles: ["faculty"] },
  { label: "Timetable",   href: "/faculty/timetable",    icon: "CalendarClock",   roles: ["faculty"] },

  // Student
  { label: "Dashboard", href: "/dashboard/student", icon: "LayoutDashboard", roles: ["student"] },
  { label: "Timetable", href: "/student/timetable", icon: "CalendarClock", roles: ["student"] },
  { label: "Subjects", href: "/student/subjects", icon: "BookMarked", roles: ["student"] },
  { label: "Assessments", href: "/student/assessments", icon: "ClipboardCheck", roles: ["student"] },
  { label: "Submissions", href: "/student/submissions", icon: "Upload", roles: ["student"] },
  { label: "Grades", href: "/student/grades", icon: "Award", roles: ["student"] },
  { label: "Notifications", href: "/student/notifications", icon: "Bell", roles: ["student"] },
];

// ─── Mock Academic Data ───────────────────────────────────────────────────────
export const MOCK_SCHOOLS: School[] = [
  { id: "sch-1", name: "School of Engineering", code: "SOE", deanId: "usr-dean-1" },
  { id: "sch-2", name: "School of Commerce", code: "SOC", deanId: "usr-dean-2" },
  { id: "sch-3", name: "School of Sciences", code: "SOS", deanId: "usr-dean-3" },
];

export const MOCK_DEPARTMENTS: Department[] = [
  { id: "dept-1", schoolId: "sch-1", name: "Computer Science", code: "CSE", hodId: "usr-hod-1" },
  { id: "dept-2", schoolId: "sch-1", name: "Electronics & Communication", code: "ECE", hodId: "usr-hod-2" },
  { id: "dept-3", schoolId: "sch-1", name: "Mechanical Engineering", code: "ME", hodId: "usr-hod-3" },
  { id: "dept-4", schoolId: "sch-2", name: "Business Administration", code: "MBA", hodId: "usr-hod-4" },
  { id: "dept-5", schoolId: "sch-3", name: "Physics", code: "PHY", hodId: "usr-hod-5" },
];

export const MOCK_PROGRAMS: Program[] = [
  { id: "prog-1", departmentId: "dept-1", name: "B.Tech Computer Science", code: "BTCS", duration: 4, type: "undergraduate" },
  { id: "prog-2", departmentId: "dept-1", name: "M.Tech Computer Science", code: "MTCS", duration: 2, type: "postgraduate" },
  { id: "prog-3", departmentId: "dept-2", name: "B.Tech ECE", code: "BTECE", duration: 4, type: "undergraduate" },
  { id: "prog-4", departmentId: "dept-4", name: "MBA", code: "MBA", duration: 2, type: "postgraduate" },
];

export const MOCK_SUBJECTS: Subject[] = [
  { id: "sub-1", programId: "prog-1", name: "Data Structures", code: "CS201", credits: 4, type: "theory", semester: 3 },
  { id: "sub-2", programId: "prog-1", name: "Database Systems", code: "CS202", credits: 4, type: "theory", semester: 3 },
  { id: "sub-3", programId: "prog-1", name: "OS Lab", code: "CS203L", credits: 2, type: "lab", semester: 3 },
  { id: "sub-4", programId: "prog-1", name: "Computer Networks", code: "CS204", credits: 4, type: "theory", semester: 4 },
  { id: "sub-5", programId: "prog-1", name: "Software Engineering", code: "CS205", credits: 3, type: "theory", semester: 4 },
];

export const MOCK_SECTIONS: Section[] = [
  { id: "sec-1", programId: "prog-1", name: "A", year: 2, semester: 3, termId: "term-1", capacity: 60 },
  { id: "sec-2", programId: "prog-1", name: "B", year: 2, semester: 3, termId: "term-1", capacity: 60 },
  { id: "sec-3", programId: "prog-1", name: "C", year: 2, semester: 3, termId: "term-1", capacity: 60 },
];

export const MOCK_ACADEMIC_YEAR: AcademicYear = {
  id: "ay-2025-26",
  label: "2025–2026",
  startDate: "2025-07-01",
  endDate: "2026-06-30",
  isActive: true,
};

export const MOCK_TERMS: Term[] = [
  {
    id: "term-1",
    academicYearId: "ay-2025-26",
    label: "Term 1",
    termNumber: 1,
    startDate: "2025-07-01",
    endDate: "2025-11-30",
    status: "active",
    currentWeek: 6,
  },
  {
    id: "term-2",
    academicYearId: "ay-2025-26",
    label: "Term 2",
    termNumber: 2,
    startDate: "2026-01-01",
    endDate: "2026-05-31",
    status: "upcoming",
    currentWeek: 0,
  },
];

export const MOCK_TIME_SLOTS: TimeSlot[] = [
  { id: "ts-1", label: "08:00 – 09:00", startTime: "08:00", endTime: "09:00" },
  { id: "ts-2", label: "09:00 – 10:00", startTime: "09:00", endTime: "10:00" },
  { id: "ts-3", label: "10:15 – 11:15", startTime: "10:15", endTime: "11:15" },
  { id: "ts-4", label: "11:15 – 12:15", startTime: "11:15", endTime: "12:15" },
  { id: "ts-5", label: "13:15 – 14:15", startTime: "13:15", endTime: "14:15" },
  { id: "ts-6", label: "14:15 – 15:15", startTime: "14:15", endTime: "15:15" },
  { id: "ts-7", label: "15:30 – 16:30", startTime: "15:30", endTime: "16:30" },
];

export const MOCK_TIMETABLE: TimetableEntry[] = [
  { id: "tt-1", sectionId: "sec-1", subjectId: "sub-1", facultyId: "usr-fac-1", roomId: "rm-101", day: "Monday", timeSlotId: "ts-1", termId: "term-1" },
  { id: "tt-2", sectionId: "sec-1", subjectId: "sub-2", facultyId: "usr-fac-2", roomId: "rm-102", day: "Monday", timeSlotId: "ts-3", termId: "term-1" },
  { id: "tt-3", sectionId: "sec-1", subjectId: "sub-1", facultyId: "usr-fac-1", roomId: "rm-101", day: "Wednesday", timeSlotId: "ts-2", termId: "term-1" },
  { id: "tt-4", sectionId: "sec-1", subjectId: "sub-3", facultyId: "usr-fac-3", roomId: "lab-201", day: "Tuesday", timeSlotId: "ts-5", termId: "term-1" },
  { id: "tt-5", sectionId: "sec-1", subjectId: "sub-4", facultyId: "usr-fac-4", roomId: "rm-103", day: "Thursday", timeSlotId: "ts-1", termId: "term-1" },
  { id: "tt-6", sectionId: "sec-1", subjectId: "sub-5", facultyId: "usr-fac-5", roomId: "rm-104", day: "Friday", timeSlotId: "ts-4", termId: "term-1" },
];

export const MOCK_USERS: User[] = [
  { id: "usr-admin-1", name: "Dr. Admin User", email: "admin@university.edu", role: "admin" },
  { id: "usr-dean-1", name: "Prof. Sarah Mitchell", email: "dean.soe@university.edu", role: "dean", schoolId: "sch-1" },
  { id: "usr-hod-1", name: "Dr. Raj Kumar", email: "hod.cse@university.edu", role: "hod", departmentId: "dept-1" },
  { id: "usr-fac-1", name: "Dr. Anita Sharma", email: "anita.sharma@university.edu", role: "faculty", departmentId: "dept-1", employeeId: "FAC001" },
  { id: "usr-fac-2", name: "Prof. Mark Davis", email: "mark.davis@university.edu", role: "faculty", departmentId: "dept-1", employeeId: "FAC002" },
  { id: "usr-fac-3", name: "Dr. Priya Thomas", email: "priya.thomas@university.edu", role: "faculty", departmentId: "dept-1", employeeId: "FAC003" },
  { id: "usr-fac-4", name: "Dr. Alex Chen", email: "alex.chen@university.edu", role: "faculty", departmentId: "dept-1", employeeId: "FAC004" },
  { id: "usr-fac-5", name: "Prof. Lisa Johnson", email: "lisa.j@university.edu", role: "faculty", departmentId: "dept-1", employeeId: "FAC005" },
  { id: "usr-stu-1", name: "Arjun Patel", email: "arjun.p@student.university.edu", role: "student", programId: "prog-1", sectionId: "sec-1", enrollmentNo: "2024CS001" },
  { id: "usr-stu-2", name: "Meera Singh", email: "meera.s@student.university.edu", role: "student", programId: "prog-1", sectionId: "sec-1", enrollmentNo: "2024CS002" },
  { id: "usr-stu-3", name: "Rahul Verma", email: "rahul.v@student.university.edu", role: "student", programId: "prog-1", sectionId: "sec-1", enrollmentNo: "2024CS003" },
];

export const MOCK_ASSESSMENTS: AssessmentTemplate[] = [
  { id: "asmt-1", subjectId: "sub-1", termId: "term-1", weekNumber: 1, title: "Week 1 Quiz – Arrays", type: "quiz", maxMarks: 20, weightage: 5, dueDate: "2025-07-11", isPublished: true },
  { id: "asmt-2", subjectId: "sub-1", termId: "term-1", weekNumber: 2, title: "Week 2 Assignment – Linked Lists", type: "assignment", maxMarks: 30, weightage: 7, dueDate: "2025-07-18", isPublished: true },
  { id: "asmt-3", subjectId: "sub-1", termId: "term-1", weekNumber: 3, title: "Week 3 Quiz – Trees", type: "quiz", maxMarks: 20, weightage: 5, dueDate: "2025-07-25", isPublished: true },
  { id: "asmt-4", subjectId: "sub-1", termId: "term-1", weekNumber: 4, title: "Week 4 Lab – BST Implementation", type: "lab", maxMarks: 50, weightage: 10, dueDate: "2025-08-01", isPublished: true },
  { id: "asmt-5", subjectId: "sub-1", termId: "term-1", weekNumber: 5, title: "Week 5 Quiz – Graphs", type: "quiz", maxMarks: 20, weightage: 5, dueDate: "2025-08-08", isPublished: true },
  { id: "asmt-6", subjectId: "sub-1", termId: "term-1", weekNumber: 6, title: "Week 6 Assignment – Sorting Algorithms", type: "assignment", maxMarks: 30, weightage: 7, dueDate: "2025-08-15", isPublished: false },
];

export const WEEK_LABELS = Array.from({ length: 10 }, (_, i) => ({
  weekNumber: i + 1,
  label: `Week ${i + 1}`,
  isAssessmentWeek: i === 9,
}));

export const GRADE_SCALE = [
  { grade: "O", label: "Outstanding", minPercent: 90, gp: 10 },
  { grade: "A+", label: "Excellent", minPercent: 80, gp: 9 },
  { grade: "A", label: "Very Good", minPercent: 70, gp: 8 },
  { grade: "B+", label: "Good", minPercent: 60, gp: 7 },
  { grade: "B", label: "Above Average", minPercent: 55, gp: 6 },
  { grade: "C", label: "Average", minPercent: 50, gp: 5 },
  { grade: "P", label: "Pass", minPercent: 45, gp: 4 },
  { grade: "F", label: "Fail", minPercent: 0, gp: 0 },
];
