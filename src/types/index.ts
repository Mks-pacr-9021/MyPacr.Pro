export type Role = 'ADMIN' | 'STAFF' | 'STUDENT';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  avatarUrl?: string;
  phone?: string;
  departmentId?: string;
  departmentName?: string;
  createdAt: string;
  studentDetails?: Student;
  staffDetails?: Staff;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  headOfDepartment?: string;
  totalStudents?: number;
  totalFaculty?: number;
  createdAt?: string;
}

export interface Course {
  id: string;
  departmentId: string;
  departmentName?: string;
  name: string;
  code: string;
  degree: 'B.Tech' | 'M.Tech' | 'BCA' | 'MCA' | 'B.Sc' | 'MBA';
  durationYears: number;
  totalSemesters: number;
}

export interface AcademicYear {
  id: string;
  yearName: string; // e.g. "2024-2025"
  isCurrent: boolean;
  startDate: string;
  endDate: string;
}

export interface Batch {
  id: string;
  courseId: string;
  courseName?: string;
  academicYearId: string;
  batchName: string; // e.g. "2022-2026"
  startYear: number;
  endYear: number;
}

export interface Semester {
  id: string;
  courseId: string;
  semesterNumber: number;
  name: string; // e.g. "Semester 5"
  isCurrent: boolean;
}

export interface Section {
  id: string;
  semesterId: string;
  courseId: string;
  name: string; // "A", "B", "C"
  capacity: number;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  credits: number;
  semesterId: string;
  semesterNumber: number;
  departmentId: string;
  departmentName?: string;
  courseId: string;
  courseName?: string;
  type: 'THEORY' | 'PRACTICAL' | 'ELECTIVE' | 'LAB';
  assignedStaffId?: string;
  assignedStaffName?: string;
  syllabusOverview?: string;
}

export interface Staff {
  id: string;
  staffId: string; // e.g. "FAC-2024-001"
  userId: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  departmentId: string;
  departmentName: string;
  designation: 'Professor' | 'Associate Professor' | 'Assistant Professor' | 'Lecturer' | 'HOD' | 'Dean';
  qualification: string;
  joiningDate: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE';
  assignedSubjects?: string[]; // subject IDs
  assignedSections?: string[]; // section IDs
}

export interface Student {
  id: string;
  studentId: string; // e.g. "STU-2024-001"
  registerNumber: string; // e.g. "711721104001"
  userId: string;
  fullName: string;
  avatarUrl?: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  address: string;
  parentName: string;
  parentPhone: string;
  departmentId: string;
  departmentName: string;
  courseId: string;
  courseName: string;
  batchId: string;
  batchName: string;
  academicYear: string;
  semester: number;
  section: string;
  admissionDate: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'ALUMNI' | 'INACTIVE';
  cgpa: number;
  attendancePercentage?: number;
}

