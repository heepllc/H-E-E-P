import React, { useState, useCallback } from 'react';
import { User, Video, Task, Question, Reward } from '../../types';
import { store, formatMonth, currentMonth } from '../../store';
import Navbar from '../Navbar';

interface Props { currentUser: User; onLogout: () => void; }

type Tab = 'dashboard' | 'videos' | 'tasks' | 'students' | 'rewards';

// ─── helpers ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color: string }) {
  return (
    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
      <p className="text-gray-400 text-sm">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
      {sub && <p className="text-gray-500 text-xs mt-1">{sub}</p>}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white p-1">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      <input {...props} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
    </div>
  );
}

function Textarea({ label, ...props }: { label: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      <textarea {...props} rows={3} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
    </div>
  );
}

function Select({ label, children, ...props }: { label: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      <select {...props} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">{children}</select>
    </div>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
function Dashboard() {
  const users = store.getUsers().filter(u => u.role === 'student');
  const videos = store.getVideos();
  const tasks = store.getTasks();
  const subs = store.getSubmissions();
  const month = currentMonth();
  const lb = store.getMonthlyLeaderboard(month);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Genel Bakış</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Toplam Öğrenci" value={users.length} color="text-indigo-400" />
        <StatCard label="Eğitim Videosu" value={videos.length} color="text-purple-400" />
        <StatCard label="Görev / Quiz" value={tasks.length} color="text-pink-400" />
        <StatCard label="Görev Tamamlama" value={subs.length} color="text-green-400" />
      </div>

      {/* Monthly leaderboard preview */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-700">
          <h3 className="text-white font-semibold">{formatMonth(month)} — Lider Tablosu</h3>
        </div>
        <div className="divide-y divide-gray-700">
          {lb.slice(0, 5).map((entry, i) => (
            <div key={entry.user.id} className="flex items-center gap-3 px-5 py-3">
              <span className={`w-7 h-7 flex items-center justify-center rounded-full text-sm font-bold ${i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-gray-400 text-black' : i === 2 ? 'bg-orange-600 text-white' : 'bg-gray-700 text-gray-300'}`}>{i + 1}</span>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: entry.user.avatarColor }}>{entry.user.name.charAt(0)}</div>
              <div className="flex-1">
                <p className="text-white text-sm font-medium">{entry.user.name}</p>
                <p className="text-gray-400 text-xs">{entry.watchPts} video + {entry.taskPts} görev</p>
              </div>
              <span className="text-indigo-400 font-bold">{entry.score} puan</span>
            </div>
          ))}
          {lb.length === 0 && <p className="px-5 py-4 text-gray-500 text-sm">Henüz veri yok.</p>}
        </div>
      </div>
    </div>
  );
}

