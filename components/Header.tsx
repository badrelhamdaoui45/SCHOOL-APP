
import React from 'react';
import { User, UserRole } from '../types';

interface HeaderProps {
  currentUser: User;
  changeRole: (role: UserRole) => void;
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, changeRole, toggleSidebar }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10">
      <div className="flex items-center">
        <button 
          onClick={toggleSidebar}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-500"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h2 className="ml-4 font-semibold text-slate-800 hidden sm:block">School Portal</h2>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center bg-slate-100 rounded-lg p-1">
          <button 
            onClick={() => changeRole(UserRole.ADMIN)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${currentUser.role === UserRole.ADMIN ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Admin
          </button>
          <button 
            onClick={() => changeRole(UserRole.TEACHER)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${currentUser.role === UserRole.TEACHER ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Teacher
          </button>
          <button 
            onClick={() => changeRole(UserRole.STUDENT)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${currentUser.role === UserRole.STUDENT ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Student
          </button>
        </div>

        <button className="p-2 text-slate-400 hover:text-slate-600 relative">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
      </div>
    </header>
  );
};

export default Header;
