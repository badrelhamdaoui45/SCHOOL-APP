
import React, { useState, useMemo, useRef } from 'react';
import { AppState, UserRole, User, Subject, Grade } from '../types';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface BulletinViewProps {
  state: AppState;
}

const BulletinView: React.FC<BulletinViewProps> = ({ state }) => {
  const isStudent = state.currentUser?.role === UserRole.STUDENT;
  const bulletinRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    isStudent ? state.currentUser!.id : (state.users.filter(u => u.role === UserRole.STUDENT)[0]?.id || '')
  );
  const [selectedTerm, setSelectedTerm] = useState<string>('Term 1');

  const students = state.users.filter(u => u.role === UserRole.STUDENT);
  const selectedStudent = state.users.find(u => u.id === selectedStudentId);

  // Advanced Calculation Logic for the Official Bulletin
  const bulletinData = useMemo(() => {
    if (!selectedStudentId) return null;

    const termGrades = state.grades.filter(
      g => g.studentId === selectedStudentId && g.term === selectedTerm
    );

    const subjectGroups: Record<string, { 
      subject: Subject, 
      grades: Grade[], 
      weightedSum: number, 
      maxSum: number,
      coefficientTotal: number,
      moduleDetails: { 
        name: string, 
        avg: number, 
        notes: string[] 
      }[]
    }> = {};

    termGrades.forEach(grade => {
      const subject = state.subjects.find(s => s.id === grade.subjectId);
      if (!subject) return;

      if (!subjectGroups[subject.id]) {
        subjectGroups[subject.id] = {
          subject,
          grades: [],
          weightedSum: 0,
          maxSum: 0,
          coefficientTotal: 0,
          moduleDetails: []
        };
      }

      const group = subjectGroups[subject.id];
      group.grades.push(grade);
      
      // Auto Grade Calculation: Sum up weighted values
      group.weightedSum += grade.value * grade.coefficient;
      group.maxSum += grade.maxPossible * grade.coefficient;
      group.coefficientTotal += grade.coefficient;

      // Group module details
      const modName = grade.subSubjectName || 'General';
      let mod = group.moduleDetails.find(m => m.name === modName);
      if (!mod) {
        mod = { name: modName, avg: 0, notes: [] };
        group.moduleDetails.push(mod);
      }
      // Simple average for module display within the subject
      const modGrades = group.grades.filter(g => (g.subSubjectName || 'General') === modName);
      mod.avg = (modGrades.reduce((a, b) => a + b.value, 0) / modGrades.reduce((a, b) => a + b.maxPossible, 0)) * 20;
      if (grade.comment) mod.notes.push(grade.comment);
    });

    const rows = Object.values(subjectGroups).map(group => {
      // Final Subject Average calculation (Weighted)
      const subjectAverage = (group.weightedSum / group.maxSum) * 20;
      
      return {
        ...group,
        subjectAverage: parseFloat(subjectAverage.toFixed(2)),
        consolidatedNotes: group.moduleDetails.flatMap(m => m.notes).join('; ')
      };
    });

    // Overall Weighted Average Calculation
    const totalWeight = rows.reduce((acc, row) => acc + row.coefficientTotal, 0);
    const weightedAverageSum = rows.reduce((acc, row) => acc + (row.subjectAverage * row.coefficientTotal), 0);
    const overallAverage = totalWeight > 0 ? weightedAverageSum / totalWeight : 0;

    return {
      rows,
      overallAverage: parseFloat(overallAverage.toFixed(2)),
      totalWeight
    };
  }, [selectedStudentId, selectedTerm, state.grades, state.subjects]);

  const handleExportPDF = async () => {
    if (!bulletinRef.current) return;
    setIsGenerating(true);
    try {
      const element = bulletinRef.current;
      const canvas = await html2canvas(element, {
        scale: 3, 
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const imgHeightInPdf = (canvasHeight * pdfWidth) / canvasWidth;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeightInPdf, undefined, 'FAST');
      pdf.output('dataurlnewwindow');
    } catch (error) {
      console.error('PDF Generation Error:', error);
      alert('Failed to generate official report.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 no-print">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Bulletin Académique</h1>
          <p className="text-slate-500 font-medium">Generate professional report cards with auto-calculated weighted averages.</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          {!isStudent && (
            <select 
              className="flex-1 md:flex-none border-2 border-slate-200 rounded-xl p-3 bg-white text-sm font-bold outline-none shadow-sm focus:ring-2 focus:ring-indigo-500"
              value={selectedStudentId}
              onChange={e => setSelectedStudentId(e.target.value)}
            >
              <option value="">Select Student...</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          )}
          <select 
            className="flex-1 md:flex-none border-2 border-slate-200 rounded-xl p-3 bg-white text-sm font-bold outline-none shadow-sm focus:ring-2 focus:ring-indigo-500"
            value={selectedTerm}
            onChange={e => setSelectedTerm(e.target.value)}
          >
            <option>Term 1</option>
            <option>Term 2</option>
            <option>Term 3</option>
          </select>
          <button 
            onClick={handleExportPDF}
            disabled={isGenerating || !bulletinData}
            className={`flex-1 md:flex-none bg-slate-900 text-white px-8 py-3 rounded-xl font-black uppercase tracking-widest transition-all shadow-xl flex items-center justify-center min-w-[200px] ${
              (isGenerating || !bulletinData) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-indigo-700 active:scale-95'
            }`}
          >
            {isGenerating ? 'Generating...' : '📄 Export Official PDF'}
          </button>
        </div>
      </div>

      {bulletinData && selectedStudent ? (
        <div className="bg-slate-50 p-6 md:p-12 rounded-[40px] border-4 border-white shadow-2xl overflow-hidden">
          <div 
            ref={bulletinRef}
            className="bg-white p-12 md:p-16 rounded shadow-sm border border-slate-100 mx-auto max-w-[850px] bulletin-container relative"
          >
            {/* Professional Header */}
            <div className="border-b-4 border-slate-900 pb-8 mb-10 flex justify-between items-end">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-2xl">E</div>
                  <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">EduManage Pro</h2>
                </div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
                  Academic Department • 123 Education Drive • City 45000<br/>
                  Phone: +1 555-SCHOOL • Web: www.edumanage.pro
                </div>
              </div>
              <div className="text-right">
                <div className="bg-slate-900 text-white px-6 py-3 rounded-xl mb-3 shadow-lg inline-block">
                  <h3 className="text-xl font-black uppercase tracking-widest">Transcript of Records</h3>
                </div>
                <p className="text-xs font-black text-slate-900 uppercase">{selectedTerm} / Session 2023-24</p>
              </div>
            </div>

            {/* Student Info Box */}
            <div className="grid grid-cols-4 gap-4 mb-10">
              <div className="col-span-3 bg-slate-50 p-8 rounded-3xl border border-slate-200">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] uppercase text-slate-400 font-black tracking-widest mb-1">Full Legal Name</p>
                    <p className="text-2xl font-black text-slate-900 uppercase">{selectedStudent.name}</p>
                    <p className="text-xs text-slate-500 mt-2 font-bold">Registration ID: {selectedStudent.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase text-slate-400 font-black tracking-widest mb-1">Academic Level</p>
                    <p className="text-xl font-black text-indigo-600 uppercase">Grade 10-A</p>
                    <p className="text-[10px] text-slate-500 font-bold mt-2">Active Enrollment Status</p>
                  </div>
                </div>
              </div>
              <div className="bg-indigo-600 p-6 rounded-3xl text-white flex flex-col justify-center items-center text-center shadow-xl">
                 <p className="text-[9px] font-black uppercase tracking-widest mb-2 opacity-80">Guardian</p>
                 <p className="text-xs font-black uppercase leading-tight">{selectedStudent.parentName || 'N/A'}</p>
                 <p className="text-[10px] mt-1 font-bold">{selectedStudent.parentPhone || '-'}</p>
              </div>
            </div>

            {/* Main Grades Table */}
            <div className="mb-10 rounded-2xl border-2 border-slate-900 overflow-hidden shadow-2xl">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white font-black text-[11px] uppercase tracking-widest">
                    <th className="p-6 text-left w-1/2">Subject & Module Remarks</th>
                    <th className="p-6 text-center w-16">Coef.</th>
                    <th className="p-6 text-center w-32">Average / 20</th>
                    <th className="p-6 text-left">Observations</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-slate-100">
                  {bulletinData.rows.map((row, idx) => (
                    <tr key={idx} className="bg-white hover:bg-slate-50/50 transition-colors">
                      <td className="p-6 align-top">
                        <div className="mb-4">
                           <h4 className="font-black text-slate-900 text-lg uppercase tracking-tight mb-1">{row.subject.name}</h4>
                           <div className="h-1 w-12 bg-indigo-500 rounded-full"></div>
                        </div>
                        <div className="space-y-3">
                           {row.moduleDetails.map((mod, midx) => (
                             <div key={midx} className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex justify-between items-start">
                                <div>
                                  <p className="text-[9px] font-black text-indigo-600 uppercase tracking-widest mb-0.5">Module</p>
                                  <p className="text-xs font-bold text-slate-800">{mod.name}</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-xs font-black text-slate-900">{mod.avg.toFixed(1)}/20</p>
                                </div>
                             </div>
                           ))}
                        </div>
                      </td>
                      <td className="p-6 text-center align-top font-black text-slate-600">
                        {row.coefficientTotal}
                      </td>
                      <td className="p-6 text-center align-top">
                        <div className={`border-2 ${row.subjectAverage >= 10 ? 'border-slate-900' : 'border-red-600 bg-red-50'} inline-block px-4 py-2 rounded-xl font-black text-xl shadow-sm`}>
                          <span className={row.subjectAverage >= 10 ? 'text-slate-900' : 'text-red-600'}>
                            {row.subjectAverage.toFixed(2)}
                          </span>
                        </div>
                      </td>
                      <td className="p-6 align-top italic text-[11px] text-slate-500 leading-relaxed font-medium">
                        "{row.consolidatedNotes || 'Participation satisfaisante.'}"
                      </td>
                    </tr>
                  ))}
                </tbody>
                {bulletinData.rows.length > 0 && (
                  <tfoot className="bg-slate-900 text-white font-black">
                    <tr>
                      <td colSpan={2} className="p-8 text-right uppercase tracking-[0.4em] text-[10px]">Weighted General Average</td>
                      <td className="p-8 text-center text-4xl font-black border-x border-slate-800">
                        {bulletinData.overallAverage.toFixed(2)}
                      </td>
                      <td className="p-8 text-left bg-slate-800">
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase tracking-widest text-slate-400">Verdict:</p>
                          <p className={`text-xl font-black uppercase tracking-tighter ${bulletinData.overallAverage >= 10 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {bulletinData.overallAverage >= 10 ? 'ADMITTED / PASS' : 'REPEAT / FAIL'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {/* Signature & Seal Area */}
            <div className="grid grid-cols-3 gap-16 mt-16 pt-12 border-t-2 border-slate-100">
               <div className="text-center">
                 <p className="text-[9px] font-black uppercase text-slate-400 mb-16 tracking-widest">Class Teacher Signature</p>
                 <div className="h-0.5 bg-slate-200 w-full mb-3"></div>
                 <p className="text-[9px] text-slate-900 font-black uppercase tracking-widest">Visa & Comments</p>
               </div>
               
               <div className="text-center relative group">
                 <p className="text-[9px] font-black uppercase text-slate-400 mb-16 tracking-widest">School Direction Stamp</p>
                 
                 {/* Visual Stamp Component */}
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-12deg] pointer-events-none opacity-80">
                    <div className="w-32 h-32 border-4 border-indigo-600/50 rounded-full flex flex-col items-center justify-center p-2">
                        <div className="w-28 h-28 border-[2px] border-dashed border-indigo-600/40 rounded-full flex flex-col items-center justify-center text-center p-2">
                            <span className="text-[6px] font-black text-indigo-600/60 uppercase leading-none">EduManage Academic Center</span>
                            <span className="text-xs font-black text-indigo-600 uppercase my-0.5 shadow-sm">OFFICIAL SEAL</span>
                            <span className="text-[6px] font-bold text-indigo-600/60 uppercase leading-none">Certified Record Suite</span>
                        </div>
                    </div>
                 </div>

                 <div className="h-0.5 bg-slate-900 w-full mb-3 shadow-sm"></div>
                 <p className="text-[9px] text-slate-900 font-black uppercase tracking-widest italic">Le Directeur de l'Ecole</p>
               </div>

               <div className="text-center">
                 <p className="text-[9px] font-black uppercase text-slate-400 mb-16 tracking-widest">Guardian Approval</p>
                 <div className="h-0.5 bg-slate-200 w-full mb-3"></div>
                 <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Signature & Date</p>
               </div>
            </div>

            <div className="mt-20 text-center border-t border-slate-50 pt-8">
               <p className="text-[9px] text-slate-300 font-bold tracking-[0.5em] uppercase">Document Original Certifié - ID: {Math.random().toString(36).substr(2, 8).toUpperCase()}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-48 bg-white rounded-[40px] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center">
           <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center text-6xl mb-8 grayscale opacity-40">📜</div>
           <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tighter mb-4">Awaiting Student Selection</h3>
           <p className="text-slate-400 font-medium text-lg max-w-sm">Please select a student to visualize their academic achievements and generate the official transcript.</p>
        </div>
      )}

      <style>{`
        @media print {
          body { background: white !important; margin: 0 !important; }
          .no-print { display: none !important; }
          .bulletin-container { 
            box-shadow: none !important; 
            border: none !important; 
            max-width: 100% !important; 
            padding: 15mm !important;
            margin: 0 !important;
          }
        }
      `}</style>
    </div>
  );
};

export default BulletinView;