// ─── Video Manager ────────────────────────────────────────────────────────────
function VideoManager() {
  const [videos, setVideos] = useState<Video[]>(() => store.getVideos());
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Video | null>(null);
  const [form, setForm] = useState({ title: '', description: '', url: '', category: '', points: '50', duration: '' });

  const refresh = () => setVideos(store.getVideos());

  const openAdd = () => { setEditing(null); setForm({ title: '', description: '', url: '', category: '', points: '50', duration: '' }); setShowForm(true); };
  const openEdit = (v: Video) => { setEditing(v); setForm({ title: v.title, description: v.description, url: v.url, category: v.category, points: String(v.points), duration: v.duration || '' }); setShowForm(true); };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { title: form.title, description: form.description, url: form.url, category: form.category, points: parseInt(form.points) || 0, duration: form.duration };
    if (editing) store.updateVideo(editing.id, data); else store.addVideo(data);
    refresh(); setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bu videoyu silmek istediğinize emin misiniz?')) { store.deleteVideo(id); refresh(); }
  };

  const CATEGORIES = ['Girişimcilik', 'Finans', 'Pazarlama', 'Satış', 'Liderlik', 'Kişisel Gelişim', 'Teknoloji', 'Diğer'];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Eğitim Videoları</h2>
        <button onClick={openAdd} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Video Ekle
        </button>
      </div>

      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Video</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider hidden md:table-cell">Kategori</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Puan</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {videos.map(v => (
              <tr key={v.id} className="hover:bg-gray-750">
                <td className="px-5 py-3">
                  <p className="text-white font-medium text-sm">{v.title}</p>
                  <p className="text-gray-400 text-xs mt-0.5 line-clamp-1">{v.description}</p>
                </td>
                <td className="px-5 py-3 hidden md:table-cell">
                  <span className="bg-indigo-900/50 text-indigo-300 text-xs px-2 py-1 rounded-full">{v.category}</span>
                </td>
                <td className="px-5 py-3 text-yellow-400 font-medium text-sm">{v.points} puan</td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => openEdit(v)} className="text-gray-400 hover:text-white p-1.5 hover:bg-gray-700 rounded transition-colors mr-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button onClick={() => handleDelete(v.id)} className="text-gray-400 hover:text-red-400 p-1.5 hover:bg-gray-700 rounded transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {videos.length === 0 && <p className="px-5 py-8 text-gray-500 text-center text-sm">Henüz video eklenmedi.</p>}
      </div>

      {showForm && (
        <Modal title={editing ? 'Videoyu Düzenle' : 'Yeni Video Ekle'} onClose={() => setShowForm(false)}>
          <form onSubmit={handleSave} className="space-y-4">
            <Input label="Video Başlığı" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required placeholder="Örn: Girişimcilik Temelleri" />
            <Textarea label="Açıklama" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Video hakkında kısa açıklama" />
            <Input label="Video URL (YouTube veya direkt link)" value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} required placeholder="https://www.youtube.com/watch?v=..." />
            <div className="grid grid-cols-2 gap-4">
              <Select label="Kategori" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} required>
                <option value="">Seçin...</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </Select>
              <Input label="Süre (örn: 15:30)" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} placeholder="15:30" />
            </div>
            <Input label="Video İzleme Puanı" type="number" min="0" value={form.points} onChange={e => setForm(f => ({ ...f, points: e.target.value }))} required />
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">İptal</button>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg font-medium transition-colors">Kaydet</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ─── Task Manager ─────────────────────────────────────────────────────────────
function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>(() => store.getTasks());
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const videos = store.getVideos();

  const emptyQ = (): Question => ({ id: Math.random().toString(36).slice(2), text: '', options: ['', '', '', ''], correctAnswer: 0 });

  const [form, setForm] = useState({ title: '', description: '', videoId: '', pointsPerQuestion: '30', questions: [emptyQ()] });

  const refresh = () => setTasks(store.getTasks());

  const openAdd = () => {
    setEditing(null);
    setForm({ title: '', description: '', videoId: '', pointsPerQuestion: '30', questions: [emptyQ()] });
    setShowForm(true);
  };

  const openEdit = (t: Task) => {
    setEditing(t);
    setForm({ title: t.title, description: t.description, videoId: t.videoId || '', pointsPerQuestion: String(t.pointsPerQuestion), questions: t.questions.map(q => ({ ...q, options: [...q.options] })) });
    setShowForm(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title: form.title, description: form.description,
      videoId: form.videoId || undefined,
      pointsPerQuestion: parseInt(form.pointsPerQuestion) || 10,
      questions: form.questions.filter(q => q.text.trim()),
    };
    if (editing) store.updateTask(editing.id, data); else store.addTask(data);
    refresh(); setShowForm(false);
  };

  const addQuestion = () => setForm(f => ({ ...f, questions: [...f.questions, emptyQ()] }));
  const removeQuestion = (i: number) => setForm(f => ({ ...f, questions: f.questions.filter((_, idx) => idx !== i) }));
  const updateQ = (i: number, key: keyof Question, val: string | number | string[]) => {
    setForm(f => {
      const qs = [...f.questions];
      qs[i] = { ...qs[i], [key]: val };
      return { ...f, questions: qs };
    });
  };
  const updateOption = (qi: number, oi: number, val: string) => {
    setForm(f => {
      const qs = [...f.questions];
      const opts = [...qs[qi].options];
      opts[oi] = val;
      qs[qi] = { ...qs[qi], options: opts };
      return { ...f, questions: qs };
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('Bu görevi silmek istediğinize emin misiniz?')) { store.deleteTask(id); refresh(); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Görevler & Quizler</h2>
        <button onClick={openAdd} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Görev Ekle
        </button>
      </div>

      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Görev</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider hidden md:table-cell">Video</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Soru</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Maks. Puan</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {tasks.map(t => {
              const vid = videos.find(v => v.id === t.videoId);
              return (
                <tr key={t.id}>
                  <td className="px-5 py-3">
                    <p className="text-white font-medium text-sm">{t.title}</p>
                    <p className="text-gray-400 text-xs mt-0.5 line-clamp-1">{t.description}</p>
                  </td>
                  <td className="px-5 py-3 hidden md:table-cell text-gray-400 text-sm">{vid ? vid.title : '—'}</td>
                  <td className="px-5 py-3 text-gray-300 text-sm">{t.questions.length}</td>
                  <td className="px-5 py-3 text-yellow-400 font-medium text-sm">{t.questions.length * t.pointsPerQuestion}</td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => openEdit(t)} className="text-gray-400 hover:text-white p-1.5 hover:bg-gray-700 rounded transition-colors mr-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => handleDelete(t.id)} className="text-gray-400 hover:text-red-400 p-1.5 hover:bg-gray-700 rounded transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {tasks.length === 0 && <p className="px-5 py-8 text-gray-500 text-center text-sm">Henüz görev eklenmedi.</p>}
      </div>

      {showForm && (
        <Modal title={editing ? 'Görevi Düzenle' : 'Yeni Görev Ekle'} onClose={() => setShowForm(false)}>
          <form onSubmit={handleSave} className="space-y-5">
            <Input label="Görev Başlığı" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required placeholder="Örn: Girişimcilik Quiz" />
            <Textarea label="Açıklama" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Görev hakkında açıklama" />
            <div className="grid grid-cols-2 gap-4">
              <Select label="Bağlı Video (opsiyonel)" value={form.videoId} onChange={e => setForm(f => ({ ...f, videoId: e.target.value }))}>
                <option value="">Video seçin...</option>
                {videos.map(v => <option key={v.id} value={v.id}>{v.title}</option>)}
              </Select>
              <Input label="Soru Başına Puan" type="number" min="1" value={form.pointsPerQuestion} onChange={e => setForm(f => ({ ...f, pointsPerQuestion: e.target.value }))} required />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-medium">Sorular</h3>
                <button type="button" onClick={addQuestion} className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-1 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  Soru Ekle
                </button>
              </div>
              {form.questions.map((q, qi) => (
                <div key={q.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-gray-400 mb-1">Soru {qi + 1}</label>
                      <input value={q.text} onChange={e => updateQ(qi, 'text', e.target.value)} required
                        className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        placeholder="Soru metnini girin..." />
                    </div>
                    {form.questions.length > 1 && (
                      <button type="button" onClick={() => removeQuestion(qi)} className="text-gray-500 hover:text-red-400 mt-5 p-1 transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => (
                      <label key={oi} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${q.correctAnswer === oi ? 'border-green-500 bg-green-900/20' : 'border-gray-600 hover:border-gray-500'}`}>
                        <input type="radio" name={`correct-${q.id}`} checked={q.correctAnswer === oi} onChange={() => updateQ(qi, 'correctAnswer', oi)} className="accent-green-500 flex-shrink-0" />
                        <input value={opt} onChange={e => updateOption(qi, oi, e.target.value)} required
                          className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 focus:outline-none"
                          placeholder={`Şık ${String.fromCharCode(65 + oi)}`} />
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">Yeşil seçili olan doğru cevap olacak.</p>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">İptal</button>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg font-medium transition-colors">Kaydet</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ─── Student Manager ──────────────────────────────────────────────────────────
function StudentManager() {
  const [students, setStudents] = useState<User[]>(() => store.getUsers().filter(u => u.role === 'student'));
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const month = currentMonth();

  const refresh = () => setStudents(store.getUsers().filter(u => u.role === 'student'));

  const openAdd = () => { setEditing(null); setForm({ name: '', email: '', password: '' }); setShowForm(true); };
  const openEdit = (u: User) => { setEditing(u); setForm({ name: u.name, email: u.email, password: u.password }); setShowForm(true); };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      store.updateUser(editing.id, { name: form.name, email: form.email, password: form.password });
    } else {
      store.addUser({ name: form.name, email: form.email, password: form.password, role: 'student' });
    }
    refresh(); setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bu öğrenciyi silmek istediğinize emin misiniz?')) { store.deleteUser(id); refresh(); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Danışanlar / Öğrenciler</h2>
        <button onClick={openAdd} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Öğrenci Ekle
        </button>
      </div>

      <div className="flex items-center gap-3 mb-2">
        <label className="text-sm text-gray-400">Ay filtresi:</label>
        <input type="month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Öğrenci</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider hidden md:table-cell">E-posta</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">{formatMonth(selectedMonth)} Puanı</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {students.map(u => (
              <tr key={u.id}>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0" style={{ backgroundColor: u.avatarColor }}>
                      {u.name.charAt(0)}
                    </div>
                    <span className="text-white text-sm font-medium">{u.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3 hidden md:table-cell text-gray-400 text-sm">{u.email}</td>
                <td className="px-5 py-3 text-yellow-400 font-medium text-sm">{store.getUserMonthlyScore(u.id, selectedMonth)} puan</td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => openEdit(u)} className="text-gray-400 hover:text-white p-1.5 hover:bg-gray-700 rounded transition-colors mr-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button onClick={() => handleDelete(u.id)} className="text-gray-400 hover:text-red-400 p-1.5 hover:bg-gray-700 rounded transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {students.length === 0 && <p className="px-5 py-8 text-gray-500 text-center text-sm">Henüz öğrenci eklenmedi.</p>}
      </div>

      {showForm && (
        <Modal title={editing ? 'Öğrenciyi Düzenle' : 'Yeni Öğrenci Ekle'} onClose={() => setShowForm(false)}>
          <form onSubmit={handleSave} className="space-y-4">
            <Input label="Ad Soyad" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Ahmet Yılmaz" />
            <Input label="E-posta" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required placeholder="ahmet@email.com" />
            <Input label="Şifre" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required placeholder="Şifre belirleyin" />
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">İptal</button>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg font-medium transition-colors">Kaydet</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ─── Rewards Manager ──────────────────────────────────────────────────────────
function RewardsManager() {
  const [rewards, setRewards] = useState<Reward[]>(() => store.getRewards());
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Reward | null>(null);
  const [form, setForm] = useState({ title: '', description: '', month: currentMonth(), minScore: '100', emoji: '🏆' });

  const refresh = () => setRewards(store.getRewards());

  const openAdd = () => { setEditing(null); setForm({ title: '', description: '', month: currentMonth(), minScore: '100', emoji: '🏆' }); setShowForm(true); };
  const openEdit = (r: Reward) => { setEditing(r); setForm({ title: r.title, description: r.description, month: r.month, minScore: String(r.minScore), emoji: r.emoji }); setShowForm(true); };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { title: form.title, description: form.description, month: form.month, minScore: parseInt(form.minScore) || 0, emoji: form.emoji };
    if (editing) store.updateReward(editing.id, data); else store.addReward(data);
    refresh(); setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bu ödülü silmek istediğinize emin misiniz?')) { store.deleteReward(id); refresh(); }
  };

  const EMOJIS = ['🏆', '🥇', '🥈', '🥉', '🎖️', '⭐', '🌟', '💎', '🎁', '🚀', '🔥', '👑'];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Aylık Ödüller</h2>
        <button onClick={openAdd} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Ödül Ekle
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rewards.map(r => (
          <div key={r.id} className="bg-gray-800 rounded-xl border border-gray-700 p-5">
            <div className="flex items-start justify-between">
              <span className="text-4xl">{r.emoji}</span>
              <div className="flex gap-1">
                <button onClick={() => openEdit(r)} className="text-gray-400 hover:text-white p-1.5 hover:bg-gray-700 rounded transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
                <button onClick={() => handleDelete(r.id)} className="text-gray-400 hover:text-red-400 p-1.5 hover:bg-gray-700 rounded transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
            <h3 className="text-white font-semibold mt-3">{r.title}</h3>
            <p className="text-gray-400 text-sm mt-1">{r.description}</p>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-700">
              <span className="text-xs text-gray-500">{formatMonth(r.month)}</span>
              <span className="text-yellow-400 text-sm font-medium">min. {r.minScore} puan</span>
            </div>
          </div>
        ))}
      </div>
      {rewards.length === 0 && <p className="text-gray-500 text-center py-8">Henüz ödül eklenmedi.</p>}

      {showForm && (
        <Modal title={editing ? 'Ödülü Düzenle' : 'Yeni Ödül Ekle'} onClose={() => setShowForm(false)}>
          <form onSubmit={handleSave} className="space-y-4">
            <Input label="Ödül Adı" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required placeholder="Örn: Altın Öğrenci" />
            <Textarea label="Açıklama" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Ödül açıklaması" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Ay</label>
                <input type="month" value={form.month} onChange={e => setForm(f => ({ ...f, month: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <Input label="Minimum Puan" type="number" min="0" value={form.minScore} onChange={e => setForm(f => ({ ...f, minScore: e.target.value }))} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Emoji</label>
              <div className="flex flex-wrap gap-2">
                {EMOJIS.map(e => (
                  <button key={e} type="button" onClick={() => setForm(f => ({ ...f, emoji: e }))}
                    className={`text-2xl p-2 rounded-lg transition-colors ${form.emoji === e ? 'bg-indigo-600' : 'bg-gray-700 hover:bg-gray-600'}`}>
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">İptal</button>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg font-medium transition-colors">Kaydet</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ─── AdminPanel ───────────────────────────────────────────────────────────────
export default function AdminPanel({ currentUser, onLogout }: Props) {
  const [tab, setTab] = useState<Tab>('dashboard');

  const tabs = [
    { id: 'dashboard', label: 'Genel', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg> },
    { id: 'videos', label: 'Videolar', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.069A1 1 0 0121 8.868v6.264a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg> },
    { id: 'tasks', label: 'Görevler', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg> },
    { id: 'students', label: 'Öğrenciler', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg> },
    { id: 'rewards', label: 'Ödüller', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg> },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <Navbar currentUser={currentUser} activeTab={tab} tabs={tabs} onTabChange={id => setTab(id as Tab)} onLogout={onLogout} />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'videos' && <VideoManager />}
        {tab === 'tasks' && <TaskManager />}
        {tab === 'students' && <StudentManager />}
        {tab === 'rewards' && <RewardsManager />}
      </main>
    </div>
  );
}
