
import React, { useState } from 'react';
import { Subject } from '../types';

interface SubjectManagementViewProps {
  subjects: Subject[];
  setSubjects: (s: Subject[]) => void;
}

const SubjectManagementView: React.FC<SubjectManagementViewProps> = ({ subjects, setSubjects }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);
  const [newSubSubject, setNewSubSubject] = useState('');
  const [form, setForm] = useState({ name: '', code: '', description: '' });

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.code) return;
    const newSub: Subject = {
      id: Math.random().toString(36).substr(2, 9),
      ...form,
      subSubjects: []
    };
    setSubjects([...subjects, newSub]);
    setForm({ name: '', code: '', description: '' });
    setShowAdd(false);
  };

  const handleAddSubSubject = (subjectId: string) => {
    if (!newSubSubject.trim()) return;
    const updated = subjects.map(s => {
      if (s.id === subjectId) {
        return {
          ...s,
          subSubjects: [...(s.subSubjects || []), newSubSubject.trim()]
        };
      }
      return s;
    });
    setSubjects(updated);
    setNewSubSubject('');
    setActiveSubjectId(null);
  };

  const removeSubSubject = (subjectId: string, index: number) => {
    const updated = subjects.map(s => {
      if (s.id === subjectId) {
        return {
          ...s,
          subSubjects: (s.subSubjects || []).filter((_, i) => i !== index)
        };
      }
      return s;
    });
    setSubjects(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Subject Management</h1>
          <p className="text-slate-500">Define the courses and their specific modules.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm"
        >
          Add New Subject
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map(sub => (
          <div key={sub.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col">
            <div className="p-6 pb-4 border-b border-slate-50">
              <div className="flex justify-between items-start mb-3">
                <span className="bg-slate-100 text-slate-600 px-2 py-1 text-xs font-bold rounded uppercase">{sub.code}</span>
                <button onClick={() => setSubjects(subjects.filter(s => s.id !== sub.id))} className="text-slate-300 hover:text-red-500 text-lg">×</button>
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-2">{sub.name}</h3>
              <p className="text-slate-500 text-sm mb-4 line-clamp-2">{sub.description}</p>
            </div>

            <div className="flex-1 p-6 pt-4 bg-slate-50/30">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sub-Subjects / Modules</h4>
                <button 
                  onClick={() => setActiveSubjectId(sub.id)}
                  className="text-indigo-600 hover:text-indigo-800 text-xs font-bold"
                >
                  + Add Module
                </button>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {sub.subSubjects && sub.subSubjects.length > 0 ? (
                  sub.subSubjects.map((item, idx) => (
                    <div key={idx} className="group flex items-center bg-white border border-slate-200 px-2 py-1 rounded-md text-xs font-medium text-slate-700 shadow-sm">
                      {item}
                      <button 
                        onClick={() => removeSubSubject(sub.id, idx)}
                        className="ml-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 text-xs italic">No modules defined</p>
                )}
              </div>

              {activeSubjectId === sub.id && (
                <div className="mt-4 flex gap-2">
                  <input 
                    autoFocus
                    type="text" 
                    value={newSubSubject}
                    onChange={e => setNewSubSubject(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddSubSubject(sub.id)}
                    placeholder="Module name..."
                    className="flex-1 text-xs border border-slate-300 rounded p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                  <button 
                    onClick={() => handleAddSubSubject(sub.id)}
                    className="bg-indigo-600 text-white px-2 py-1 rounded text-xs font-bold"
                  >
                    Add
                  </button>
                  <button 
                    onClick={() => {setActiveSubjectId(null); setNewSubSubject('');}}
                    className="text-slate-400 hover:text-slate-600 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
             <h3 className="text-xl font-bold mb-4">Create New Subject</h3>
             <form onSubmit={handleAddSubject} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Subject Name</label>
                    <input 
                      type="text" 
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
                      placeholder="e.g. Mathematics"
                    />
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Code</label>
                    <input 
                      type="text" 
                      value={form.code}
                      onChange={e => setForm({ ...form, code: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
                      placeholder="e.g. MATH101"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <textarea 
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none h-24" 
                    placeholder="Short course description..."
                  />
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-slate-600 hover:text-slate-800">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Save Subject</button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectManagementView;
