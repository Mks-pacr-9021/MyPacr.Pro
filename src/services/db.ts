import {
  Department,
  Course,
  AcademicYear,
  Subject,
  Staff,
  Student,
  TimetableSlot,
  AttendanceStatus,
  AttendanceSession,
  AttendanceRecord,
  SubjectAttendanceSummary,
  Test,
  TestMark,
  Assignment,
  AssignmentSubmission,
  StudyMaterial,
  Company,
  PlacementDrive,
  PlacementApplication,
  Internship,
  Certificate,
  Announcement,
  NotificationItem,
  Book,
  BookIssue,
  StudentFeeRecord,
  FeePayment,
  StudentAchievement,
  AuditLog,
  Role,
} from '../types';
import {
  SEED_DEPARTMENTS,
  SEED_COURSES,
  SEED_ACADEMIC_YEARS,
  SEED_STAFF,
  SEED_SUBJECTS,
  SEED_STUDENTS,
  SEED_TIMETABLE,
  SEED_ATTENDANCE_SESSIONS,
  SEED_ATTENDANCE_RECORDS,
  SEED_TESTS,
  SEED_TEST_MARKS,
  SEED_ASSIGNMENTS,
  SEED_ASSIGNMENT_SUBMISSIONS,
  SEED_STUDY_MATERIALS,
  SEED_COMPANIES,
  SEED_PLACEMENT_DRIVES,
  SEED_PLACEMENT_APPLICATIONS,
  SEED_INTERNSHIPS,
  SEED_CERTIFICATES,
  SEED_ANNOUNCEMENTS,
  SEED_NOTIFICATIONS,
  SEED_BOOKS,
  SEED_BOOK_ISSUES,
  SEED_STUDENT_FEES,
  SEED_FEE_PAYMENTS,
  SEED_ACHIEVEMENTS,
  SEED_AUDIT_LOGS,
} from './seedData';
import { supabase, isSupabaseConfigured } from './supabase';

const STORAGE_KEY_PREFIX = 'campus360_data_v1_';

function getStored<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFIX + key);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse stored ERP data', e);
  }
  return defaultValue;
}

function setStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to persist ERP data', e);
  }
}

// In-Memory & LocalStorage Reactive Store
class ERPDatabase {
  private departments: Department[] = getStored('departments', SEED_DEPARTMENTS);
  private courses: Course[] = getStored('courses', SEED_COURSES);
  private academicYears: AcademicYear[] = getStored('academicYears', SEED_ACADEMIC_YEARS);
  private staff: Staff[] = getStored('staff', SEED_STAFF);
  private subjects: Subject[] = getStored('subjects', SEED_SUBJECTS);
  private students: Student[] = getStored('students', SEED_STUDENTS);
  private timetable: TimetableSlot[] = getStored('timetable', SEED_TIMETABLE);
  private attendanceSessions: AttendanceSession[] = getStored('attendanceSessions', SEED_ATTENDANCE_SESSIONS);
  private attendanceRecords: AttendanceRecord[] = getStored('attendanceRecords', SEED_ATTENDANCE_RECORDS);
  private tests: Test[] = getStored('tests', SEED_TESTS);
  private testMarks: TestMark[] = getStored('testMarks', SEED_TEST_MARKS);
  private assignments: Assignment[] = getStored('assignments', SEED_ASSIGNMENTS);
  private assignmentSubmissions: AssignmentSubmission[] = getStored('assignmentSubmissions', SEED_ASSIGNMENT_SUBMISSIONS);
  private studyMaterials: StudyMaterial[] = getStored('studyMaterials', SEED_STUDY_MATERIALS);
  private companies: Company[] = getStored('companies', SEED_COMPANIES);
  private placementDrives: PlacementDrive[] = getStored('placementDrives', SEED_PLACEMENT_DRIVES);
  private placementApplications: PlacementApplication[] = getStored('placementApplications', SEED_PLACEMENT_APPLICATIONS);
  private internships: Internship[] = getStored('internships', SEED_INTERNSHIPS);
  private certificates: Certificate[] = getStored('certificates', SEED_CERTIFICATES);
  private announcements: Announcement[] = getStored('announcements', SEED_ANNOUNCEMENTS);
  private notifications: NotificationItem[] = getStored('notifications', SEED_NOTIFICATIONS);
  private books: Book[] = getStored('books', SEED_BOOKS);
  private bookIssues: BookIssue[] = getStored('bookIssues', SEED_BOOK_ISSUES);
  private studentFees: StudentFeeRecord[] = getStored('studentFees', SEED_STUDENT_FEES);
  private feePayments: FeePayment[] = getStored('feePayments', SEED_FEE_PAYMENTS);
  private achievements: StudentAchievement[] = getStored('achievements', SEED_ACHIEVEMENTS);
  private auditLogs: AuditLog[] = getStored('auditLogs', SEED_AUDIT_LOGS);

  private listeners: Set<() => void> = new Set();

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public resetToDefaultSeed() {
    localStorage.clear();
    this.departments = [...SEED_DEPARTMENTS];
    this.courses = [...SEED_COURSES];
    this.academicYears = [...SEED_ACADEMIC_YEARS];
    this.staff = [...SEED_STAFF];
    this.subjects = [...SEED_SUBJECTS];
    this.students = [...SEED_STUDENTS];
    this.timetable = [...SEED_TIMETABLE];
    this.attendanceSessions = [...SEED_ATTENDANCE_SESSIONS];
    this.attendanceRecords = [...SEED_ATTENDANCE_RECORDS];
    this.tests = [...SEED_TESTS];
    this.testMarks = [...SEED_TEST_MARKS];
    this.assignments = [...SEED_ASSIGNMENTS];
    this.assignmentSubmissions = [...SEED_ASSIGNMENT_SUBMISSIONS];
    this.studyMaterials = [...SEED_STUDY_MATERIALS];
    this.companies = [...SEED_COMPANIES];
    this.placementDrives = [...SEED_PLACEMENT_DRIVES];
    this.placementApplications = [...SEED_PLACEMENT_APPLICATIONS];
    this.internships = [...SEED_INTERNSHIPS];
    this.certificates = [...SEED_CERTIFICATES];
    this.announcements = [...SEED_ANNOUNCEMENTS];
    this.notifications = [...SEED_NOTIFICATIONS];
    this.books = [...SEED_BOOKS];
    this.bookIssues = [...SEED_BOOK_ISSUES];
    this.studentFees = [...SEED_STUDENT_FEES];
    this.feePayments = [...SEED_FEE_PAYMENTS];
    this.achievements = [...SEED_ACHIEVEMENTS];
    this.auditLogs = [...SEED_AUDIT_LOGS];

    this.persistAll();
    this.notify();
  }

