
import React, { useState, useRef } from 'react';
import { AppState, Payment, PaymentType, PaymentStatus, UserRole } from '../types';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface PaymentManagementViewProps {
  state: AppState;
  setPayments: (p: Payment[]) => void;
}

const PaymentManagementView: React.FC<PaymentManagementViewProps> = ({ state, setPayments }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState<Partial<Payment>>({
    studentId: state.users.find(u => u.role === UserRole.STUDENT)?.id || '',
    amount: 0,
    type: PaymentType.INSCRIPTION,
    status: PaymentStatus.PAID,
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const students = state.users.filter(u => u.role === UserRole.STUDENT);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newPayment: Payment = {
      id: Math.random().toString(36).substr(2, 9),
      studentId: formData.studentId!,
      amount: formData.amount!,
      type: formData.type!,
      status: formData.status!,
      date: formData.date!,
      description: formData.description || '',
      invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
    };
    setPayments([...state.payments, newPayment]);
    setShowAdd(false);
  };

  const handleExportInvoicePDF = async (payment: Payment) => {
    setSelectedPayment(payment);
    setIsGenerating(true);
    
    // We need to wait for React to render the selectedPayment in the hidden container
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
    <div className="space-y-6">
      <div className="flex justify-between items-end no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Financial Management</h1>
          <p className="text-slate-500">Track student payments for enrollment, tuition, and transport.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors shadow-sm"
        >
          + Record Payment
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm no-print">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Student</th>
              <th className="px-6 py-4">Invoice #</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.payments.map(payment => {
              const student = state.users.find(u => u.id === payment.studentId);
              return (
                <tr key={payment.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-800">{student?.name}</td>
                  <td className="px-6 py-4 text-slate-500 font-mono text-xs">{payment.invoiceNumber}</td>
                  <td className="px-6 py-4 text-slate-600">
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-bold uppercase">{payment.type}</span>
                  </td>
                  <td className="px-6 py-4 font-black text-slate-900">${payment.amount}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${
                      payment.status === PaymentStatus.PAID ? 'bg-green-100 text-green-700' : 
                      payment.status === PaymentStatus.PENDING ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      disabled={isGenerating}
                      onClick={() => handleExportInvoicePDF(payment)}
                      className="text-indigo-600 hover:text-indigo-800 font-bold text-xs flex items-center justify-end ml-auto disabled:opacity-50"
                    >
                      <span className="mr-1">{isGenerating && selectedPayment?.id === payment.id ? '⌛' : '📄'}</span> 
                      {isGenerating && selectedPayment?.id === payment.id ? 'Opening PDF...' : 'Open PDF Invoice'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {state.payments.length === 0 && <div className="p-12 text-center text-slate-400 italic">No payments recorded.</div>}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 no-print">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-xl font-bold">Record Transaction</h3>
               <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
             </div>
             <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Student</label>
                  <select 
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                    value={formData.studentId}
                    onChange={e => setFormData({...formData, studentId: e.target.value})}
                  >
                    {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Payment Type</label>
                    <select 
                      className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                      value={formData.type}
                      onChange={e => setFormData({...formData, type: e.target.value as PaymentType})}
                    >
                      {Object.values(PaymentType).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Status</label>
                    <select 
                      className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none bg-white font-bold"
                      value={formData.status}
                      onChange={e => setFormData({...formData, status: e.target.value as PaymentStatus})}
                    >
                      {Object.values(PaymentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Amount ($)</label>
                  <input 
                    type="number"
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none font-black text-lg"
                    value={formData.amount}
                    onChange={e => setFormData({...formData, amount: parseFloat(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Description</label>
                  <textarea 
                    className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none h-20"
                    placeholder="Reference for this payment..."
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  />
                </div>
                <div className="flex justify-end space-x-3 mt-8">
                  <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-slate-600 font-medium">Cancel</button>
                  <button type="submit" className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-bold">Save Transaction</button>
                </div>
             </form>
          </div>
        </div>
      )}

      {/* Hidden Invoice Container for PDF Capture */}
      <div style={{ position: 'absolute', left: '-9999px', top: '0' }}>
        {selectedPayment && (
          <div ref={invoiceRef} className="bg-white p-12 w-[800px]">
            <div className="border-4 border-slate-900 p-10 relative overflow-hidden">
               {/* Header */}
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

               {/* Bill To */}
               <div className="grid grid-cols-2 gap-12 mb-12">
                  <div>
                     <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-2">Student Information</p>
                     <p className="text-xl font-black text-slate-900 uppercase">
                       {state.users.find(u => u.id === selectedPayment.studentId)?.name}
                     </p>
                     <p className="text-sm text-slate-600">ID: {selectedPayment.studentId}</p>
                     <p className="text-sm text-slate-600">Class: Grade 10-A</p>
                  </div>
                  <div className="text-right">
                     <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-2">School Details</p>
                     <p className="text-sm font-bold text-slate-900">EduManage Academic Center</p>
                     <p className="text-sm text-slate-600">123 Education Blvd, Knowledge City</p>
                     <p className="text-sm text-slate-600">+1 (555) 000-SCHOOL</p>
                  </div>
               </div>

               {/* Table */}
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

               {/* Status Stamp */}
               <div className="flex justify-between items-center mt-20">
                  <div className={`border-4 ${selectedPayment.status === PaymentStatus.PAID ? 'border-green-600 text-green-600' : 'border-amber-600 text-amber-600'} px-6 py-2 font-black text-2xl uppercase tracking-[0.3em] rotate-[-5deg] opacity-80 inline-block`}>
                     {selectedPayment.status}
                  </div>
                  <div className="text-center w-64 border-t-2 border-slate-200 pt-4">
                     <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">School Cashier Signature</p>
                  </div>
               </div>
               
               <div className="mt-20 text-center">
                  <p className="text-[10px] text-slate-400 italic">This is a computer-generated document. No physical signature required.</p>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentManagementView;
