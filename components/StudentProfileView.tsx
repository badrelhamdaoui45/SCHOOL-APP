
import React, { useState, useRef, useMemo } from 'react';
import { AppState, Payment, PaymentStatus, UserRole } from '../types';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface StudentProfileViewProps {
  state: AppState;
}

const StudentProfileView: React.FC<StudentProfileViewProps> = ({ state }) => {
  const student = state.currentUser;
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  if (!student) return null;

  const studentPayments = state.payments.filter(p => p.studentId === student.id);
  const studentClass = state.classes.find(c => c.id === student.classId);

  const financialSummary = useMemo(() => {
    const totalPaid = studentPayments.filter(p => p.status === PaymentStatus.PAID).reduce((sum, p) => sum + p.amount, 0);
    const annualFee = studentClass?.annualFee || 0;
    const balance = annualFee - totalPaid;
    const completionRate = annualFee > 0 ? (totalPaid / annualFee) * 100 : 0;
    return { totalPaid, annualFee, balance, completionRate };
  }, [studentPayments, studentClass]);

  const handleExportInvoicePDF = async (payment: Payment) => {
    setSelectedPayment(payment);
    setIsGenerating(true);
    
    setTimeout(async () => {
      if (!invoiceRef.current) {
        setIsGenerating(false);
        return;
      }

      try {
        const element = invoiceRef.current;
        const canvas = await html2canvas(element, {
          scale: 3,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff'
        });

        const imgData = canvas.toDataURL('image/png', 1.0);
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'px',
          format: 'a4'
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const imgHeightInPdf = (canvasHeight * pdfWidth) / canvasWidth;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeightInPdf, undefined, 'FAST');
        
        const blobUrl = pdf.output('bloburl');
        window.open(blobUrl, '_blank');
      } catch (error) {
        console.error('Error generating Invoice PDF:', error);
        alert('Failed to generate PDF. Please try again.');
      } finally {
        setIsGenerating(false);
      }
    }, 100);
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Profile Header Card */}
      <div className="bg-white rounded-[40px] p-10 border-2 border-slate-100 shadow-xl flex flex-col md:flex-row items-start gap-10 no-print">
        <div className="w-40 h-40 rounded-[32px] bg-slate-900 flex flex-col items-center justify-center text-6xl text-white font-black border-8 border-white shadow-2xl shrink-0 relative overflow-hidden group">
          <span className="z-10">{student.name.charAt(0)}</span>
          <div className="absolute inset-0 bg-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-black uppercase tracking-widest cursor-pointer">Edit Photo</div>
        </div>
        
        <div className="flex-1 space-y-6">
          <div>
            <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-2">{student.name}</h1>
            <p className="text-indigo-600 font-black text-xs tracking-[0.4em] uppercase">Student Profile / Academic Identity</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Registration #</p>
              <p className="font-bold text-slate-700 font-mono">{student.registrationNumber || student.id}</p>
            </div>
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Class</p>
              <p className="font-bold text-slate-700">{studentClass?.name || 'Unassigned'}</p>
            </div>
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">D.O.B</p>
              <p className="font-bold text-slate-700">{student.dateOfBirth || '—'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 no-print">
        {/* Contact Info */}
        <div className="lg:col-span-2 space-y-8">
           <div className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-sm space-y-8">
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter flex items-center">
                 <span className="mr-3">📍</span> Contact & Personal Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-4">
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Home Address</p>
                      <p className="text-sm font-bold text-slate-700">{student.address || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Email</p>
                      <p className="text-sm font-bold text-slate-700">{student.email}</p>
                    </div>
                 </div>
                 <div className="space-y-4">
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Gender</p>
                      <p className="text-sm font-bold text-slate-700">{student.gender || '—'}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Emergency Contact</p>
                      <p className="text-sm font-black text-red-600 uppercase mb-0.5">{student.emergencyContactName || '—'}</p>
                      <p className="text-lg font-black text-slate-900">{student.emergencyContactPhone || '—'}</p>
                    </div>
                 </div>
              </div>
           </div>

           {/* Financial History */}
           <div className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-sm overflow-hidden">
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-6 flex items-center">
                 <span className="mr-3">💰</span> Payment Ledger
              </h3>
              <table className="w-full text-left text-sm">
                 <thead className="bg-slate-50 border-b border-slate-100">
                    <tr className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                       <th className="px-4 py-4">Invoice #</th>
                       <th className="px-4 py-4">Category</th>
                       <th className="px-4 py-4">Date</th>
                       <th className="px-4 py-4 text-right">Amount</th>
                       <th className="px-4 py-4 text-center">Receipt</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                    {studentPayments.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-4 font-mono text-xs font-bold text-slate-400">{p.invoiceNumber}</td>
                        <td className="px-4 py-4">
                           <span className="bg-indigo-50 text-indigo-700 text-[8px] font-black uppercase px-2 py-1 rounded tracking-tighter">{p.type}</span>
                        </td>
                        <td className="px-4 py-4 text-slate-500 font-medium">{p.date}</td>
                        <td className="px-4 py-4 text-right font-black text-slate-900">${p.amount.toFixed(2)}</td>
                        <td className="px-4 py-4 text-center">
                           <button onClick={() => handleExportInvoicePDF(p)} className="text-indigo-600 hover:text-indigo-800 text-lg transition-transform hover:scale-125">📄</button>
                        </td>
                      </tr>
                    ))}
                    {studentPayments.length === 0 && (
                      <tr><td colSpan={5} className="p-10 text-center text-slate-300 italic">No transactions found.</td></tr>
                    )}
                 </tbody>
              </table>
           </div>
        </div>

        {/* Financial Summary Sidebar */}
        <div className="space-y-8">
           <div className="bg-slate-900 rounded-[32px] p-8 text-white shadow-2xl relative overflow-hidden">
              <div className="relative z-10">
                 <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mb-8">Financial Overview</h4>
                 
                 <div className="space-y-6">
                    <div>
                       <p className="text-[9px] font-black text-white/30 uppercase mb-1">Total Academic Fee</p>
                       <p className="text-3xl font-black text-white">${financialSummary.annualFee.toFixed(0)}</p>
                    </div>
                    
                    <div className="pt-6 border-t border-white/5 flex justify-between">
                       <div>
                          <p className="text-[8px] font-black text-white/30 uppercase mb-1">Paid to Date</p>
                          <p className="text-xl font-black text-emerald-400">${financialSummary.totalPaid.toFixed(0)}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-[8px] font-black text-white/30 uppercase mb-1">Outstanding</p>
                          <p className="text-xl font-black text-amber-400">${financialSummary.balance.toFixed(0)}</p>
                       </div>
                    </div>

                    <div className="space-y-2">
                       <div className="flex justify-between items-center">
                          <span className="text-[9px] font-black uppercase text-white/40 tracking-widest">Payment Progress</span>
                          <span className="text-[10px] font-black text-indigo-400">{financialSummary.completionRate.toFixed(0)}%</span>
                       </div>
                       <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/5 p-0.5">
                          <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000" style={{ width: `${financialSummary.completionRate}%` }}></div>
                       </div>
                    </div>
                 </div>

                 <button className="w-full mt-10 bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-indigo-500 transition-all active:scale-95">Make Payment</button>
              </div>

              {/* Decorative circle */}
              <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
           </div>

           <div className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-sm">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Parent/Guardian Info</h4>
              <div className="space-y-6">
                 <div>
                    <p className="text-[9px] font-black text-slate-300 uppercase mb-1">Primary Guardian</p>
                    <p className="font-black text-slate-900 uppercase tracking-tight">{student.parentName || '---'}</p>
                 </div>
                 <div className="grid grid-cols-1 gap-4">
                    <div>
                       <p className="text-[9px] font-black text-slate-300 uppercase mb-1">Phone</p>
                       <p className="text-sm font-bold text-slate-700">{student.parentPhone || '---'}</p>
                    </div>
                    <div>
                       <p className="text-[9px] font-black text-slate-300 uppercase mb-1">Email</p>
                       <p className="text-xs font-bold text-indigo-600 truncate">{student.parentEmail || '---'}</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Hidden Invoice Container for PDF Capture */}
      <div style={{ position: 'absolute', left: '-9999px', top: '0' }}>
        {selectedPayment && (
          <div ref={invoiceRef} className="bg-white p-12 w-[800px]">
             {/* Same invoice design as before but with student details updated */}
             <div className="border-4 border-slate-900 p-10 relative overflow-hidden">
               <div className="flex justify-between items-start mb-12">
                  <div>
                     <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">EduManage Pro</h1>
                     <p className="text-sm font-bold text-indigo-600 tracking-widest uppercase">Official Payment Receipt</p>
                  </div>
                  <div className="text-right">
                     <p className="text-xs font-black uppercase text-slate-400">Invoice Number</p>
                     <p className="text-2xl font-mono font-bold text-slate-900">{selectedPayment.invoiceNumber}</p>
                     <p className="text-xs text-slate-500 mt-1">{selectedPayment.date}</p>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-12 mb-12">
                  <div>
                     <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-2">Student Information</p>
                     <p className="text-xl font-black text-slate-900 uppercase">{student.name}</p>
                     <p className="text-sm text-slate-600">Reg #: {student.registrationNumber || student.id}</p>
                     <p className="text-sm text-slate-600">Class: {studentClass?.name || 'Unassigned'}</p>
                  </div>
                  <div className="text-right">
                     <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-2">School Details</p>
                     <p className="text-sm font-bold text-slate-900">EduManage Academic Center</p>
                     <p className="text-sm text-slate-600">123 Education Blvd, Knowledge City</p>
                  </div>
               </div>

               <div className="mb-12">
                  <table className="w-full border-collapse">
                     <thead>
                        <tr className="border-b-2 border-slate-900">
                           <th className="py-3 text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">Description</th>
                           <th className="py-3 text-center text-[10px] font-black uppercase text-slate-400 tracking-widest">Type</th>
                           <th className="py-3 text-right text-[10px] font-black uppercase text-slate-400 tracking-widest">Amount</th>
                        </tr>
                     </thead>
                     <tbody>
                        <tr className="border-b border-slate-100">
                           <td className="py-6">
                              <p className="font-bold text-slate-900 text-lg">{selectedPayment.description || 'Academic Service Fee'}</p>
                              <p className="text-xs text-slate-400 mt-1">Transaction verified on {selectedPayment.date}</p>
                           </td>
                           <td className="py-6 text-center">
                              <span className="text-sm font-black text-slate-600 uppercase bg-slate-100 px-3 py-1 rounded">{selectedPayment.type}</span>
                           </td>
                           <td className="py-6 text-right font-black text-2xl text-slate-900">${selectedPayment.amount.toFixed(2)}</td>
                        </tr>
                     </tbody>
                     <tfoot>
                        <tr>
                           <td colSpan={2} className="py-8 text-right font-black uppercase text-sm tracking-widest">Total Paid</td>
                           <td className="py-8 text-right text-4xl font-black text-slate-900">${selectedPayment.amount.toFixed(2)}</td>
                        </tr>
                     </tfoot>
                  </table>
               </div>
               
               <div className="flex justify-between items-center mt-20">
                  <div className={`border-4 ${selectedPayment.status === PaymentStatus.PAID ? 'border-green-600 text-green-600' : 'border-amber-600 text-amber-600'} px-6 py-2 font-black text-2xl uppercase tracking-[0.3em] rotate-[-5deg] opacity-80 inline-block`}>
                     {selectedPayment.status}
                  </div>
                  <div className="text-center w-64 border-t-2 border-slate-200 pt-4">
                     <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Official Cashier Signature</p>
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentProfileView;