export interface TimetableSlot {
  id: string;
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  timeSlot?: string; // e.g. "09:00 AM - 10:00 AM"
  startTime: string; // "09:00"
  endTime: string; // "10:00"
  periodNumber?: number;
  departmentId: string;
  courseId: string;
  semester: number;
  section: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  staffId: string;
  staffName: string;
  roomNumber: string;
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LEAVE' | 'OD' | 'LATE';

export interface AttendanceSession {
  id: string;
  date: string; // YYYY-MM-DD
  departmentId: string;
  courseId: string;
  semester: number;
  section: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  staffId: string;
  staffName: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  studentRegisterNumber: string;
  studentName: string;
  status: AttendanceStatus;
  remarks?: string;
  subjectCode?: string;
  subjectName?: string;
  date?: string;
  periodNumber?: number;
  semester?: number;
  section?: string;
  staffName?: string;
  students?: any[];
}

export interface SubjectAttendanceSummary {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  totalClasses: number;
  attendedClasses: number;
  percentage: number;
  isShortage: boolean; // < 75%
  classesNeededFor75: number;
}

export interface Test {
  id: string;
  name: string; // e.g. "Internal Assessment 1"
  title?: string;
  type: 'CLASS_TEST' | 'INTERNAL_TEST' | 'MODEL_EXAM' | 'PRACTICAL_EXAM' | 'ASSIGNMENT_TEST';
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  departmentId: string;
  courseId: string;
  semester: number;
  section: string;
  date: string;
  testDate?: string;
  maxMarks: number;
  durationMinutes: number;
  staffId: string;
  staffName: string;
  status: 'UPCOMING' | 'COMPLETED' | 'EVALUATED' | 'PUBLISHED';
}

export interface TestMark {
  id: string;
  testId: string;
  studentId: string;
  studentRegisterNumber: string;
  studentName: string;
  marksObtained: number;
  percentage: number;
  grade: 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'RA';
  remarks?: string;
  maxMarks?: number;
  subjectName?: string;
  testTitle?: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  departmentId: string;
  courseId: string;
  semester: number;
  section: string;
  dueDate: string;
  maxMarks: number;
  maxPoints?: number;
  attachmentUrl?: string;
  attachmentName?: string;
  staffId: string;
  staffName: string;
  createdAt: string;
  submissionsCount?: number;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentRegisterNumber: string;
  studentName: string;
  submittedAt: string;
  fileUrl: string;
  fileName: string;
  fileSize?: string;
  status: 'PENDING' | 'SUBMITTED' | 'LATE' | 'EVALUATED' | 'GRADED';
  submissionNotes?: string;
  marksObtained?: number;
  feedback?: string;
  evaluatedBy?: string;
  evaluatedAt?: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  description?: string;
  type: 'PDF' | 'PPT' | 'DOC' | 'IMAGE' | 'NOTES' | 'VIDEO_LINK';
  fileType?: string;
  fileUrl: string;
  fileName?: string;
  fileSize?: string;
  externalLink?: string;
  departmentId: string;
  courseId: string;
  semester: number;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  uploadedByStaffId: string;
  uploadedByName: string;
  uploadedBy?: string;
  uploadDate?: string;
  createdAt: string;
  downloadCount: number;
}

export interface Company {
  id: string;
  name: string;
  logoUrl?: string;
  website: string;
  description: string;
  industry: string;
  contactPerson: string;
  contactEmail: string;
}

export interface PlacementDrive {
  id: string;
  companyId: string;
  companyName: string;
  companyLogo?: string;
  jobRole: string;
  location: string;
  packageLPA: string; // e.g. "8.5 LPA"
  jobType: 'Full-time' | 'Internship + PPO' | 'Internship';
  minCgpa: number;
  eligibleDepartments: string[];
  requiredSkills: string[];
  driveDate: string;
  applicationDeadline: string;
  deadline?: string;
  description?: string;
  status: 'OPEN' | 'ONGOING' | 'CLOSED' | 'COMPLETED';
  totalApplications?: number;
}

export interface PlacementApplication {
  id: string;
  driveId: string;
  placementDriveId?: string;
  companyName: string;
  jobRole: string;
  packageLPA: string;
  studentId: string;
  studentRegisterNumber: string;
  studentName: string;
  studentCgpa: number;
  cgpa?: number;
  studentDepartment: string;
  appliedDate: string;
  appliedAt?: string;
  resumeUrl?: string;
  status: 'APPLIED' | 'SHORTLISTED' | 'INTERVIEW' | 'SELECTED' | 'REJECTED';
  notes?: string;
}

export interface Internship {
  id: string;
  studentId: string;
  studentName: string;
  companyName: string;
  role: string;
  startDate: string;
  endDate: string;
  stipend: string;
  certificateUrl?: string;
  status: 'ONGOING' | 'COMPLETED' | 'VERIFIED';
  verifiedBy?: string;
}

export interface Certificate {
  id: string;
  certificateId: string; // e.g. "C360-CERT-2024-88421"
  type: 'BONAFIDE' | 'COURSE_COMPLETION' | 'ATTENDANCE' | 'PARTICIPATION' | 'INTERNSHIP' | 'MERIT';
  title: string;
  studentId: string;
  studentRegisterNumber: string;
  studentName: string;
  departmentName: string;
  courseName: string;
  issuedDate: string;
  academicYear: string;
  issuedBy?: string;
  qrCodeUrl?: string;
  purpose?: string;
  status: 'VALID' | 'REVOKED';
  metadata?: Record<string, any>;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  attachmentUrl?: string;
  attachmentName?: string;
  authorId: string;
  authorName: string;
  authorRole: Role;
  targetAudience: 'ALL' | 'STUDENTS' | 'STAFF' | 'DEPARTMENT_SPECIFIC';
  targetDepartmentId?: string;
  targetDepartmentName?: string;
  publishDate: string;
  expiryDate?: string;
  isImportant: boolean;
  priority?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'ATTENDANCE' | 'TEST' | 'ASSIGNMENT' | 'PLACEMENT' | 'MATERIAL' | 'ANNOUNCEMENT' | 'FEES';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  publisher?: string;
  edition?: string;
  totalCopies: number;
  availableCopies: number;
  shelfLocation: string;
  coverImage?: string;
}

export interface BookIssue {
  id: string;
  bookId: string;
  bookTitle: string;
  isbn: string;
  studentId: string;
  studentRegisterNumber: string;
  studentName: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  fineAmount: number;
  status: 'ISSUED' | 'RETURNED' | 'OVERDUE';
}

export interface FeeStructure {
  id: string;
  departmentId: string;
  courseId: string;
  semester: number;
  academicYear: string;
  tuitionFee: number;
  labFee: number;
  libraryFee: number;
  examFee: number;
  otherFee: number;
  totalFee: number;
  dueDate: string;
}

export interface StudentFeeRecord {
  id: string;
  studentId: string;
  studentRegisterNumber: string;
  studentName: string;
  semester: number;
  academicYear: string;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  status: 'PAID' | 'PARTIAL' | 'PENDING' | 'OVERDUE';
  lastPaymentDate?: string;
  dueDate?: string;
  transactionReference?: string;
  paidAt?: string;
}

export interface FeePayment {
  id: string;
  studentFeeRecordId: string;
  studentId: string;
  studentName: string;
  receiptNumber: string;
  amount: number;
  paymentMethod: 'ONLINE_UPI' | 'NET_BANKING' | 'CARD' | 'CASH' | 'DEMAND_DRAFT';
  transactionId: string;
  paidDate: string;
  collectedBy: string;
  status: 'SUCCESS' | 'FAILED' | 'REFUNDED';
}

export interface StudentAchievement {
  id: string;
  studentId: string;
  title: string;
  category: 'HACKATHON' | 'PROJECT' | 'WORKSHOP' | 'SPORTS' | 'CULTURAL' | 'RESEARCH';
  description: string;
  eventDate: string;
  organizer: string;
  awardPosition?: string; // e.g. "1st Place", "Runner Up", "Participant"
  certificateUrl?: string;
  isVerified: boolean;
  verifiedBy?: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: Role;
  action: string;
  entity: string;
  entityId: string;
  timestamp: string;
  ipAddress?: string;
  metadata?: Record<string, any>;
}

export interface SemesterResult {
  semester: number;
  gpa: number;
  cgpa: number;
  isPublished: boolean;
  publishedDate?: string;
  subjects: {
    subjectCode: string;
    subjectName: string;
    credits: number;
    internalMarks: number;
    externalMarks: number;
    totalMarks: number;
    grade: string;
    result: 'PASS' | 'FAIL';
  }[];
}
