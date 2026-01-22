
import React, { useState } from 'react';
import { AppState } from '../types';
import { geminiService } from '../services/geminiService';

interface StudentResultsViewProps {
  state: AppState;
}

const StudentResultsView: React.FC<StudentResultsViewProps> = ({ state }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const studentGrades = state.grades.filter(g => g.studentId === state.currentUser?.id);
  
  const getAnalysis = async () => {
    if (!state.currentUser) return;
    setLoading(true);
    try {
      const summary = studentGrades.map(g => {
        const sub = state.subjects.find(s => s.id === g.subjectId);
        return `${sub?.name}: ${g.value}/${g.maxPossible}`;
      });
      const res = await geminiService.analyzePerformance(state.currentUser.name, summary);
      setAnalysis(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const average = studentGrades.length > 0 
    ? (studentGrades.reduce((acc, curr) => acc + (curr.value / curr.maxPossible), 0) / studentGrades.length * 20).toFixed(2)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Academic Results</h1>
          <p className="text-slate-500">Track your performance across all subjects.</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-slate-500 uppercase">Overall Average</p>
          <p className="text-4xl font-bold text-indigo-600">{average} / 20</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Mark</th>
                <th className="px-6 py-4">Weight</th>
                <th className="px-6 py-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {studentGrades.map(grade => {
                const sub = state.subjects.find(s => s.id === grade.subjectId);
                return (
                  <tr key={grade.id}>
                    <td className="px-6 py-4 font-medium text-slate-800">{sub?.name}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">{grade.value} / {grade.maxPossible}</td>
                    <td className="px-6 py-4 text-slate-500">x{grade.coefficient}</td>
                    <td className="px-6 py-4 text-slate-400 text-sm text-right">{grade.date}</td>
                  </tr>
                );
              })}
              {studentGrades.length === 0 && (
                <tr><td colSpan={4} className="p-12 text-center text-slate-400 italic">No grades found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
           <div className="bg-indigo-600 rounded-xl p-6 text-white shadow-lg">
             <h3 className="text-lg font-bold mb-4 flex items-center">
               <span className="mr-2">💡</span> Smart Advisor
             </h3>
             {analysis ? (
               <div className="text-sm text-indigo-100 whitespace-pre-wrap leading-relaxed">
                 {analysis}
                 <button 
                  onClick={() => setAnalysis(null)} 
                  className="mt-4 block text-xs font-bold text-white bg-indigo-500 px-3 py-1 rounded hover:bg-indigo-400"
                 >
                   Refresh Analysis
                 </button>
               </div>
             ) : (
               <div className="text-center py-4">
                  <p className="text-indigo-100 text-sm mb-4">Get AI insights on your academic performance and study tips.</p>
                  <button 
                    onClick={getAnalysis}
                    disabled={loading || studentGrades.length === 0}
                    className="w-full py-2 bg-white text-indigo-600 rounded-lg font-bold hover:bg-indigo-50 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Analyzing...' : 'Generate AI Analysis'}
                  </button>
               </div>
             )}
           </div>

           <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
             <h3 className="font-bold text-slate-800 mb-4">Quick Statistics</h3>
             <div className="space-y-4">
                <div className="flex justify-between">
                   <span className="text-slate-500 text-sm">Tests Taken</span>
                   <span className="font-bold text-slate-800">{studentGrades.length}</span>
                </div>
                <div className="flex justify-between">
                   <span className="text-slate-500 text-sm">Best Subject</span>
                   <span className="font-bold text-green-600">Mathematics</span>
                </div>
                <div className="flex justify-between">
                   <span className="text-slate-500 text-sm">Attendance</span>
                   <span className="font-bold text-slate-800">98%</span>
                </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default StudentResultsView;
