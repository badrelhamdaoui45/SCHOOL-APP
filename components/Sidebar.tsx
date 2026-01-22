
import React from 'react';
import { UserRole, User } from '../types';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  activeTab: string;
  setActiveTab: (val: string) => void;
  currentUser: User;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, activeTab, setActiveTab, currentUser }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'profile', label: 'My Profile', icon: '👤', roles: [UserRole.STUDENT] },
    { id: 'teachers', label: 'Teachers', icon: '👨‍🏫', roles: [UserRole.ADMIN] },
    { id: 'students', label: 'Students', icon: '🎓', roles: [UserRole.ADMIN] },
    { id: 'subjects', label: 'Subjects', icon: '📚', roles: [UserRole.ADMIN, UserRole.TEACHER] },
    { id: 'timetable', label: 'Timetable', icon: '📅', roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'grades', label: 'Grades Entry', icon: '📝', roles: [UserRole.ADMIN, UserRole.TEACHER] },
    { id: 'bulletin', label: 'Bulletins', icon: '📜', roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT] },
    { id: 'payments', label: 'Payments', icon: '💰', roles: [UserRole.ADMIN] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <div className={`${isOpen ? 'w-64' : 'w-20'} bg-slate-900 text-slate-300 transition-all duration-300 flex flex-col flex-shrink-0`}>
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center font-bold text-white shrink-0">E</div>
        {isOpen && <span className="ml-3 font-bold text-lg text-white truncate">EduManage</span>}
      </div>
      
      <nav className="flex-1 mt-6 px-3 space-y-1 overflow-y-auto">
        {filteredItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center py-3 px-3 rounded-lg transition-colors ${
              activeTab === item.id 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
              : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            {isOpen && <span className="ml-4 font-medium">{item.label}</span>}
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-slate-800">
         <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white shrink-0">
               {currentUser.name.charAt(0)}
            </div>
            {isOpen && (
              <div className="ml-3 overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{currentUser.name}</p>
                <p className="text-xs text-slate-400 truncate capitalize">{currentUser.role.toLowerCase()}</p>
              </div>
            )}
         </div>
      </div>
    </div>
  );
};

export default Sidebar;
