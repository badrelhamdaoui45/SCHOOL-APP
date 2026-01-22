
import React from 'react';
import { AppState, UserRole } from '../types';

interface DashboardViewProps {
  state: AppState;
}

const DashboardView: React.FC<DashboardViewProps> = ({ state }) => {
  const teachersCount = state.users.filter(u => u.role === UserRole.TEACHER).length;
  const studentsCount = state.users.filter(u => u.role === UserRole.STUDENT).length;
  const subjectsCount = state.subjects.length;
  
  const stats = [
    { label: 'Total Teachers', value: teachersCount, icon: '👨‍🏫', color: 'bg-blue-500' },
    { label: 'Total Students', value: studentsCount, icon: '🎓', color: 'bg-green-500' },
    { label: 'Active Subjects', value: subjectsCount, icon: '📚', color: 'bg-amber-500' },
    { label: 'Classes', value: state.classes.length, icon: '🏫', color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Academic Overview</h1>
        <p className="text-slate-500 mt-1">Quick statistics for the current academic year.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center">
            <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center text-2xl shadow-inner`}>
              {stat.icon}
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Recent Activity</h3>
          <div className="space-y-4">
             {[1, 2, 3].map(i => (
               <div key={i} className="flex items-start pb-4 border-b border-slate-50 last:border-0 last:pb-0">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 shrink-0"></div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-slate-800">New grade added for Alice Wonderland</p>
                    <p className="text-xs text-slate-400">2 hours ago • Mathematics</p>
                  </div>
               </div>
             ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Today's Schedule</h3>
          <div className="space-y-4">
            {state.timetable.length > 0 ? (
               state.timetable.slice(0, 3).map(entry => {
                  const sub = state.subjects.find(s => s.id === entry.subjectId);
                  const teacher = state.users.find(u => u.id === entry.teacherId);
                  return (
                    <div key={entry.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-slate-800">{sub?.name}</p>
                        <p className="text-xs text-slate-500">{teacher?.name} • {entry.room}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-indigo-600">{entry.startTime}</p>
                        <p className="text-xs text-slate-400">{entry.endTime}</p>
                      </div>
                    </div>
                  );
               })
            ) : (
              <p className="text-slate-400 text-center py-4 italic">No classes scheduled today.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
