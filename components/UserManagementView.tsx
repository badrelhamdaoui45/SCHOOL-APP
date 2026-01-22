
import React, { useState } from 'react';
import { User, UserRole, Subject, AppState } from '../types';

interface UserManagementViewProps {
  role: UserRole;
  users: User[];
  setUsers: (users: User[]) => void;
  subjects: Subject[];
  state: AppState; // Added to access classes and payments for the dossier
}

const UserManagementView: React.FC<UserManagementViewProps> = ({ role, users, setUsers, subjects, state }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  
  const [formData, setFormData] = useState<Partial<User>>({ 
    name: '', 
    email: '',
    registrationNumber: '',
    dateOfBirth: '',
    gender: 'Male',
    address: '',
    subjectIds: [],
    parentName: '',
    parentPhone: '',
    parentEmail: '',
    emergencyContactName: '',
    emergencyContactPhone: ''
  });

  const filteredUsers = users.filter(u => u.role === role);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;
    
    const newUser: User = {
      ...formData,
      id: Math.random().toString(36).substr(2, 9),
      role: role,
      registrationNumber: formData.registrationNumber || `REG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    } as User;

    setUsers([...users, newUser]);
    setShowAdd(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ 
      name: '', email: '', registrationNumber: '', dateOfBirth: '', gender: 'Male', address: '',
      subjectIds: [], parentName: '', parentPhone: '', parentEmail: '', emergencyContactName: '', emergencyContactPhone: ''
    });
  };

  const removeUser = (id: string) => {
    if(confirm('Are you sure you want to delete this profile?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const toggleSubject = (id: string) => {
    const currentIds = formData.subjectIds || [];
    if (currentIds.includes(id)) {
      setFormData({ ...formData, subjectIds: currentIds.filter(sid => sid !== id) });
    } else {
      setFormData({ ...formData, subjectIds: [...currentIds, id] });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
            {role === UserRole.TEACHER ? 'Corps Enseignant' : 'Annuaire des Elèves'}
          </h1>
          <p className="text-slate-500 font-medium">Manage institutional identity and dossier information.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center shadow-lg active:scale-95"
        >
          <span className="text-xl mr-2">+</span> 
          Nouveau {role === UserRole.TEACHER ? 'Enseignant' : 'Profil Elève'}
        </button>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-3xl p-10 my-8 animate-in fade-in zoom-in-95">
             <div className="flex justify-between items-center mb-8">
               <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Création de Dossier Académique</h3>
               <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-900 text-4xl font-light">&times;</button>
             </div>
             
             <form onSubmit={handleAdd} className="space-y-8">
                {/* Identification Section */}
                <div className="space-y-6">
                   <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em] border-b border-indigo-50 pb-2">1. Identification & Contact</h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Nom Complet</label>
                      <input 
                        type="text" 
                        required
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        className="w-full border-2 border-slate-100 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-bold" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Email Institutionnel</label>
                      <input 
                        type="email" 
                        required
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        className="w-full border-2 border-slate-100 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-bold" 
                      />
                    </div>
                  </div>
                </div>

                {role === UserRole.STUDENT && (
                  <>
                    {/* Demographic Section */}
                    <div className="space-y-6">
                      <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em] border-b border-indigo-50 pb-2">2. Informations Démographiques</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Date de Naissance</label>
                          <input 
                            type="date" 
                            value={formData.dateOfBirth}
                            onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })}
                            className="w-full border-2 border-slate-100 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-bold" 
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Genre</label>
                          <select 
                            value={formData.gender}
                            onChange={e => setFormData({ ...formData, gender: e.target.value as any })}
                            className="w-full border-2 border-slate-100 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-bold"
                          >
                            <option value="Male">Masculin</option>
                            <option value="Female">Féminin</option>
                            <option value="Other">Autre</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">N° Matricule (Optionnel)</label>
                          <input 
                            type="text" 
                            placeholder="Auto-généré si vide"
                            value={formData.registrationNumber}
                            onChange={e => setFormData({ ...formData, registrationNumber: e.target.value })}
                            className="w-full border-2 border-slate-100 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-bold" 
                          />
                        </div>
                        <div className="md:col-span-3 space-y-2">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Adresse de Résidence</label>
                          <input 
                            type="text" 
                            value={formData.address}
                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                            className="w-full border-2 border-slate-100 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-bold" 
                          />
                        </div>
                      </div>
                    </div>

                    {/* Parents Section */}
                    <div className="space-y-6">
                      <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em] border-b border-indigo-50 pb-2">3. Responsables Légaux</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Nom du Parent/Tuteur</label>
                          <input 
                            type="text" 
                            value={formData.parentName}
                            onChange={e => setFormData({ ...formData, parentName: e.target.value })}
                            className="w-full border-2 border-slate-100 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-bold" 
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Téléphone Parent</label>
                          <input 
                            type="tel" 
                            value={formData.parentPhone}
                            onChange={e => setFormData({ ...formData, parentPhone: e.target.value })}
                            className="w-full border-2 border-slate-100 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 font-bold" 
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {role === UserRole.TEACHER && (
                  <div className="space-y-6">
                    <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em] border-b border-indigo-50 pb-2">Affectation Pédagogique</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {subjects.map(sub => (
                        <label key={sub.id} className={`flex items-center p-4 rounded-2xl border-2 transition-all cursor-pointer shadow-sm ${formData.subjectIds?.includes(sub.id) ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-slate-50 hover:border-slate-300'}`}>
                          <input type="checkbox" className="hidden" checked={formData.subjectIds?.includes(sub.id)} onChange={() => toggleSubject(sub.id)} />
                          <div className="flex flex-col">
                            <span className="text-xs font-black uppercase tracking-tight">{sub.name}</span>
                            <span className="text-[9px] opacity-60 font-mono">{sub.code}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-4 mt-12 pt-8 border-t border-slate-100">
                  <button type="button" onClick={() => setShowAdd(false)} className="px-6 py-3 text-slate-400 hover:text-slate-800 font-black uppercase tracking-widest text-xs">Annuler</button>
                  <button type="submit" className="px-10 py-4 bg-slate-900 text-white rounded-2xl hover:bg-indigo-600 font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all">Valider & Enregistrer</button>
                </div>
             </form>
          </div>
        </div>
      )}

      {/* List Display */}
      <div className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-100">
            <tr>
              <th className="px-8 py-6">Dossier / Identité</th>
              <th className="px-8 py-6">Informations de Contact</th>
              {role === UserRole.TEACHER ? (
                 <th className="px-8 py-6">Matières</th>
              ) : (
                <th className="px-8 py-6 text-center">Statut Financier</th>
              )}
              <th className="px-8 py-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map(user => {
              const payments = state.payments.filter(p => p.studentId === user.id && p.status === 'PAID');
              const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

              return (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-xl mr-5 border border-indigo-100 shadow-sm">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-black text-slate-900 uppercase tracking-tight">{user.name}</p>
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">{user.registrationNumber || user.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-bold text-slate-600">{user.email}</p>
                    {user.role === UserRole.STUDENT && (
                       <p className="text-[10px] text-slate-400 font-medium">Tuteur: {user.parentName || 'N/A'}</p>
                    )}
                  </td>
                  {role === UserRole.TEACHER ? (
                    <td className="px-8 py-6">
                       <div className="flex flex-wrap gap-1.5">
                        {user.subjectIds?.map(sid => (
                          <span key={sid} className="bg-slate-100 text-slate-500 text-[8px] px-2 py-1 rounded font-black uppercase tracking-widest">
                            {subjects.find(s => s.id === sid)?.name || '---'}
                          </span>
                        ))}
                      </div>
                    </td>
                  ) : (
                    <td className="px-8 py-6 text-center">
                       <div className="inline-flex flex-col items-center">
                          <span className="text-[10px] font-black text-emerald-600">${totalPaid.toFixed(0)}</span>
                          <span className="text-[8px] text-slate-400 uppercase font-black tracking-tighter">Total Perçu</span>
                       </div>
                    </td>
                  )}
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-2">
                       <button 
                         onClick={() => setViewingUser(user)}
                         className="p-3 bg-slate-50 text-slate-400 hover:text-indigo-600 rounded-xl border border-slate-100 transition-all shadow-sm"
                         title="Voir Dossier"
                       >
                         📁
                       </button>
                       <button 
                        onClick={() => removeUser(user.id)}
                        className="p-3 bg-red-50 text-red-300 hover:text-red-500 rounded-xl border border-red-100 transition-all shadow-sm"
                        title="Supprimer"
                       >
                         🗑️
                       </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredUsers.length === 0 && (
          <div className="p-24 text-center">
            <p className="text-slate-300 italic font-medium uppercase tracking-[0.3em]">Aucune donnée disponible.</p>
          </div>
        )}
      </div>

      {/* Viewing Dossier Modal */}
      {viewingUser && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center z-[60] p-4">
           <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-8">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                 <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-black text-xl">D</div>
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Dossier Individuel</h2>
                 </div>
                 <button onClick={() => setViewingUser(null)} className="text-slate-400 hover:text-slate-900 text-4xl font-light">&times;</button>
              </div>

              <div className="flex-1 overflow-y-auto p-10">
                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Sidebar Profile Card */}
                    <div className="space-y-8">
                       <div className="text-center p-8 bg-slate-900 rounded-[32px] text-white shadow-xl">
                          <div className="w-24 h-24 bg-white/10 rounded-full mx-auto mb-6 flex items-center justify-center text-4xl border-4 border-white/5 font-black">
                             {viewingUser.name.charAt(0)}
                          </div>
                          <h3 className="text-xl font-black uppercase tracking-tight leading-tight">{viewingUser.name}</h3>
                          <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mt-2">{viewingUser.role}</p>
                          <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
                             <div className="flex justify-between items-center">
                                <span className="text-[9px] font-black text-white/40 uppercase">ID</span>
                                <span className="text-[10px] font-bold">{viewingUser.registrationNumber || viewingUser.id}</span>
                             </div>
                             <div className="flex justify-between items-center">
                                <span className="text-[9px] font-black text-white/40 uppercase">Sexe</span>
                                <span className="text-[10px] font-bold">{viewingUser.gender || '---'}</span>
                             </div>
                          </div>
                       </div>

                       <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 pb-2">Informations de Contact</h4>
                          <div className="space-y-3">
                             <p className="text-xs font-bold text-slate-700 break-all">{viewingUser.email}</p>
                             <p className="text-[11px] font-medium text-slate-500">{viewingUser.address || 'Aucune adresse enregistrée'}</p>
                          </div>
                       </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="lg:col-span-2 space-y-10">
                       {viewingUser.role === UserRole.STUDENT && (
                         <>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                               <div className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm">
                                  <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-4">Responsable Légal</h4>
                                  <p className="text-sm font-black text-slate-900 mb-1">{viewingUser.parentName || 'Non renseigné'}</p>
                                  <p className="text-xs font-bold text-slate-500">{viewingUser.parentPhone || 'N/A'}</p>
                                  <p className="text-[10px] text-slate-400 mt-2 font-medium">{viewingUser.parentEmail || ''}</p>
                               </div>
                               <div className="bg-red-50 p-6 rounded-3xl border-2 border-red-100 shadow-sm">
                                  <h4 className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-4">Contact d'Urgence</h4>
                                  <p className="text-sm font-black text-red-700 mb-1">{viewingUser.emergencyContactName || 'Non renseigné'}</p>
                                  <p className="text-xl font-black text-red-900">{viewingUser.emergencyContactPhone || '---'}</p>
                               </div>
                            </div>

                            <div className="space-y-6">
                               <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center">
                                  <span className="mr-2">💰</span> Historique des Paiements
                               </h4>
                               <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                                  <table className="w-full text-left text-xs">
                                     <thead className="bg-slate-50 border-b border-slate-100">
                                        <tr className="text-[9px] font-black text-slate-400 uppercase">
                                           <th className="px-4 py-3">Date</th>
                                           <th className="px-4 py-3">Type</th>
                                           <th className="px-4 py-3 text-right">Montant</th>
                                        </tr>
                                     </thead>
                                     <tbody className="divide-y divide-slate-100">
                                        {state.payments.filter(p => p.studentId === viewingUser.id).map(p => (
                                          <tr key={p.id}>
                                             <td className="px-4 py-3 text-slate-500 font-medium">{p.date}</td>
                                             <td className="px-4 py-3">
                                                <span className="bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-[4px] font-bold text-[8px] uppercase">{p.type}</span>
                                             </td>
                                             <td className="px-4 py-3 text-right font-black text-slate-900">${p.amount}</td>
                                          </tr>
                                        ))}
                                        {state.payments.filter(p => p.studentId === viewingUser.id).length === 0 && (
                                          <tr><td colSpan={3} className="p-8 text-center text-slate-300 italic">Aucun paiement enregistré.</td></tr>
                                        )}
                                     </tbody>
                                  </table>
                               </div>
                            </div>
                         </>
                       )}

                       {viewingUser.role === UserRole.TEACHER && (
                         <div className="space-y-6">
                            <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Spécialisations Enseignées</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               {viewingUser.subjectIds?.map(sid => {
                                 const sub = subjects.find(s => s.id === sid);
                                 return (
                                   <div key={sid} className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                                      <p className="text-[9px] font-black text-indigo-600 uppercase tracking-widest mb-1">{sub?.code}</p>
                                      <p className="text-sm font-bold text-slate-800">{sub?.name}</p>
                                   </div>
                                 );
                               })}
                            </div>
                         </div>
                       )}
                    </div>
                 </div>
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
                 <button onClick={() => setViewingUser(null)} className="px-8 py-3 bg-slate-900 text-white rounded-xl font-black uppercase tracking-widest text-xs">Fermer Dossier</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default UserManagementView;
