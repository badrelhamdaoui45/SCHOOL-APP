
import React, { useState, useMemo } from 'react';
import { AppState, TimetableEntry, UserRole } from '../types';
import { geminiService } from '../services/geminiService';

interface TimetableEditorViewProps {
  state: AppState;
  setTimetable: (t: TimetableEntry[]) => void;
}

const TimetableEditorView: React.FC<TimetableEditorViewProps> = ({ state, setTimetable }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [draggedEntryId, setDraggedEntryId] = useState<string | null>(null);
  const [dragOverCell, setDragOverCell] = useState<{ day: string, hour: string } | null>(null);
  
  // State to filter the timetable by class
  const [selectedClassId, setSelectedClassId] = useState<string>(state.classes[0]?.id || '');
  
  const [formData, setFormData] = useState<Partial<TimetableEntry>>({
    classId: state.classes[0]?.id || '',
    subjectId: state.subjects[0]?.id || '',
    teacherId: state.users.find(u => u.role === UserRole.TEACHER)?.id || '',
    day: 'Monday',
    startTime: '08:00',
    endTime: '09:00',
    room: ''
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.classId || !formData.subjectId || !formData.teacherId) {
      alert("Please fill in all required fields (Class, Subject, Teacher).");
      return;
    }

    const entry: TimetableEntry = {
      id: Math.random().toString(36).substr(2, 9),
      classId: formData.classId!,
      subjectId: formData.subjectId!,
      teacherId: formData.teacherId!,
      day: formData.day as any,
      startTime: formData.startTime!,
      endTime: formData.endTime!,
      room: formData.room || 'TBD'
    };
    setTimetable([...state.timetable, entry]);
    setShowAdd(false);
    setFormData(prev => ({ ...prev, room: '' }));
  };

  const getAiSuggestion = async () => {
    setLoadingAi(true);
    try {
      const teachers = state.users.filter(u => u.role === UserRole.TEACHER);
      const res = await geminiService.suggestTimetable(state.subjects, teachers, state.classes);
      setAiSuggestion(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAi(false);
    }
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const hours = Array.from({ length: 11 }, (_, i) => `${(i + 8).toString().padStart(2, '0')}:00`);

  const filteredTimetable = useMemo(() => {
    return state.timetable.filter(entry => entry.classId === selectedClassId);
  }, [state.timetable, selectedClassId]);

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, entryId: string) => {
    setDraggedEntryId(entryId);
    e.dataTransfer.setData('entryId', entryId);
    e.dataTransfer.effectAllowed = 'move';
    // Add a slight delay to the styling so the ghost image looks correct
    setTimeout(() => {
      const target = e.target as HTMLElement;
      target.style.opacity = '0.4';
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    const target = e.target as HTMLElement;
    target.style.opacity = '1';
    setDraggedEntryId(null);
    setDragOverCell(null);
  };

  const handleDragOver = (e: React.DragEvent, day: string, hour: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCell?.day !== day || dragOverCell?.hour !== hour) {
      setDragOverCell({ day, hour });
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    setDragOverCell(null);
  };

  const calculateNewTime = (oldStart: string, oldEnd: string, newStart: string): string => {
    const [oldStartH, oldStartM] = oldStart.split(':').map(Number);
    const [oldEndH, oldEndM] = oldEnd.split(':').map(Number);
    const [newStartH, newStartM] = newStart.split(':').map(Number);
    
    const durationMinutes = (oldEndH * 60 + oldEndM) - (oldStartH * 60 + oldStartM);
    const newEndTotalMinutes = (newStartH * 60 + newStartM) + durationMinutes;
    
    const newEndH = Math.floor(newEndTotalMinutes / 60);
    const newEndM = newEndTotalMinutes % 60;
    
    return `${newEndH.toString().padStart(2, '0')}:${newEndM.toString().padStart(2, '0')}`;
  };

  const handleDrop = (e: React.DragEvent, day: string, hour: string) => {
    e.preventDefault();
    const entryId = e.dataTransfer.getData('entryId');
    setDragOverCell(null);

    const updatedTimetable = state.timetable.map(entry => {
      if (entry.id === entryId) {
        const newEndTime = calculateNewTime(entry.startTime, entry.endTime, hour);
        return {
          ...entry,
          day: day as any,
          startTime: hour,
          endTime: newEndTime
        };
      }
      return entry;
    });

    setTimetable(updatedTimetable);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Weekly Timetable</h1>
          <p className="text-slate-500">Manage class schedules. Drag lessons to reschedule.</p>
          
          <div className="mt-4 flex items-center space-x-3">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Viewing Timetable for:</label>
            <select 
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-semibold text-indigo-600 focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
            >
              {state.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              {state.classes.length === 0 && <option value="">No classes defined</option>}
            </select>
          </div>
        </div>
        
        <div className="flex space-x-3 w-full md:w-auto">
          <button 
            onClick={getAiSuggestion}
            disabled={loadingAi}
            className="flex-1 md:flex-none bg-white text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-50 transition-colors flex items-center justify-center border border-indigo-100 shadow-sm"
          >
            {loadingAi ? '🪄 Thinking...' : '🪄 AI Suggestion'}
          </button>
          <button 
            onClick={() => setShowAdd(true)}
            className="flex-1 md:flex-none bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-md"
          >
            + Add Lesson
          </button>
        </div>
      </div>

      {aiSuggestion && (
        <div className="bg-indigo-900 text-white p-6 rounded-xl shadow-xl relative animate-in fade-in slide-in-from-top-4">
          <button onClick={() => setAiSuggestion(null)} className="absolute top-4 right-4 text-white/50 hover:text-white">✕</button>
          <div className="flex items-center mb-4">
            <span className="text-2xl mr-3">🪄</span>
            <h3 className="font-bold text-lg">AI Generated Schedule Insight</h3>
          </div>
          <div className="prose prose-invert max-w-none text-indigo-100 text-sm whitespace-pre-wrap">
            {aiSuggestion}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
         <div className="min-w-[900px]">
            <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">
               <div className="p-4 font-bold text-slate-400 text-[10px] uppercase tracking-widest text-center border-r border-slate-100">TIME</div>
               {days.map(day => (
                 <div key={day} className="p-4 font-bold text-slate-700 text-[10px] uppercase tracking-widest text-center border-r border-slate-100 last:border-0">{day}</div>
               ))}
            </div>
            
            <div className="relative">
               {hours.map((hour, idx) => {
                 const hourInt = parseInt(hour.split(':')[0]);
                 return (
                  <div key={hour} className="grid grid-cols-7 border-b border-slate-50 last:border-0 min-h-[120px]">
                      <div className="p-2 text-xs font-bold text-slate-400 border-r border-slate-50 flex flex-col items-center justify-start pt-4">
                        <span>{hour}</span>
                        <div className="w-full h-[1px] bg-slate-100 mt-2"></div>
                      </div>
                      {days.map(day => {
                        const entries = filteredTimetable.filter(e => {
                          const entryHour = parseInt(e.startTime.split(':')[0]);
                          return e.day === day && entryHour === hourInt;
                        });

                        const isOver = dragOverCell?.day === day && dragOverCell?.hour === hour;

                        return (
                          <div 
                            key={day} 
                            className={`p-2 border-r border-slate-50 last:border-0 relative transition-colors ${isOver ? 'bg-indigo-50 border-2 border-dashed border-indigo-200' : 'bg-slate-50/10 hover:bg-slate-50/40'}`}
                            onDragOver={(e) => handleDragOver(e, day, hour)}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, day, hour)}
                          >
                            {entries.map(entry => {
                                const sub = state.subjects.find(s => s.id === entry.subjectId);
                                const teacher = state.users.find(u => u.id === entry.teacherId);
                                return (
                                  <div 
                                    key={entry.id} 
                                    draggable="true"
                                    onDragStart={(e) => handleDragStart(e, entry.id)}
                                    onDragEnd={handleDragEnd}
                                    className="bg-white border-l-4 border-l-indigo-500 border border-slate-200 p-3 rounded-lg shadow-sm text-xs mb-2 group relative animate-in zoom-in-95 cursor-grab active:cursor-grabbing hover:shadow-md transition-all select-none"
                                  >
                                    <div className="flex justify-between items-start mb-1">
                                      <p className="font-black text-slate-900 uppercase tracking-tighter">{sub?.name}</p>
                                      <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-1 rounded whitespace-nowrap">{entry.startTime} - {entry.endTime}</span>
                                    </div>
                                    <p className="text-slate-500 font-medium truncate">{teacher?.name}</p>
                                    <p className="text-[10px] text-slate-400 mt-1 flex items-center">
                                      <span className="mr-1">📍</span> {entry.room}
                                    </p>
                                    <button 
                                      onClick={() => setTimetable(state.timetable.filter(t => t.id !== entry.id))}
                                      className="absolute -top-2 -right-2 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:scale-110 shadow-md border-2 border-white"
                                    >
                                      ×
                                    </button>
                                  </div>
                                );
                            })}
                          </div>
                        );
                      })}
                  </div>
                 )
               })}
            </div>
         </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 animate-in fade-in zoom-in-95">
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-2xl font-black text-slate-900">Schedule Lesson</h3>
               <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600 text-3xl">&times;</button>
             </div>
             
             <form onSubmit={handleAdd} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Class / Group</label>
                    <select 
                      className="w-full border-2 border-slate-100 rounded-xl p-3 bg-slate-50 font-bold focus:border-indigo-500 focus:bg-white transition-all outline-none"
                      value={formData.classId}
                      onChange={e => setFormData({...formData, classId: e.target.value})}
                    >
                      <option value="">Select a class...</option>
                      {state.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Subject</label>
                    <select 
                      className="w-full border-2 border-slate-100 rounded-xl p-3 bg-slate-50 font-bold focus:border-indigo-500 focus:bg-white transition-all outline-none"
                      value={formData.subjectId}
                      onChange={e => setFormData({...formData, subjectId: e.target.value})}
                    >
                      <option value="">Select subject...</option>
                      {state.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Teacher</label>
                    <select 
                      className="w-full border-2 border-slate-100 rounded-xl p-3 bg-slate-50 font-bold focus:border-indigo-500 focus:bg-white transition-all outline-none"
                      value={formData.teacherId}
                      onChange={e => setFormData({...formData, teacherId: e.target.value})}
                    >
                      <option value="">Select teacher...</option>
                      {state.users.filter(u => u.role === UserRole.TEACHER).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Day</label>
                    <select 
                      className="w-full border-2 border-slate-100 rounded-xl p-3 bg-slate-50 font-bold focus:border-indigo-500 focus:bg-white transition-all outline-none"
                      value={formData.day}
                      onChange={e => setFormData({...formData, day: e.target.value as any})}
                    >
                      {days.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Room / Lab</label>
                    <input 
                      type="text"
                      className="w-full border-2 border-slate-100 rounded-xl p-3 bg-slate-50 font-bold focus:border-indigo-500 focus:bg-white transition-all outline-none"
                      placeholder="e.g. Science Lab 1"
                      value={formData.room}
                      onChange={e => setFormData({...formData, room: e.target.value})}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Start Time</label>
                    <input 
                      type="time"
                      className="w-full border-2 border-slate-100 rounded-xl p-3 bg-slate-50 font-bold focus:border-indigo-500 focus:bg-white transition-all outline-none text-indigo-600"
                      value={formData.startTime}
                      onChange={e => setFormData({...formData, startTime: e.target.value})}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">End Time</label>
                    <input 
                      type="time"
                      className="w-full border-2 border-slate-100 rounded-xl p-3 bg-slate-50 font-bold focus:border-indigo-500 focus:bg-white transition-all outline-none text-indigo-600"
                      value={formData.endTime}
                      onChange={e => setFormData({...formData, endTime: e.target.value})}
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-slate-100">
                  <button type="button" onClick={() => setShowAdd(false)} className="px-6 py-3 text-slate-500 hover:text-slate-800 font-bold transition-colors">Cancel</button>
                  <button type="submit" className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-black hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5 active:translate-y-0">
                    Confirm Lesson
                  </button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimetableEditorView;
