export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.biacampus.com';

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },
  STUDENT: {
    PROFILE: '/student/profile',
    DASHBOARD: '/student/dashboard',
    COURSES: '/student/courses',
    COURSE_DETAIL: (id: number) => `/student/courses/${id}`,
    ATTENDANCE: '/student/attendance',
    ATTENDANCE_SUMMARY: '/student/attendance/summary',
    ASSIGNMENTS: '/student/assignments',
    ASSIGNMENT_DETAIL: (id: number) => `/student/assignments/${id}`,
    SUBMIT_ASSIGNMENT: (id: number) => `/student/assignments/${id}/submit`,
    GRADES: '/student/grades',
  },
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data',
} as const;
