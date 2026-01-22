
import React, { useState, useMemo, useEffect } from 'react';
import { AppState, UserRole, User, Subject, Grade, TimetableEntry, ClassRoom, Payment } from './types';
import { INITIAL_STATE } from './store';
import { geminiService } from './services/geminiService';

// Reusable Components
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import UserManagementView from './components/UserManagementView';
import SubjectManagementView from './components/SubjectManagementView';
import TimetableEditorView from './components/TimetableEditorView';
import GradeManagementView from './components/GradeManagementView';
import StudentResultsView from './components/StudentResultsView';
import BulletinView from './components/BulletinView';
import PaymentManagementView from './components/PaymentManagementView';
import StudentProfileView from './components/StudentProfileView';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Sync with LocalStorage (Mock persistence)
  useEffect(() => {
    const saved = localStorage.getItem('school_app_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setState(prev => ({ ...prev, ...parsed, currentUser: prev.currentUser }));
      } catch (e) {
        console.error("Failed to load state", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('school_app_state', JSON.stringify({
      users: state.users,
      subjects: state.subjects,
      classes: state.classes,
      grades: state.grades,
      timetable: state.timetable,
      payments: state.payments
    }));
  }, [state]);

  const changeRole = (role: UserRole) => {
    const newUser = state.users.find(u => u.role === role);
    if (newUser) {
      setState(prev => ({ ...prev, currentUser: newUser }));
      setActiveTab('dashboard');
    }
  };

  const updateState = (updater: Partial<AppState>) => {
    setState(prev => ({ ...prev, ...updater }));
  };

  const renderContent = () => {
    const { currentUser } = state;
    if (!currentUser) return null;

    switch (activeTab) {
      case 'dashboard':
        return <DashboardView state={state} />;
      case 'profile':
        return <StudentProfileView state={state} />;
      case 'teachers':
        return <UserManagementView 
          role={UserRole.TEACHER} 
          users={state.users} 
          setUsers={(newUsers) => updateState({ users: newUsers })} 
          subjects={state.subjects}
          state={state}
        />;
      case 'students':
        return <UserManagementView 
          role={UserRole.STUDENT} 
          users={state.users} 
          setUsers={(newUsers) => updateState({ users: newUsers })} 
          subjects={state.subjects}
          state={state}
        />;
      case 'subjects':
        return <SubjectManagementView 
          subjects={state.subjects} 
          setSubjects={(newSubjects) => updateState({ subjects: newSubjects })} 
        />;
      case 'timetable':
        return <TimetableEditorView 
          state={state} 
          setTimetable={(newTimetable) => updateState({ timetable: newTimetable })} 
        />;
      case 'grades':
        return <GradeManagementView 
          state={state} 
          setGrades={(newGrades) => updateState({ grades: newGrades })} 
        />;
      case 'bulletin':
        return <BulletinView state={state} />;
      case 'results':
        return <StudentResultsView state={state} />;
      case 'payments':
        return <PaymentManagementView 
          state={state} 
          setPayments={(newPayments) => updateState({ payments: newPayments })} 
        />;
      default:
        return <DashboardView state={state} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUser={state.currentUser!}
      />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header 
          currentUser={state.currentUser!} 
          changeRole={changeRole}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
