
import { AppState, UserRole, User, Subject, ClassRoom, PaymentType, PaymentStatus } from './types';

export const INITIAL_SUBJECTS: Subject[] = [
  { 
    id: 's1', 
    name: 'Mathematics', 
    code: 'MATH101', 
    description: 'Advanced algebra and geometry',
    subSubjects: ['Algebra', 'Geometry', 'Calculus']
  },
  { 
    id: 's2', 
    name: 'Physics', 
    code: 'PHYS101', 
    description: 'Mechanics and thermodynamics',
    subSubjects: ['Kinetics', 'Electromagnetism']
  },
  { id: 's3', name: 'Literature', code: 'LIT202', description: 'Contemporary literature analysis', subSubjects: ['Poetry', 'Modernism'] },
  { id: 's4', name: 'History', code: 'HIST303', description: 'World History post-1945', subSubjects: ['Cold War', 'Decolonization'] },
];

export const INITIAL_CLASSES: ClassRoom[] = [
  { id: 'c1', name: 'Grade 10-A', level: 'High School', annualFee: 5000 },
  { id: 'c2', name: 'Grade 11-B', level: 'High School', annualFee: 5500 },
];

export const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'Admin User', email: 'admin@school.edu', role: UserRole.ADMIN },
  { id: 'u2', name: 'Prof. John Smith', email: 'jsmith@school.edu', role: UserRole.TEACHER, subjectIds: ['s1', 's2'] },
  { id: 'u3', name: 'Ms. Sarah Connor', email: 'sconnor@school.edu', role: UserRole.TEACHER, subjectIds: ['s3', 's4'] },
  { 
    id: 'u4', 
    name: 'Alice Wonderland', 
    email: 'alice@student.edu', 
    role: UserRole.STUDENT, 
    classId: 'c1',
    registrationNumber: 'REG-2023-004',
    dateOfBirth: '2008-05-12',
    gender: 'Female',
    address: '123 Rabbit Hole Lane, Wonderland',
    parentName: 'Jack Wonderland',
    parentPhone: '+1-555-0101',
    parentEmail: 'jack.w@example.com',
    emergencyContactName: 'Queen Hearts',
    emergencyContactPhone: '+1-555-9999'
  },
  { id: 'u5', name: 'Bob Builder', email: 'bob@student.edu', role: UserRole.STUDENT, classId: 'c1', registrationNumber: 'REG-2023-005' },
];

export const INITIAL_STATE: AppState = {
  users: INITIAL_USERS,
  subjects: INITIAL_SUBJECTS,
  classes: INITIAL_CLASSES,
  grades: [
     { id: 'g1', studentId: 'u4', subjectId: 's1', teacherId: 'u2', value: 15, maxPossible: 20, coefficient: 2, term: 'Term 1', date: '2023-10-15', comment: 'Excellent effort on Algebra section' }
  ],
  timetable: [
    { id: 't1', classId: 'c1', subjectId: 's1', teacherId: 'u2', day: 'Monday', startTime: '08:00', endTime: '09:30', room: 'Room 302' },
    { id: 't2', classId: 'c1', subjectId: 's3', teacherId: 'u3', day: 'Monday', startTime: '10:00', endTime: '11:30', room: 'Room 101' },
  ],
  payments: [
    { id: 'p1', studentId: 'u4', amount: 500, type: PaymentType.INSCRIPTION, status: PaymentStatus.PAID, date: '2023-09-01', description: 'Annual Enrollment Fee', invoiceNumber: 'INV-2023-001' }
  ],
  currentUser: INITIAL_USERS[0], 
};
