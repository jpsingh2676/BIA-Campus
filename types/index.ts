export type UserRole = 'admin' | 'student' | 'teacher' | 'manager' | 'user' | 'sales' | 'parent' | 'hrm' | 'accountant' | 'career_services' | 'it_manager' | 'client' | 'employee';

export type UserType = 'employee' | 'student' | 'parent';

export interface User {
  id: number;
  email: string;
  firstname: string | null;
  lastname: string | null;
  role: UserRole;
  type: UserType;
  confirmed: boolean;
  created_at: string;
  last_login_time: string;
}

export interface Student {
  id: number;
  user_id: number | null;
  registration_no: string | null;
  firstname: string;
  lastname: string;
  date_of_birth: string | null;
  gender: 'Male' | 'Female' | 'Other' | 'Unknown';
  nationality: string;
  national_id: string;
  email: string;
  mobile: string;
  address: string;
  profile_pic: string | null;
  admission_date: string | null;
  status: string;
  created_at: string;
}

export interface Course {
  id: number;
  course_name: string;
  course_description: string | null;
  course_code: string | null;
  Course_Type: 'Short Course' | 'Full Course' | null;
  credits: number | null;
  department: string | null;
  course_fee: string;
  duration: string | null;
  status: 'Draft' | 'Published' | 'Archived' | 'Pending Approval';
  created_at: string;
}

export interface Batch {
  id: number;
  batch_name: string;
  course_id: number;
  start_date: string;
  end_date: string;
  max_students: number | null;
  description: string | null;
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled' | 'Pending';
}

export interface Enrollment {
  id: number;
  student_id: number;
  course_id: number;
  batch_id: number | null;
  enrollment_date: string;
  status: 'Enrolled' | 'Completed' | 'Dropped' | 'Waitlisted' | 'Failed';
  grade: string | null;
  final_score: string | null;
}

export interface Assignment {
  id: number;
  batch_id: number;
  course_subject_id: number | null;
  teacher_user_id: number | null;
  title: string;
  description: string | null;
  due_date: string;
  total_points: string | null;
  created_at: string;
}

export interface AssignmentSubmission {
  id: number;
  assignment_id: number;
  student_user_id: number;
  submission_status: 'Not Submitted' | 'Submitted' | 'Late' | 'Graded' | 'Resubmitted';
  submitted_at: string | null;
  submitted_file_path: string | null;
  submission_text: string | null;
  grade: string | null;
  feedback: string | null;
  graded_at: string | null;
}

export interface Attendance {
  id: number;
  student_id: number | null;
  course_id: number | null;
  batch_id: number;
  attendance_date: string | null;
  status: 'Present' | 'Absent' | 'Late' | 'Excused' | null;
  notes: string | null;
  created_at: string;
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
}

export interface DashboardStats {
  enrolledCourses: number;
  pendingAssignments: number;
  attendancePercentage: number;
  recentGrades: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