  private persistAll() {
    setStored('departments', this.departments);
    setStored('courses', this.courses);
    setStored('academicYears', this.academicYears);
    setStored('staff', this.staff);
    setStored('subjects', this.subjects);
    setStored('students', this.students);
    setStored('timetable', this.timetable);
    setStored('attendanceSessions', this.attendanceSessions);
    setStored('attendanceRecords', this.attendanceRecords);
    setStored('tests', this.tests);
    setStored('testMarks', this.testMarks);
    setStored('assignments', this.assignments);
    setStored('assignmentSubmissions', this.assignmentSubmissions);
    setStored('studyMaterials', this.studyMaterials);
    setStored('companies', this.companies);
    setStored('placementDrives', this.placementDrives);
    setStored('placementApplications', this.placementApplications);
    setStored('internships', this.internships);
    setStored('certificates', this.certificates);
    setStored('announcements', this.announcements);
    setStored('notifications', this.notifications);
    setStored('books', this.books);
    setStored('bookIssues', this.bookIssues);
    setStored('studentFees', this.studentFees);
    setStored('feePayments', this.feePayments);
    setStored('achievements', this.achievements);
    setStored('auditLogs', this.auditLogs);
  }

  // --- AUDIT LOGGING ---
  public logAction(
    user: { id: string; name: string; role: Role },
    action: string,
    entity: string,
    entityId: string,
    metadata?: Record<string, any>
  ) {
    const log: AuditLog = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action,
      entity,
      entityId,
      timestamp: new Date().toISOString(),
      metadata,
    };
    this.auditLogs.unshift(log);
    setStored('auditLogs', this.auditLogs);
    this.notify();
  }

  public getAuditLogs(): AuditLog[] {
    return [...this.auditLogs];
  }

  // --- STUDENTS ---
  public getStudents(filters?: {
    departmentId?: string;
    courseId?: string;
    semester?: number;
    section?: string;
    search?: string;
    status?: string;
  }): Student[] {
    return this.students.filter((s) => {
      if (filters?.departmentId && s.departmentId !== filters.departmentId) return false;
      if (filters?.courseId && s.courseId !== filters.courseId) return false;
      if (filters?.semester && s.semester !== Number(filters.semester)) return false;
      if (filters?.section && s.section !== filters.section) return false;
      if (filters?.status && s.status !== filters.status) return false;
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        return (
          s.fullName.toLowerCase().includes(q) ||
          s.registerNumber.toLowerCase().includes(q) ||
          s.studentId.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }

  public getStudentById(id: string): Student | undefined {
    return this.students.find((s) => s.id === id || s.userId === id);
  }

  public getStudentByRegisterNumber(regNo: string): Student | undefined {
    return this.students.find((s) => s.registerNumber === regNo);
  }

  public addStudent(studentData: Omit<Student, 'id' | 'studentId'>, actor: { id: string; name: string; role: Role }): Student {
    const newId = `stu-${Date.now().toString(36)}`;
    const studentId = `STU-2024-${(this.students.length + 1).toString().padStart(3, '0')}`;
    const newStudent: Student = {
      ...studentData,
      id: newId,
      studentId,
    };
    this.students.unshift(newStudent);
    setStored('students', this.students);
    this.logAction(actor, 'CREATE_STUDENT', 'Student', newStudent.id, {
      name: newStudent.fullName,
      registerNumber: newStudent.registerNumber,
      department: newStudent.departmentName,
    });
    this.notify();
    return newStudent;
  }

  public updateStudent(id: string, updates: Partial<Student>, actor: { id: string; name: string; role: Role }): Student {
    const idx = this.students.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Student not found');
    this.students[idx] = { ...this.students[idx], ...updates };
    setStored('students', this.students);
    this.logAction(actor, 'UPDATE_STUDENT', 'Student', id, { updates });
    this.notify();
    return this.students[idx];
  }

  public deleteStudent(id: string, actor: { id: string; name: string; role: Role }): boolean {
    const student = this.students.find((s) => s.id === id);
    if (!student) return false;
    this.students = this.students.filter((s) => s.id !== id);
    setStored('students', this.students);
    this.logAction(actor, 'DELETE_STUDENT', 'Student', id, { name: student.fullName });
    this.notify();
    return true;
  }

  // --- STAFF ---
  public getStaff(filters?: { departmentId?: string; search?: string; status?: string }): Staff[] {
    return this.staff.filter((st) => {
      if (filters?.departmentId && st.departmentId !== filters.departmentId) return false;
      if (filters?.status && st.status !== filters.status) return false;
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        return (
          st.name.toLowerCase().includes(q) ||
          st.staffId.toLowerCase().includes(q) ||
          st.email.toLowerCase().includes(q) ||
          st.designation.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }

  public getStaffById(id: string): Staff | undefined {
    return this.staff.find((st) => st.id === id || st.userId === id);
  }

  public addStaff(staffData: Omit<Staff, 'id' | 'staffId'>, actor: { id: string; name: string; role: Role }): Staff {
    const newId = `staff-${Date.now().toString(36)}`;
    const staffId = `FAC-${staffData.departmentName.split(' ')[0].toUpperCase()}-${(this.staff.length + 1).toString().padStart(3, '0')}`;
    const newStaff: Staff = {
      ...staffData,
      id: newId,
      staffId,
    };
    this.staff.unshift(newStaff);
    setStored('staff', this.staff);
    this.logAction(actor, 'CREATE_STAFF', 'Staff', newStaff.id, { name: newStaff.name, email: newStaff.email });
    this.notify();
    return newStaff;
  }

  public updateStaff(id: string, updates: Partial<Staff>, actor: { id: string; name: string; role: Role }): Staff {
    const idx = this.staff.findIndex((st) => st.id === id);
    if (idx === -1) throw new Error('Staff not found');
    this.staff[idx] = { ...this.staff[idx], ...updates };
    setStored('staff', this.staff);
    this.logAction(actor, 'UPDATE_STAFF', 'Staff', id, { updates });
    this.notify();
    return this.staff[idx];
  }

  public deleteStaff(id: string, actor: { id: string; name: string; role: Role }): boolean {
    const st = this.staff.find((s) => s.id === id);
    if (!st) return false;
    this.staff = this.staff.filter((s) => s.id !== id);
    setStored('staff', this.staff);
    this.logAction(actor, 'DELETE_STAFF', 'Staff', id, { name: st.name });
    this.notify();
    return true;
  }

  // --- ACADEMICS (Departments, Courses, Subjects) ---
  public getDepartments(): Department[] {
    return [...this.departments];
  }

  public addDepartment(dept: Omit<Department, 'id'>, actor: { id: string; name: string; role: Role }): Department {
    const newDept: Department = { ...dept, id: `dept-${Date.now().toString(36)}`, createdAt: new Date().toISOString() };
    this.departments.push(newDept);
    setStored('departments', this.departments);
    this.logAction(actor, 'CREATE_DEPARTMENT', 'Department', newDept.id, { name: newDept.name });
    this.notify();
    return newDept;
  }

  public getCourses(deptId?: string): Course[] {
    if (deptId) return this.courses.filter((c) => c.departmentId === deptId);
    return [...this.courses];
  }

  public addCourse(course: Omit<Course, 'id'>, actor: { id: string; name: string; role: Role }): Course {
    const newCourse: Course = { ...course, id: `course-${Date.now().toString(36)}` };
    this.courses.push(newCourse);
    setStored('courses', this.courses);
    this.logAction(actor, 'CREATE_COURSE', 'Course', newCourse.id, { name: newCourse.name });
    this.notify();
    return newCourse;
  }

  public getSubjects(filters?: { departmentId?: string; courseId?: string; semester?: number; staffId?: string }): Subject[] {
    return this.subjects.filter((s) => {
      if (filters?.departmentId && s.departmentId !== filters.departmentId) return false;
      if (filters?.courseId && s.courseId !== filters.courseId) return false;
      if (filters?.semester && s.semesterNumber !== Number(filters.semester)) return false;
      if (filters?.staffId && s.assignedStaffId !== filters.staffId) return false;
      return true;
    });
  }

  public addSubject(subject: Omit<Subject, 'id'>, actor: { id: string; name: string; role: Role }): Subject {
    const newSub: Subject = { ...subject, id: `sub-${Date.now().toString(36)}` };
    this.subjects.push(newSub);
    setStored('subjects', this.subjects);
    this.logAction(actor, 'CREATE_SUBJECT', 'Subject', newSub.id, { code: newSub.code, name: newSub.name });
    this.notify();
    return newSub;
  }

  public updateSubject(id: string, updates: Partial<Subject>, actor: { id: string; name: string; role: Role }): Subject {
    const idx = this.subjects.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Subject not found');
    this.subjects[idx] = { ...this.subjects[idx], ...updates };
    setStored('subjects', this.subjects);
    this.logAction(actor, 'UPDATE_SUBJECT', 'Subject', id, { updates });
    this.notify();
    return this.subjects[idx];
  }

  // --- TIMETABLE ---
  public getTimetable(filters?: {
    departmentId?: string;
    semester?: number;
    section?: string;
    staffId?: string;
    roomNumber?: string;
    dayOfWeek?: string;
  }): TimetableSlot[] {
    return this.timetable.filter((t) => {
      if (filters?.departmentId && t.departmentId !== filters.departmentId) return false;
      if (filters?.semester && t.semester !== Number(filters.semester)) return false;
      if (filters?.section && t.section !== filters.section) return false;
      if (filters?.staffId && t.staffId !== filters.staffId) return false;
      if (filters?.roomNumber && t.roomNumber !== filters.roomNumber) return false;
      if (filters?.dayOfWeek && t.dayOfWeek.toUpperCase() !== filters.dayOfWeek.toUpperCase()) return false;
      return true;
    });
  }

  public getTimetableSlots(filters?: any): TimetableSlot[] {
    return this.getTimetable(filters);
  }

  public addTimetableSlot(slot: any, actor?: { id: string; name: string; role: Role }): TimetableSlot {
    const act = actor || { id: 'admin', name: 'Administrator', role: 'ADMIN' as Role };
    const dayMap: Record<string, any> = {
      MONDAY: 'Monday',
      TUESDAY: 'Tuesday',
      WEDNESDAY: 'Wednesday',
      THURSDAY: 'Thursday',
      FRIDAY: 'Friday',
      SATURDAY: 'Saturday',
    };
    const normalizedDay = dayMap[slot.dayOfWeek?.toUpperCase()] || slot.dayOfWeek || 'Monday';
    const newSlot: TimetableSlot = { ...slot, dayOfWeek: normalizedDay, id: `tt-${Date.now().toString(36)}` };
    this.timetable.push(newSlot);
    setStored('timetable', this.timetable);
    this.logAction(act, 'CREATE_TIMETABLE_SLOT', 'TimetableSlot', newSlot.id, { subject: newSlot.subjectCode, day: newSlot.dayOfWeek });
    this.notify();
    return newSlot;
  }

  public deleteTimetableSlot(id: string, actor: { id: string; name: string; role: Role }): boolean {
    this.timetable = this.timetable.filter((t) => t.id !== id);
    setStored('timetable', this.timetable);
    this.logAction(actor, 'DELETE_TIMETABLE_SLOT', 'TimetableSlot', id);
    this.notify();
    return true;
  }

  // --- ATTENDANCE ---
  public getAttendanceSessions(filters?: {
    departmentId?: string;
    courseId?: string;
    semester?: number;
    section?: string;
    subjectId?: string;
    staffId?: string;
    date?: string;
  }): AttendanceSession[] {
    return this.attendanceSessions.filter((s) => {
      if (filters?.departmentId && s.departmentId !== filters.departmentId) return false;
      if (filters?.semester && s.semester !== Number(filters.semester)) return false;
      if (filters?.section && s.section !== filters.section) return false;
      if (filters?.subjectId && s.subjectId !== filters.subjectId) return false;
      if (filters?.staffId && s.staffId !== filters.staffId) return false;
      if (filters?.date && s.date !== filters.date) return false;
      return true;
    });
  }

  public getAttendanceRecords(sessionId?: string): AttendanceRecord[] {
    if (sessionId) return this.attendanceRecords.filter((r) => r.sessionId === sessionId);
    return [...this.attendanceRecords];
  }

  public getStudentAttendanceRecords(studentId: string): AttendanceRecord[] {
    return this.attendanceRecords.filter((r) => r.studentId === studentId);
  }

  public getStudentAttendanceSummary(studentId: string): {
    overallPercentage: number;
    totalClasses: number;
    attendedClasses: number;
    subjects: SubjectAttendanceSummary[];
  } {
    const student = this.students.find((s) => s.id === studentId);
    if (!student) return { overallPercentage: 0, totalClasses: 0, attendedClasses: 0, subjects: [] };

    const deptSubjects = this.subjects.filter((sub) => sub.semesterNumber === student.semester && sub.departmentId === student.departmentId);
    const records = this.attendanceRecords.filter((r) => r.studentId === studentId);

    const subjectMap = new Map<string, { total: number; present: number }>();
    deptSubjects.forEach((sub) => {
      subjectMap.set(sub.id, { total: 0, present: 0 });
    });

    records.forEach((rec) => {
      const session = this.attendanceSessions.find((s) => s.id === rec.sessionId);
      if (session) {
        const curr = subjectMap.get(session.subjectId) || { total: 0, present: 0 };
        curr.total += 1;
        if (rec.status === 'PRESENT' || rec.status === 'OD') {
          curr.present += 1;
        }
        subjectMap.set(session.subjectId, curr);
      }
    });

    let overallTotal = 0;
    let overallPresent = 0;

    const subjectsSummary: SubjectAttendanceSummary[] = deptSubjects.map((sub) => {
      const stats = subjectMap.get(sub.id) || { total: 0, present: 0 };
      // If no sessions yet, default baseline
      const total = stats.total > 0 ? stats.total : 10;
      const present = stats.total > 0 ? stats.present : Math.round(10 * ((student.attendancePercentage || 85) / 100));
      const percentage = Math.round((present / total) * 100);
      const isShortage = percentage < 75;

      // Calculate consecutive classes needed for 75%:
      // (present + x) / (total + x) >= 0.75 => x = (0.75*total - present) / 0.25 = 3*total - 4*present
      let classesNeededFor75 = 0;
      if (isShortage) {
        classesNeededFor75 = Math.max(0, Math.ceil((0.75 * total - present) / 0.25));
      }

      overallTotal += total;
      overallPresent += present;

      return {
        subjectId: sub.id,
        subjectCode: sub.code,
        subjectName: sub.name,
        totalClasses: total,
        attendedClasses: present,
        percentage,
        isShortage,
        classesNeededFor75,
      };
    });

    const overallPercentage = overallTotal > 0 ? Math.round((overallPresent / overallTotal) * 100) : student.attendancePercentage || 85;

    return {
      overallPercentage,
      totalClasses: overallTotal,
      attendedClasses: overallPresent,
      subjects: subjectsSummary,
    };
  }

  public markAttendance(
    sessionData: Omit<AttendanceSession, 'id' | 'totalStudents' | 'presentCount' | 'absentCount' | 'createdAt'>,
    records: { studentId: string; status: AttendanceStatus; remarks?: string }[],
    actor: { id: string; name: string; role: Role }
  ): AttendanceSession {
    const sessionId = `att-sess-${Date.now().toString(36)}`;
    const presentCount = records.filter((r) => r.status === 'PRESENT' || r.status === 'OD').length;
    const absentCount = records.filter((r) => r.status === 'ABSENT' || r.status === 'LEAVE').length;

    const newSession: AttendanceSession = {
      ...sessionData,
      id: sessionId,
      totalStudents: records.length,
      presentCount,
      absentCount,
      createdAt: new Date().toISOString(),
    };

    const newRecords: AttendanceRecord[] = records.map((r) => {
      const stu = this.students.find((s) => s.id === r.studentId);
      return {
        id: `ar-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
        sessionId,
        studentId: r.studentId,
        studentRegisterNumber: stu?.registerNumber || '',
        studentName: stu?.fullName || '',
        status: r.status,
        remarks: r.remarks,
      };
    });

    this.attendanceSessions.unshift(newSession);
    this.attendanceRecords.push(...newRecords);

    // Update students attendance % cache
    records.forEach((r) => {
      const summary = this.getStudentAttendanceSummary(r.studentId);
      const studentIdx = this.students.findIndex((s) => s.id === r.studentId);
      if (studentIdx !== -1) {
        this.students[studentIdx].attendancePercentage = summary.overallPercentage;
      }
    });

    setStored('attendanceSessions', this.attendanceSessions);
    setStored('attendanceRecords', this.attendanceRecords);
    setStored('students', this.students);

    this.logAction(actor, 'MARK_ATTENDANCE', 'AttendanceSession', sessionId, {
      subject: newSession.subjectName,
      date: newSession.date,
      present: presentCount,
      absent: absentCount,
    });
    this.notify();
    return newSession;
  }

  // --- TESTS & MARKS ---
  public getTests(filters?: { departmentId?: string; semester?: number; subjectId?: string; staffId?: string }): Test[] {
    return this.tests.filter((t) => {
      if (filters?.departmentId && t.departmentId !== filters.departmentId) return false;
      if (filters?.semester && t.semester !== Number(filters.semester)) return false;
      if (filters?.subjectId && t.subjectId !== filters.subjectId) return false;
      if (filters?.staffId && t.staffId !== filters.staffId) return false;
      return true;
    });
  }

  public getTestById(id: string): Test | undefined {
    return this.tests.find((t) => t.id === id);
  }

  public getTestMarks(testId: string): TestMark[] {
    return this.testMarks.filter((m) => m.testId === testId);
  }

  public getStudentMarks(studentId: string): (TestMark & { test: Test })[] {
    return this.testMarks
      .filter((m) => m.studentId === studentId)
      .map((m) => {
        const test = this.tests.find((t) => t.id === m.testId)!;
        return { ...m, test };
      })
      .filter((m) => m.test !== undefined);
  }

  public createTest(testData: Omit<Test, 'id' | 'status'>, actor: { id: string; name: string; role: Role }): Test {
    const newTest: Test = {
      ...testData,
      id: `test-${Date.now().toString(36)}`,
      status: 'UPCOMING',
    };
    this.tests.unshift(newTest);
    setStored('tests', this.tests);
    this.logAction(actor, 'CREATE_TEST', 'Test', newTest.id, { name: newTest.name, subject: newTest.subjectCode });
    this.notify();
    return newTest;
  }

  public saveTestMarks(
    testId: string,
    marks: { studentId: string; marksObtained: number; remarks?: string }[],
    publish: boolean,
    actor: { id: string; name: string; role: Role }
  ): void {
    const test = this.tests.find((t) => t.id === testId);
    if (!test) throw new Error('Test not found');

    // Remove existing marks for this test
    this.testMarks = this.testMarks.filter((m) => m.testId !== testId);

    const newMarks: TestMark[] = marks.map((m) => {
      const stu = this.students.find((s) => s.id === m.studentId);
      const percentage = Math.round((m.marksObtained / test.maxMarks) * 100 * 10) / 10;
      let grade: TestMark['grade'] = 'RA';
      if (percentage >= 90) grade = 'O';
      else if (percentage >= 80) grade = 'A+';
      else if (percentage >= 70) grade = 'A';
      else if (percentage >= 60) grade = 'B+';
      else if (percentage >= 50) grade = 'B';
      else if (percentage >= 45) grade = 'C';

      return {
        id: `tm-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
        testId,
        studentId: m.studentId,
        studentRegisterNumber: stu?.registerNumber || '',
        studentName: stu?.fullName || '',
        marksObtained: m.marksObtained,
        percentage,
        grade,
        remarks: m.remarks,
      };
    });

    this.testMarks.push(...newMarks);
    test.status = publish ? 'PUBLISHED' : 'EVALUATED';

    setStored('tests', this.tests);
    setStored('testMarks', this.testMarks);

    this.logAction(actor, publish ? 'PUBLISH_MARKS' : 'SAVE_MARKS', 'Test', testId, {
      testName: test.name,
      evaluatedCount: newMarks.length,
    });
    this.notify();
  }

  // --- ASSIGNMENTS ---
  public getAssignments(filters?: { semester?: number; section?: string; subjectId?: string; staffId?: string }): Assignment[] {
    return this.assignments.filter((a) => {
      if (filters?.semester && a.semester !== Number(filters.semester)) return false;
      if (filters?.section && a.section !== filters.section) return false;
      if (filters?.subjectId && a.subjectId !== filters.subjectId) return false;
      if (filters?.staffId && a.staffId !== filters.staffId) return false;
      return true;
    });
  }

  public getSubmissions(assignmentId: string): AssignmentSubmission[] {
    return this.assignmentSubmissions.filter((s) => s.assignmentId === assignmentId);
  }

  public getStudentSubmissions(studentId: string): (AssignmentSubmission & { assignment: Assignment })[] {
    return this.assignmentSubmissions
      .filter((s) => s.studentId === studentId)
      .map((s) => {
        const assignment = this.assignments.find((a) => a.id === s.assignmentId)!;
        return { ...s, assignment };
      })
      .filter((s) => s.assignment !== undefined);
  }

  public createAssignment(
    assignmentData: Omit<Assignment, 'id' | 'createdAt' | 'submissionsCount'>,
    actor: { id: string; name: string; role: Role }
  ): Assignment {
    const newAsg: Assignment = {
      ...assignmentData,
      id: `asg-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      submissionsCount: 0,
    };
    this.assignments.unshift(newAsg);
    setStored('assignments', this.assignments);
    this.logAction(actor, 'CREATE_ASSIGNMENT', 'Assignment', newAsg.id, { title: newAsg.title });
    this.notify();
    return newAsg;
  }

  public submitAssignment(
    submissionData: any,
    actor: { id: string; name: string; role: Role }
  ): AssignmentSubmission {
    const existingIdx = this.assignmentSubmissions.findIndex(
      (s) => s.assignmentId === submissionData.assignmentId && s.studentId === submissionData.studentId
    );

    const newSubm: AssignmentSubmission = {
      fileName: submissionData.fileName || 'Submission_Document.pdf',
      ...submissionData,
      id: `subm-${Date.now().toString(36)}`,
      submittedAt: new Date().toISOString(),
      status: 'SUBMITTED',
    };

    if (existingIdx !== -1) {
      this.assignmentSubmissions[existingIdx] = newSubm;
    } else {
      this.assignmentSubmissions.unshift(newSubm);
      const asg = this.assignments.find((a) => a.id === submissionData.assignmentId);
      if (asg) asg.submissionsCount = (asg.submissionsCount || 0) + 1;
    }

    setStored('assignments', this.assignments);
    setStored('assignmentSubmissions', this.assignmentSubmissions);
    this.logAction(actor, 'SUBMIT_ASSIGNMENT', 'AssignmentSubmission', newSubm.id, { fileName: newSubm.fileName });
    this.notify();
    return newSubm;
  }

  public evaluateSubmission(
    submissionId: string,
    marks: number,
    feedback: string,
    evaluator: { id: string; name: string; role: Role }
  ): void {
    const subm = this.assignmentSubmissions.find((s) => s.id === submissionId);
    if (!subm) throw new Error('Submission not found');

    subm.marksObtained = marks;
    subm.feedback = feedback;
    subm.status = 'EVALUATED';
    subm.evaluatedBy = evaluator.name;
    subm.evaluatedAt = new Date().toISOString();

    setStored('assignmentSubmissions', this.assignmentSubmissions);
    this.logAction(evaluator, 'EVALUATE_ASSIGNMENT', 'AssignmentSubmission', submissionId, { marks, feedback });
    this.notify();
  }

  // --- STUDY MATERIALS ---
  public getStudyMaterials(filters?: { departmentId?: string; semester?: number; subjectId?: string; search?: string }): StudyMaterial[] {
    return this.studyMaterials.filter((m) => {
      if (filters?.departmentId && m.departmentId !== filters.departmentId) return false;
      if (filters?.semester && m.semester !== Number(filters.semester)) return false;
      if (filters?.subjectId && m.subjectId !== filters.subjectId) return false;
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        return m.title.toLowerCase().includes(q) || m.subjectName.toLowerCase().includes(q) || m.subjectCode.toLowerCase().includes(q);
      }
      return true;
    });
  }

  public uploadStudyMaterial(
    materialData: Omit<StudyMaterial, 'id' | 'createdAt' | 'downloadCount'>,
    actor: { id: string; name: string; role: Role }
  ): StudyMaterial {
    const newMat: StudyMaterial = {
      ...materialData,
      id: `mat-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      downloadCount: 0,
    };
    this.studyMaterials.unshift(newMat);
    setStored('studyMaterials', this.studyMaterials);
    this.logAction(actor, 'UPLOAD_STUDY_MATERIAL', 'StudyMaterial', newMat.id, { title: newMat.title });
    this.notify();
    return newMat;
  }

  // --- PLACEMENT MANAGEMENT ---
  public getCompanies(): Company[] {
    return [...this.companies];
  }

  public addCompany(companyData: Omit<Company, 'id'>, actor: { id: string; name: string; role: Role }): Company {
    const newComp: Company = { ...companyData, id: `comp-${Date.now().toString(36)}` };
    this.companies.unshift(newComp);
    setStored('companies', this.companies);
    this.logAction(actor, 'CREATE_COMPANY', 'Company', newComp.id, { name: newComp.name });
    this.notify();
    return newComp;
  }

  public getPlacementDrives(): PlacementDrive[] {
    return [...this.placementDrives];
  }

  public createPlacementDrive(driveData: Omit<PlacementDrive, 'id' | 'totalApplications'>, actor: { id: string; name: string; role: Role }): PlacementDrive {
    const newDrive: PlacementDrive = {
      ...driveData,
      id: `drive-${Date.now().toString(36)}`,
      totalApplications: 0,
    };
    this.placementDrives.unshift(newDrive);
    setStored('placementDrives', this.placementDrives);
    this.logAction(actor, 'CREATE_PLACEMENT_DRIVE', 'PlacementDrive', newDrive.id, {
      company: newDrive.companyName,
      package: newDrive.packageLPA,
    });
    this.notify();
    return newDrive;
  }

  public getPlacementApplications(driveId?: string, studentId?: string): PlacementApplication[] {
    return this.placementApplications.filter((a) => {
      if (driveId && a.driveId !== driveId) return false;
      if (studentId && a.studentId !== studentId) return false;
      return true;
    });
  }

  public applyForPlacement(
    applicationData: Omit<PlacementApplication, 'id' | 'appliedDate' | 'status'>,
    actor: { id: string; name: string; role: Role }
  ): PlacementApplication {
    const existing = this.placementApplications.find(
      (a) => a.driveId === applicationData.driveId && a.studentId === applicationData.studentId
    );
    if (existing) throw new Error('You have already submitted an application for this drive.');

    const newApp: PlacementApplication = {
      ...applicationData,
      id: `app-${Date.now().toString(36)}`,
      appliedDate: new Date().toISOString(),
      status: 'APPLIED',
    };
    this.placementApplications.unshift(newApp);
    const drive = this.placementDrives.find((d) => d.id === applicationData.driveId);
    if (drive) drive.totalApplications = (drive.totalApplications || 0) + 1;

    setStored('placementDrives', this.placementDrives);
    setStored('placementApplications', this.placementApplications);
    this.logAction(actor, 'APPLY_PLACEMENT', 'PlacementApplication', newApp.id, {
      company: newApp.companyName,
      role: newApp.jobRole,
    });
    this.notify();
    return newApp;
  }

  public updateApplicationStatus(
    appId: string,
    status: PlacementApplication['status'],
    notes: string | undefined,
    actor: { id: string; name: string; role: Role }
  ): void {
    const app = this.placementApplications.find((a) => a.id === appId);
    if (!app) throw new Error('Application not found');
    app.status = status;
    if (notes) app.notes = notes;

    setStored('placementApplications', this.placementApplications);
    this.logAction(actor, 'UPDATE_APPLICATION_STATUS', 'PlacementApplication', appId, { status, notes });
    this.notify();
  }

  // --- CERTIFICATES ---
  public getCertificates(studentId?: string): Certificate[] {
    if (studentId) return this.certificates.filter((c) => c.studentId === studentId);
    return [...this.certificates];
  }

  public getCertificateById(certId: string): Certificate | undefined {
    return this.certificates.find((c) => c.certificateId === certId || c.id === certId);
  }

  public generateCertificate(
    certData: Omit<Certificate, 'id' | 'certificateId' | 'issuedDate' | 'status'>,
    actor: { id: string; name: string; role: Role }
  ): Certificate {
    const certNumber = Math.floor(10000 + Math.random() * 90000);
    const prefix = certData.type.substring(0, 3).toUpperCase();
    const certificateId = `C360-${prefix}-2025-${certNumber}`;

    const newCert: Certificate = {
      ...certData,
      id: `cert-${Date.now().toString(36)}`,
      certificateId,
      issuedDate: new Date().toISOString().split('T')[0],
      status: 'VALID',
    };

    this.certificates.unshift(newCert);
    setStored('certificates', this.certificates);
    this.logAction(actor, 'GENERATE_CERTIFICATE', 'Certificate', newCert.id, {
      certificateId: newCert.certificateId,
      studentName: newCert.studentName,
      type: newCert.type,
    });
    this.notify();
    return newCert;
  }

  // --- ANNOUNCEMENTS & NOTIFICATIONS ---
  public getAnnouncements(): Announcement[] {
    return [...this.announcements];
  }

  public createAnnouncement(
    announcementData: Omit<Announcement, 'id' | 'publishDate'>,
    actor: { id: string; name: string; role: Role }
  ): Announcement {
    const newAnc: Announcement = {
      ...announcementData,
      id: `anc-${Date.now().toString(36)}`,
      publishDate: new Date().toISOString(),
    };
    this.announcements.unshift(newAnc);
    setStored('announcements', this.announcements);
    this.logAction(actor, 'CREATE_ANNOUNCEMENT', 'Announcement', newAnc.id, { title: newAnc.title });
    this.notify();
    return newAnc;
  }

  public getNotifications(userId: string): NotificationItem[] {
    return this.notifications.filter((n) => n.userId === userId || n.userId === 'ALL');
  }

  public markNotificationAsRead(id: string): void {
    const notif = this.notifications.find((n) => n.id === id);
    if (notif) {
      notif.isRead = true;
      setStored('notifications', this.notifications);
      this.notify();
    }
  }

  public markAllNotificationsAsRead(userId: string): void {
    this.notifications.forEach((n) => {
      if (n.userId === userId || n.userId === 'ALL') n.isRead = true;
    });
    setStored('notifications', this.notifications);
    this.notify();
  }

  // --- LIBRARY MODULE ---
  public getBooks(search?: string): Book[] {
    if (!search) return [...this.books];
    const q = search.toLowerCase();
    return this.books.filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.includes(q));
  }

  public addBook(bookData: Omit<Book, 'id'>, actor: { id: string; name: string; role: Role }): Book {
    const newBook: Book = { ...bookData, id: `book-${Date.now().toString(36)}` };
    this.books.unshift(newBook);
    setStored('books', this.books);
    this.logAction(actor, 'ADD_BOOK', 'Book', newBook.id, { title: newBook.title, isbn: newBook.isbn });
    this.notify();
    return newBook;
  }

  public getBookIssues(studentId?: string): BookIssue[] {
    if (studentId) return this.bookIssues.filter((bi) => bi.studentId === studentId);
    return [...this.bookIssues];
  }

  public issueBook(
    bookId: string,
    studentId: string,
    actorOrName?: any,
    regNumber?: any,
    dueDaysOrActor?: any,
    maybeActor?: any
  ): BookIssue {
    const book = this.books.find((b) => b.id === bookId);
    const stu = this.students.find((s) => s.id === studentId);
    if (!book) throw new Error('Book not found');
    if (!stu) throw new Error('Student not found');
    if (book.availableCopies <= 0) throw new Error('No copies available for issue');

    book.availableCopies -= 1;

    const actor =
      maybeActor ||
      (typeof actorOrName === 'object' && actorOrName?.id ? actorOrName : null) ||
      (typeof dueDaysOrActor === 'object' && dueDaysOrActor?.id ? dueDaysOrActor : null) || {
        id: 'admin-001',
        name: 'Administrator',
        role: 'ADMIN' as Role,
      };

    const days = typeof dueDaysOrActor === 'number' ? dueDaysOrActor : 30;
    const issueDate = new Date().toISOString().split('T')[0];
    const dueDateObj = new Date();
    dueDateObj.setDate(dueDateObj.getDate() + days);
    const dueDate = dueDateObj.toISOString().split('T')[0];

    const issue: BookIssue = {
      id: `bi-${Date.now().toString(36)}`,
      bookId: book.id,
      bookTitle: book.title,
      isbn: book.isbn,
      studentId: stu.id,
      studentRegisterNumber: stu.registerNumber,
      studentName: stu.fullName,
      issueDate,
      dueDate,
      fineAmount: 0,
      status: 'ISSUED',
    };

    this.bookIssues.unshift(issue);
    setStored('books', this.books);
    setStored('bookIssues', this.bookIssues);
    this.logAction(actor, 'ISSUE_BOOK', 'BookIssue', issue.id, { bookTitle: book.title, studentName: stu.fullName });
    this.notify();
    return issue;
  }

  public returnBook(issueId: string, actor: { id: string; name: string; role: Role }): void {
    const issue = this.bookIssues.find((bi) => bi.id === issueId);
    if (!issue) throw new Error('Issue record not found');
    const book = this.books.find((b) => b.id === issue.bookId);
    if (book) book.availableCopies += 1;

    issue.status = 'RETURNED';
    issue.returnDate = new Date().toISOString().split('T')[0];

    setStored('books', this.books);
    setStored('bookIssues', this.bookIssues);
    this.logAction(actor, 'RETURN_BOOK', 'BookIssue', issueId, { bookTitle: issue.bookTitle });
    this.notify();
  }

  // --- FEES MODULE ---
  public getStudentFees(studentId?: string): StudentFeeRecord[] {
    if (studentId) return this.studentFees.filter((f) => f.studentId === studentId);
    return [...this.studentFees];
  }

  public getFeePayments(studentId?: string): FeePayment[] {
    if (studentId) return this.feePayments.filter((p) => p.studentId === studentId);
    return [...this.feePayments];
  }

  public recordFeePayment(
    studentFeeRecordId: string,
    amount: number,
    paymentMethod: FeePayment['paymentMethod'],
    actor: { id: string; name: string; role: Role }
  ): FeePayment {
    const rec = this.studentFees.find((f) => f.id === studentFeeRecordId);
    if (!rec) throw new Error('Fee record not found');

    const stu = this.students.find((s) => s.id === rec.studentId);
    rec.paidAmount += amount;
    rec.pendingAmount = Math.max(0, rec.totalAmount - rec.paidAmount);
    rec.status = rec.pendingAmount === 0 ? 'PAID' : 'PARTIAL';
    rec.lastPaymentDate = new Date().toISOString().split('T')[0];

    const payment: FeePayment = {
      id: `pay-${Date.now().toString(36)}`,
      studentFeeRecordId,
      studentId: rec.studentId,
      studentName: stu?.fullName || '',
      receiptNumber: `RCP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
      amount,
      paymentMethod,
      transactionId: `TXN_${paymentMethod}_${Date.now()}`,
      paidDate: new Date().toISOString(),
      collectedBy: actor.name,
      status: 'SUCCESS',
    };

    this.feePayments.unshift(payment);
    setStored('studentFees', this.studentFees);
    setStored('feePayments', this.feePayments);
    this.logAction(actor, 'RECORD_FEE_PAYMENT', 'FeePayment', payment.id, {
      receiptNumber: payment.receiptNumber,
      amount,
      studentName: stu?.fullName,
    });
    this.notify();
    return payment;
  }

  // --- STUDENT ACHIEVEMENTS & PORTFOLIO ---
  public getAchievements(studentId?: string): StudentAchievement[] {
    if (studentId) return this.achievements.filter((a) => a.studentId === studentId);
    return [...this.achievements];
  }

  public addAchievement(
    achievementData: Omit<StudentAchievement, 'id' | 'isVerified'>,
    actor: { id: string; name: string; role: Role }
  ): StudentAchievement {
    const newAch: StudentAchievement = {
      ...achievementData,
      id: `ach-${Date.now().toString(36)}`,
      isVerified: actor.role === 'ADMIN' || actor.role === 'STAFF',
      verifiedBy: actor.role === 'ADMIN' || actor.role === 'STAFF' ? actor.name : undefined,
    };
    this.achievements.unshift(newAch);
    setStored('achievements', this.achievements);
    this.logAction(actor, 'ADD_ACHIEVEMENT', 'StudentAchievement', newAch.id, { title: newAch.title });
    this.notify();
    return newAch;
  }

  public verifyAchievement(achievementId: string, verifier: { id: string; name: string; role: Role }): void {
    const ach = this.achievements.find((a) => a.id === achievementId);
    if (!ach) throw new Error('Achievement not found');
    ach.isVerified = true;
    ach.verifiedBy = verifier.name;
    setStored('achievements', this.achievements);
    this.logAction(verifier, 'VERIFY_ACHIEVEMENT', 'StudentAchievement', achievementId, { title: ach.title });
    this.notify();
  }

  // --- CONVENIENCE ALIASES & COMPATIBILITY HELPERS ---
  public getContinuousTests(): Test[] {
    return this.getTests();
  }

  public addContinuousTest(testData: any, actor?: any): Test {
    const act = actor || { id: 'admin', name: 'System Admin', role: 'ADMIN' as Role };
    return this.createTest(testData, act);
  }

  public getStudentMarksByTest(testId: string): TestMark[] {
    return this.getTestMarks(testId);
  }

  public getStudentMarksByStudent(studentId: string): TestMark[] {
    return this.testMarks.filter((m) => m.studentId === studentId);
  }

  public enterTestMarks(testId: string, marks: any[], actor?: any): void {
    const act = actor || { id: 'staff', name: 'Faculty Member', role: 'STAFF' as Role };
    this.saveTestMarks(testId, marks, true, act);
  }

  public getAssignmentSubmissions(assignmentId?: string): AssignmentSubmission[] {
    if (assignmentId) return this.getSubmissions(assignmentId);
    return [...this.assignmentSubmissions];
  }

  public addAssignment(assignmentData: any, actor?: any): Assignment {
    const act = actor || { id: 'staff', name: 'Faculty Member', role: 'STAFF' as Role };
    return this.createAssignment(assignmentData, act);
  }

  public gradeAssignmentSubmission(submissionId: string, marks: number, feedback?: string, actor?: any): void {
    const subm = this.assignmentSubmissions.find((s) => s.id === submissionId);
    if (subm) {
      subm.marksObtained = marks;
      subm.feedback = feedback;
      subm.status = 'EVALUATED';
      subm.evaluatedBy = actor?.name || 'Faculty Member';
      subm.evaluatedAt = new Date().toISOString();
      setStored('assignmentSubmissions', this.assignmentSubmissions);
      this.notify();
    }
  }

  public addPlacementDrive(driveData: any, actor?: any): PlacementDrive {
    const act = actor || { id: 'admin', name: 'Placement Officer', role: 'ADMIN' as Role };
    return this.createPlacementDrive(driveData, act);
  }

  public updatePlacementApplicationStatus(applicationId: string, status: any, notesOrActor?: any, maybeActor?: any): void {
    const actor =
      maybeActor ||
      (typeof notesOrActor === 'object' && notesOrActor?.id ? notesOrActor : null) || {
        id: 'admin-001',
        name: 'Placement Officer',
        role: 'ADMIN' as Role,
      };
    const notes = typeof notesOrActor === 'string' ? notesOrActor : undefined;
    this.updateApplicationStatus(applicationId, status, notes, actor);
  }

  public applyForPlacementDrive(driveId: string, studentId: string, ...args: any[]): PlacementApplication {
    const stu = this.students.find((s) => s.id === studentId);
    const drive = this.placementDrives.find((d) => d.id === driveId);
    let actor: any = { id: studentId, name: stu?.fullName || 'Student', role: 'STUDENT' as Role };
    let resumeUrl = 'https://campus360.edu/resumes/default.pdf';
    for (const arg of args) {
      if (arg && typeof arg === 'object' && arg.role) {
        actor = arg;
      } else if (typeof arg === 'string' && arg.startsWith('http')) {
        resumeUrl = arg;
      }
    }
    return this.applyForPlacement(
      {
        driveId,
        companyName: drive?.companyName || 'Campus Recruiter',
        jobRole: drive?.jobRole || 'Software Engineer',
        packageLPA: drive?.packageLPA || '6 LPA',
        studentId,
        studentRegisterNumber: stu?.registerNumber || '',
        studentName: stu?.fullName || '',
        studentCgpa: stu?.cgpa || 8.5,
        studentDepartment: stu?.departmentName || '',
        resumeUrl,
      },
      actor
    );
  }

  public getPlacementApplicationsByStudent(studentId: string): PlacementApplication[] {
    return this.placementApplications.filter((a) => a.studentId === studentId);
  }

  public addAnnouncement(data: any, actor?: any): Announcement {
    const act = actor || { id: 'admin', name: 'Administrator', role: 'ADMIN' as Role };
    return this.createAnnouncement(data, act);
  }

  public payStudentFee(
    recordId: string,
    amount: number,
    method?: any,
    transactionReferenceOrActor?: any,
    actor?: any
  ): FeePayment {
    const act =
      actor ||
      (typeof transactionReferenceOrActor === 'object' ? transactionReferenceOrActor : null) || {
        id: 'admin',
        name: 'Accounts Officer',
        role: 'ADMIN' as Role,
      };
    const payMethod: any =
      typeof method === 'string' && method.includes('ONLINE') ? 'ONLINE_UPI' : method || 'ONLINE_UPI';
    return this.recordFeePayment(recordId, amount, payMethod, act);
  }

  public recordAttendanceSession(sessionData: any, recordsOrActor?: any, maybeActor?: any): AttendanceSession {
    const actor =
      maybeActor ||
      (typeof recordsOrActor === 'object' && !Array.isArray(recordsOrActor) ? recordsOrActor : null) || {
        id: 'staff-001',
        name: 'Faculty Member',
        role: 'STAFF' as Role,
      };
    const records = Array.isArray(recordsOrActor) ? recordsOrActor : sessionData.students || [];
    return this.markAttendance(sessionData, records, actor);
  }

  public addStudyMaterial(materialData: any, actor?: any): StudyMaterial {
    const act = actor || { id: 'staff', name: 'Faculty Member', role: 'STAFF' as Role };
    return this.uploadStudyMaterial(materialData, act);
  }

  public getCertificatesByStudent(studentId: string): Certificate[] {
    return this.certificates.filter((c) => c.studentId === studentId);
  }

  public resetToSeed(): void {
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith(STORAGE_KEY_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
    this.departments = [...SEED_DEPARTMENTS];
    this.courses = [...SEED_COURSES];
    this.academicYears = [...SEED_ACADEMIC_YEARS];
    this.staff = [...SEED_STAFF];
    this.subjects = [...SEED_SUBJECTS];
    this.students = [...SEED_STUDENTS];
    this.timetable = [...SEED_TIMETABLE];
    this.attendanceSessions = [...SEED_ATTENDANCE_SESSIONS];
    this.attendanceRecords = [...SEED_ATTENDANCE_RECORDS];
    this.tests = [...SEED_TESTS];
    this.testMarks = [...SEED_TEST_MARKS];
    this.assignments = [...SEED_ASSIGNMENTS];
    this.assignmentSubmissions = [...SEED_ASSIGNMENT_SUBMISSIONS];
    this.studyMaterials = [...SEED_STUDY_MATERIALS];
    this.companies = [...SEED_COMPANIES];
    this.placementDrives = [...SEED_PLACEMENT_DRIVES];
    this.placementApplications = [...SEED_PLACEMENT_APPLICATIONS];
    this.internships = [...SEED_INTERNSHIPS];
    this.certificates = [...SEED_CERTIFICATES];
    this.announcements = [...SEED_ANNOUNCEMENTS];
    this.notifications = [...SEED_NOTIFICATIONS];
    this.books = [...SEED_BOOKS];
    this.bookIssues = [...SEED_BOOK_ISSUES];
    this.studentFees = [...SEED_STUDENT_FEES];
    this.feePayments = [...SEED_FEE_PAYMENTS];
    this.achievements = [...SEED_ACHIEVEMENTS];
    this.auditLogs = [...SEED_AUDIT_LOGS];
    this.notify();
  }
}

export const db = new ERPDatabase();
