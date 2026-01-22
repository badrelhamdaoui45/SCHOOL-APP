
export enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

export enum PaymentType {
  INSCRIPTION = 'INSCRIPTION',
  MONTHLY = 'MONTHLY',
  TRANSPORT = 'TRANSPORT',
  OTHER = 'OTHER'
}

export enum PaymentStatus {
  PAID = 'PAID',
  PENDING = 'PENDING',
  CANCELLED = 'CANCELLED'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  subjectIds?: string[]; // For teachers
  classId?: string;      // For students
  
  // Student Specific Demographics
  registrationNumber?: string;
  dateOfBirth?: string;
  gender?: 'Male' | 'Female' | 'Other';
  address?: string;
  bloodGroup?: string;

  // Student Specific Contact Info
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  description: string;
  subSubjects?: string[]; 
}

export interface ClassRoom {
  id: string;
  name: string;
  level: string;
  annualFee: number; // For balance calculation
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  subSubjectName?: string;
  teacherId: string;
  value: number;
  maxPossible: number;
  coefficient: number;
  term: string;
  date: string;
  comment?: string;
}

export interface TimetableEntry {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string; 
  endTime: string;   
  room: string;
}

export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  type: PaymentType;
  status: PaymentStatus;
  date: string;
  description: string;
  invoiceNumber: string;
}

export interface AppState {
  users: User[];
  subjects: Subject[];
  classes: ClassRoom[];
  grades: Grade[];
  timetable: TimetableEntry[];
  payments: Payment[];
  currentUser: User | null;
}
