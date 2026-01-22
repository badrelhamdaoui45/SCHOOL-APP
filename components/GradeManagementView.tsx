
import React, { useState, useMemo, useRef } from 'react';
import { AppState, Grade, UserRole, Subject } from '../types';

interface GradeManagementViewProps {
  state: AppState;
  setGrades: (g: Grade[]) => void;
}

const GradeManagementView: React.FC<GradeManagementViewProps> = ({ state, setGrades }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    state.users.find(u => u.role === UserRole.STUDENT)?.id || ''
  );

  const [formData, setFormData] = useState<Partial<Grade>>({
    studentId: selectedStudentId,
    subjectId: state.subjects[0]?.id,
    subSubjectName: '',
    value: 0,
    maxPossible: 20,
    coefficient: 1,
    term: 'Term 1',
    date: new Date().toISOString().split('T')[0],
    comment: ''
  });

  const students = state.users.filter(u => u.role === UserRole.STUDENT);
  const selectedStudent = state.users.find(u => u.id === selectedStudentId);
  const terms = ['Term 1', 'Term 2', 'Term 3'];

  const gradebookData = useMemo(() => {
    if (!selectedStudentId) return [];

    return state.subjects.map(subject => {
      const subjectGrades = state.grades.filter(
        g => g.studentId === selectedStudentId && g.subjectId === subject.id
      );

      const modules = (subject.subSubjects || ['General']).map(modName => {
        const moduleTerms = terms.map(term => {
          const grades = subjectGrades.filter(g => 
            g.term === term && (g.subSubjectName === modName || (modName === 'General' && !g.subSubjectName))
          );
          return { term, grades };
        });

        return { name: modName, moduleTerms };
      });

      const termAverages = terms.map(term => {
        const termGrades = subjectGrades.filter(g => g.term === term);
        if (termGrades.length === 0) return null;
        const weightedSum = termGrades.reduce((acc, g) => acc + (g.value * g.coefficient), 0);
        const maxSum = termGrades.reduce((acc, g) => acc + (g.maxPossible * g.coefficient), 0);
        return (weightedSum / maxSum) * 20;
      });

      return { subject, modules, termAverages };
    });
  }, [selectedStudentId, state.grades, state.subjects]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentId || !formData.subjectId) return;

    const newGrade: Grade = {
      id: Math.random().toString(36).substr(2, 9),
      studentId: formData.studentId!,
      subjectId: formData.subjectId!,
      subSubjectName: formData.subSubjectName === 'General' ? '' : formData.subSubjectName,
      teacherId: state.currentUser?.id || '',
      value: formData.value!,
      maxPossible: formData.maxPossible!,
      coefficient: formData.coefficient!,
      term: formData.term!,
      date: formData.date!,
      comment: formData.comment
    };
    setGrades([...state.grades, newGrade]);
    setShowAdd(false);
    setFormData({
      ...formData,
      value: 0,
      comment: '',
      subSubjectName: ''
    });
  };

  const removeGrade = (id: string) => {
    if(confirm('Are you sure you want to delete this grade entry?')) {
      setGrades(state.grades.filter(g => g.id !== id));
    }
  };

  // --- EXCEL EXPORT LOGIC ---
  const handleExcelExport = () => {
    if (!selectedStudent) return;

    let html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <style>
          .header { background-color: #1e293b; color: #ffffff; font-weight: bold; border: 1px solid #000; }
          .subject-row { background-color: #f1f5f9; font-weight: bold; }
          .module-cell { color: #64748b; font-style: italic; }
          .mark-cell { text-align: center; font-weight: bold; }
          .note-cell { font-size: 10px; color: #94a3b8; }
          td { border: 1px solid #e2e8f0; padding: 5px; }
        </style>
      </head>
      <body>
        <table>
          <tr><td colspan="4" style="font-size: 18px; font-weight: bold;">Digital Gradebook: ${selectedStudent.name}</td></tr>
          <tr><td colspan="4">Academic Year: 2023-2024</td></tr>
          <tr><td></td></tr>
          <tr class="header">
            <td>Subject / Module</td>
            ${terms.map(t => `<td>${t} (Mark/Notes)</td>`).join('')}
          </tr>
    `;

    gradebookData.forEach(({ subject, modules, termAverages }) => {
      // Subject Row
      html += `<tr class="subject-row">
        <td>${subject.name.toUpperCase()} (AVG)</td>
        ${termAverages.map(avg => `<td class="mark-cell">${avg !== null ? avg.toFixed(2) : '---'}</td>`).join('')}
      </tr>`;

      // Module Rows
      modules.forEach(module => {
        html += `<tr>
          <td class="module-cell">&nbsp;&nbsp;${module.name}</td>
          ${module.moduleTerms.map(mt => {
            const cellContent = mt.grades.map(g => `${g.value}/${g.maxPossible} [${g.comment || ''}]`).join(' | ');
            return `<td>${cellContent || '---'}</td>`;
          }).join('')}
        </tr>`;
      });
    });

    html += `</table></body></html>`;

    const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Gradebook_${selectedStudent.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- IMPORT NOTES LOGIC ---
  const handleImportNotes = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      // Simple CSV/Text Parsing: format "Subject,Term,Module,Note"
      const lines = text.split('\n');
      const updatedGrades = [...state.grades];
      let matchCount = 0;

      lines.forEach(line => {
        const [subName, term, modName, note] = line.split(',').map(s => s?.trim());
        if (!subName || !term || !note) return;

        // Try to find a grade that matches these criteria for the current student
        const targetGrade = updatedGrades.find(g => {
          const subject = state.subjects.find(s => s.id === g.subjectId);
          const isSubMatch = subject?.name.toLowerCase() === subName.toLowerCase();
          const isTermMatch = g.term.toLowerCase() === term.toLowerCase();
          const isModMatch = (g.subSubjectName || '').toLowerCase() === (modName === 'General' ? '' : modName.toLowerCase());
          const isStudentMatch = g.studentId === selectedStudentId;
          return isSubMatch && isTermMatch && isModMatch && isStudentMatch;
        });

        if (targetGrade) {
          targetGrade.comment = note;
          matchCount++;
        }
      });

      setGrades(updatedGrades);
      setIsImporting(false);
      alert(`Successfully updated ${matchCount} remarks matching existing assessment records.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 no-print">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Digital Gradebook</h1>
          <p className="text-slate-500 font-medium">Manage academic performance and bulk-import teacher remarks.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
           <select 
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="flex-1 md:flex-none bg-white border-2 border-slate-200 rounded-xl px-4 py-2.5 font-black text-slate-900 focus:border-indigo-500 outline-none shadow-sm"
           >
             {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
           </select>

           <div className="flex gap-2">
             <button 
                onClick={handleExcelExport}
                className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-bold uppercase text-[10px] tracking-widest hover:bg-emerald-700 transition-all shadow-lg active:scale-95 flex items-center"
             >
               <span className="mr-2">📊</span> Excel
             </button>
             
             <label className="cursor-pointer bg-blue-600 text-white px-4 py-2.5 rounded-xl font-bold uppercase text-[10px] tracking-widest hover:bg-blue-700 transition-all shadow-lg active:scale-95 flex items-center">
               <span className="mr-2">{isImporting ? '⌛' : '📥'}</span> 
               Import Notes
               <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                accept=".txt,.csv" 
                onChange={handleImportNotes}
               />
             </label>

             <button 
              onClick={() => {
                setFormData({ ...formData, studentId: selectedStudentId });
                setShowAdd(true);
              }}
              className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-black uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl active:scale-95 flex items-center"
             >
              <span className="mr-2">+</span> Mark
             </button>
           </div>
        </div>
      </div>

      {/* Note format helper */}
      <div className="bg-slate-50 p-4 rounded-2xl border border-dashed border-slate-200 no-print">
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">💡 Pro Tip: Note Import Format (CSV)</p>
        <code className="text-[10px] font-mono text-slate-500 bg-white px-2 py-1 rounded border border-slate-100">
          Mathematics, Term 1, Algebra, Outstanding progress this month!
        </code>
      </div>

      {selectedStudent ? (
        <div className="bg-white rounded-[32px] border-2 border-slate-100 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white font-black text-[10px] uppercase tracking-[0.2em]">
                  <th className="px-8 py-6 sticky left-0 bg-slate-900 z-10 w-64 border-r border-slate-800">Subject / Module</th>
                  {terms.map(term => (
                    <th key={term} className="px-8 py-6 text-center border-r border-slate-800">{term}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {gradebookData.map(({ subject, modules, termAverages }) => (
                  <React.Fragment key={subject.id}>
                    <tr className="bg-slate-50/80 group">
                      <td className="px-8 py-6 sticky left-0 bg-slate-50/80 z-10 font-black text-slate-900 uppercase tracking-tighter border-r border-slate-100">
                        <div className="flex items-center space-x-2">
                           <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                           <span>{subject.name}</span>
                        </div>
                      </td>
                      {termAverages.map((avg, i) => (
                        <td key={i} className="px-8 py-6 text-center border-r border-slate-100 bg-slate-50/30">
                          {avg !== null ? (
                            <div className="flex flex-col items-center">
                              <span className={`text-xl font-black ${avg >= 10 ? 'text-slate-900' : 'text-red-600'}`}>
                                {avg.toFixed(2)}
                              </span>
                              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Weighted Avg</span>
                            </div>
                          ) : (
                            <span className="text-slate-300 font-bold">---</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {modules.map((module, mIdx) => (
                      <tr key={mIdx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-12 py-5 sticky left-0 bg-white group-hover:bg-slate-50/50 z-10 border-r border-slate-100 italic font-medium text-slate-500 text-sm">
                          {module.name}
                        </td>
                        {module.moduleTerms.map((mt, tIdx) => (
                          <td key={tIdx} className="px-6 py-4 border-r border-slate-100">
                            <div className="flex flex-col space-y-2">
                              {mt.grades.map(grade => (
                                <div key={grade.id} className="relative group/grade bg-white p-3 rounded-2xl border-2 border-slate-100 shadow-sm hover:border-indigo-200 transition-all">
                                  <div className="flex justify-between items-start">
                                    <div className="flex flex-col">
                                      <span className={`text-lg font-black ${grade.value >= 10 ? 'text-slate-900' : 'text-red-600'}`}>
                                        {grade.value} <span className="text-slate-300 font-bold text-xs">/ {grade.maxPossible}</span>
                                      </span>
                                      <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter">Coef: {grade.coefficient}</span>
                                    </div>
                                    <button 
                                      onClick={() => removeGrade(grade.id)}
                                      className="opacity-0 group-hover/grade:opacity-100 text-slate-300 hover:text-red-500 transition-all text-sm p-1"
                                    >
                                      &times;
                                    </button>
                                  </div>
                                  {grade.comment && (
                                    <div className="mt-2 text-[10px] text-slate-500 italic leading-snug border-t border-slate-50 pt-2">
                                      "{grade.comment}"
                                    </div>
                                  )}
                                </div>
                              ))}
                              {mt.grades.length === 0 && (
                                <button 
                                  onClick={() => {
                                    setFormData({ 
                                      ...formData, 
                                      term: mt.term, 
                                      subjectId: subject.id, 
                                      subSubjectName: module.name === 'General' ? '' : module.name 
                                    });
                                    setShowAdd(true);
                                  }}
                                  className="w-full h-10 border-2 border-dashed border-slate-100 rounded-xl text-slate-300 hover:border-indigo-200 hover:text-indigo-400 transition-all flex items-center justify-center font-bold text-xs"
                                >
                                  +
                                </button>
                              )}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="p-20 text-center bg-white rounded-[40px] border-4 border-dashed border-slate-100">
           <p className="text-slate-400 font-bold uppercase tracking-widest">Select a student to view their digital gradebook</p>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg p-8 animate-in fade-in zoom-in-95">
             <div className="flex justify-between items-center mb-8">
               <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Enter Academic Mark</h3>
               <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-900 text-4xl font-light">&times;</button>
             </div>
             
             <form onSubmit={handleAdd} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Subject</label>
                    <select 
                      className="w-full border-2 border-slate-100 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-bold transition-all"
                      value={formData.subjectId}
                      onChange={e => {
                        const subId = e.target.value;
                        const sub = state.subjects.find(s => s.id === subId);
                        setFormData({
                          ...formData, 
                          subjectId: subId, 
                          subSubjectName: sub?.subSubjects && sub.subSubjects.length > 0 ? sub.subSubjects[0] : ''
                        });
                      }}
                    >
                      {state.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Module / Sub-Subject</label>
                    <select 
                      className="w-full border-2 border-slate-100 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-black text-indigo-600 transition-all"
                      value={formData.subSubjectName}
                      onChange={e => setFormData({...formData, subSubjectName: e.target.value})}
                    >
                      <option value="">General</option>
                      {state.subjects.find(s => s.id === formData.subjectId)?.subSubjects?.map(ss => <option key={ss} value={ss}>{ss}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-slate-50 p-4 rounded-2xl border-2 border-slate-100">
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 text-center">Score Obtained</label>
                    <input 
                      type="number" 
                      step="0.25"
                      className="w-full bg-transparent text-center focus:outline-none font-black text-4xl text-indigo-600"
                      value={formData.value}
                      onChange={e => setFormData({...formData, value: parseFloat(e.target.value)})}
                    />
                   </div>
                   <div className="bg-slate-50 p-4 rounded-2xl border-2 border-slate-100">
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 text-center">Out of</label>
                    <input 
                      type="number" 
                      className="w-full bg-transparent text-center focus:outline-none font-black text-4xl text-slate-400"
                      value={formData.maxPossible}
                      onChange={e => setFormData({...formData, maxPossible: parseFloat(e.target.value)})}
                    />
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Term</label>
                    <select 
                      className="w-full border-2 border-slate-100 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-bold transition-all"
                      value={formData.term}
                      onChange={e => setFormData({...formData, term: e.target.value})}
                    >
                      {terms.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Weight / Coef</label>
                    <input 
                      type="number" 
                      className="w-full border-2 border-slate-100 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-bold transition-all"
                      value={formData.coefficient}
                      onChange={e => setFormData({...formData, coefficient: parseFloat(e.target.value)})}
                    />
                  </div>
                </div>

                <div>
                   <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Teacher Note</label>
                   <textarea 
                    className="w-full border-2 border-slate-100 rounded-xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none h-20 bg-slate-50 font-medium transition-all"
                    placeholder="Specific observations..."
                    value={formData.comment}
                    onChange={e => setFormData({...formData, comment: e.target.value})}
                   />
                </div>

                <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-slate-100">
                  <button type="button" onClick={() => setShowAdd(false)} className="px-6 py-3 text-slate-500 hover:text-slate-800 font-black uppercase text-xs tracking-widest">Discard</button>
                  <button type="submit" className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-600 shadow-xl transition-all">Record Mark</button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GradeManagementView;
