import { User, Video, Task, TaskSubmission, VideoWatch, Reward } from './types';

const COLORS = ['#4f46e5', '#7c3aed', '#db2777', '#059669', '#d97706', '#2563eb', '#0891b2'];

function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function now(): string {
  return new Date().toISOString();
}

const SEED: {
  users: User[];
  videos: Video[];
  tasks: Task[];
  submissions: TaskSubmission[];
  watches: VideoWatch[];
  rewards: Reward[];
} = {
  users: [
    { id: 'admin-1', name: 'Admin', email: 'admin@heep.com', password: 'admin123', role: 'admin', createdAt: '2026-01-01T00:00:00.000Z', avatarColor: '#4f46e5' },
    { id: 'student-1', name: 'Ali Yılmaz', email: 'ali@heep.com', password: '123456', role: 'student', createdAt: '2026-01-15T00:00:00.000Z', avatarColor: '#7c3aed' },
    { id: 'student-2', name: 'Ayşe Kaya', email: 'ayse@heep.com', password: '123456', role: 'student', createdAt: '2026-01-20T00:00:00.000Z', avatarColor: '#db2777' },
    { id: 'student-3', name: 'Mehmet Demir', email: 'mehmet@heep.com', password: '123456', role: 'student', createdAt: '2026-02-01T00:00:00.000Z', avatarColor: '#059669' },
  ],
  videos: [
    { id: 'video-1', title: 'Girişimcilik Temelleri', description: 'Girişimciliğin temel kavramlarını ve iş dünyasının dinamiklerini öğrenin.', url: 'https://www.youtube.com/watch?v=ZVnjOPwW4ZA', category: 'Girişimcilik', points: 50, duration: '12:30', createdAt: '2026-01-10T00:00:00.000Z' },
    { id: 'video-2', title: 'Finansal Yönetim', description: 'İşletmenizin finansını nasıl yönetirsiniz? Bütçe planlama ve nakit akışı.', url: 'https://www.youtube.com/watch?v=ZVnjOPwW4ZA', category: 'Finans', points: 75, duration: '18:45', createdAt: '2026-01-12T00:00:00.000Z' },
    { id: 'video-3', title: 'Dijital Pazarlama', description: 'Sosyal medya ve dijital kanallar üzerinden müşteri kazanma stratejileri.', url: 'https://www.youtube.com/watch?v=ZVnjOPwW4ZA', category: 'Pazarlama', points: 60, duration: '15:00', createdAt: '2026-01-15T00:00:00.000Z' },
  ],
  tasks: [
    {
      id: 'task-1', videoId: 'video-1', title: 'Girişimcilik Quiz', description: 'Girişimcilik temelleri videosunu izledikten sonra bu quizi tamamlayın.', pointsPerQuestion: 30, createdAt: '2026-01-10T00:00:00.000Z',
      questions: [
        { id: 'q-1', text: 'Girişimciliğin en temel özelliği nedir?', options: ['Risk almak', 'Para kazanmak', 'Patron olmak', 'İş kurmak'], correctAnswer: 0 },
        { id: 'q-2', text: 'İş planı hazırlamanın öncelikli amacı nedir?', options: ['Vergi vermemek', 'Hedef belirlemek ve yol haritası çizmek', 'Bankadan kredi almak', 'Devletten destek almak'], correctAnswer: 1 },
        { id: 'q-3', text: 'MVP (Minimum Viable Product) ne anlama gelir?', options: ['En pahalı ürün', 'En hızlı yapılan ürün', 'Piyasaya sürülebilecek en az özellikli ürün', 'En popüler ürün'], correctAnswer: 2 },
      ],
    },
    {
      id: 'task-2', videoId: 'video-2', title: 'Finans Bilgi Testi', description: 'Finansal yönetim konusundaki bilgilerinizi test edin.', pointsPerQuestion: 40, createdAt: '2026-01-12T00:00:00.000Z',
      questions: [
        { id: 'q-4', text: 'Nakit akışı (cash flow) ne anlama gelir?', options: ['Banka hesabındaki para', 'İşletmeye giren ve çıkan para hareketi', 'Kredi borcu', 'Vergi miktarı'], correctAnswer: 1 },
        { id: 'q-5', text: 'Bilanço hangi bilgileri içerir?', options: ['Satış rakamları', 'Çalışan sayısı', 'Varlıklar, borçlar ve öz sermaye', 'Sadece kâr/zarar'], correctAnswer: 2 },
      ],
    },
    {
      id: 'task-3', videoId: 'video-3', title: 'Dijital Pazarlama Sınavı', description: 'Dijital pazarlama stratejilerini ne kadar öğrendiniz?', pointsPerQuestion: 35, createdAt: '2026-01-15T00:00:00.000Z',
      questions: [
        { id: 'q-6', text: 'SEO ne anlama gelir?', options: ['Sosyal medya optimizasyonu', 'Arama motoru optimizasyonu', 'E-posta pazarlaması', 'Reklam satın alma'], correctAnswer: 1 },
        { id: 'q-7', text: 'Dönüşüm oranı (conversion rate) neyi ölçer?', options: ['Web sitesi ziyaretçi sayısını', 'Ziyaretçilerin istenen eylemi gerçekleştirme oranını', 'Reklam tıklama sayısını', 'Sosyal medya beğenilerini'], correctAnswer: 1 },
      ],
    },
  ],
  submissions: [
    { id: 'sub-1', taskId: 'task-1', userId: 'student-1', answers: [0, 1, 2], score: 90, maxScore: 90, submittedAt: '2026-05-01T10:00:00.000Z' },
    { id: 'sub-2', taskId: 'task-2', userId: 'student-1', answers: [1, 2], score: 80, maxScore: 80, submittedAt: '2026-05-02T14:00:00.000Z' },
    { id: 'sub-3', taskId: 'task-1', userId: 'student-2', answers: [0, 1, 0], score: 60, maxScore: 90, submittedAt: '2026-05-03T09:00:00.000Z' },
    { id: 'sub-4', taskId: 'task-3', userId: 'student-2', answers: [1, 1], score: 70, maxScore: 70, submittedAt: '2026-05-04T11:00:00.000Z' },
    { id: 'sub-5', taskId: 'task-1', userId: 'student-3', answers: [0, 0, 2], score: 60, maxScore: 90, submittedAt: '2026-05-05T08:00:00.000Z' },
  ],
  watches: [
    { id: 'w-1', userId: 'student-1', videoId: 'video-1', watchedAt: '2026-05-01T09:00:00.000Z' },
    { id: 'w-2', userId: 'student-1', videoId: 'video-2', watchedAt: '2026-05-02T13:00:00.000Z' },
    { id: 'w-3', userId: 'student-2', videoId: 'video-1', watchedAt: '2026-05-03T08:00:00.000Z' },
    { id: 'w-4', userId: 'student-2', videoId: 'video-3', watchedAt: '2026-05-04T10:00:00.000Z' },
    { id: 'w-5', userId: 'student-3', videoId: 'video-1', watchedAt: '2026-05-05T07:00:00.000Z' },
  ],
  rewards: [
    { id: 'reward-1', title: 'Bronz Öğrenci', description: 'Harika bir başlangıç! Temel seviyeye ulaştınız.', month: '2026-05', minScore: 100, emoji: '🥉', createdAt: '2026-05-01T00:00:00.000Z' },
    { id: 'reward-2', title: 'Gümüş Öğrenci', description: 'Çok iyi! Orta seviyeye ulaştınız.', month: '2026-05', minScore: 200, emoji: '🥈', createdAt: '2026-05-01T00:00:00.000Z' },
    { id: 'reward-3', title: 'Altın Öğrenci', description: 'Mükemmel performans! Üst seviyeye ulaştınız.', month: '2026-05', minScore: 350, emoji: '🥇', createdAt: '2026-05-01T00:00:00.000Z' },
  ],
};

function initStore() {
  if (!localStorage.getItem('heep_v1')) {
    localStorage.setItem('heep_users', JSON.stringify(SEED.users));
    localStorage.setItem('heep_videos', JSON.stringify(SEED.videos));
    localStorage.setItem('heep_tasks', JSON.stringify(SEED.tasks));
    localStorage.setItem('heep_submissions', JSON.stringify(SEED.submissions));
    localStorage.setItem('heep_watches', JSON.stringify(SEED.watches));
    localStorage.setItem('heep_rewards', JSON.stringify(SEED.rewards));
    localStorage.setItem('heep_v1', '1');
  }
}

initStore();

function get<T>(key: string): T[] {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
}
function set<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export const store = {
  // Users
  getUsers: (): User[] => get<User>('heep_users'),
  addUser: (data: Omit<User, 'id' | 'createdAt' | 'avatarColor'>): User => {
    const users = get<User>('heep_users');
    const color = COLORS[users.filter(u => u.role === 'student').length % COLORS.length];
    const user: User = { ...data, id: uid(), createdAt: now(), avatarColor: color };
    set('heep_users', [...users, user]);
    return user;
  },
  updateUser: (id: string, data: Partial<User>): void => {
    set('heep_users', get<User>('heep_users').map(u => u.id === id ? { ...u, ...data } : u));
  },
  deleteUser: (id: string): void => {
    set('heep_users', get<User>('heep_users').filter(u => u.id !== id));
  },
  login: (email: string, password: string): User | null => {
    return get<User>('heep_users').find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password) || null;
  },

  // Videos
  getVideos: (): Video[] => get<Video>('heep_videos'),
  addVideo: (data: Omit<Video, 'id' | 'createdAt'>): Video => {
    const video: Video = { ...data, id: uid(), createdAt: now() };
    set('heep_videos', [...get<Video>('heep_videos'), video]);
    return video;
  },
  updateVideo: (id: string, data: Partial<Video>): void => {
    set('heep_videos', get<Video>('heep_videos').map(v => v.id === id ? { ...v, ...data } : v));
  },
  deleteVideo: (id: string): void => {
    set('heep_videos', get<Video>('heep_videos').filter(v => v.id !== id));
  },

  // Tasks
  getTasks: (): Task[] => get<Task>('heep_tasks'),
  addTask: (data: Omit<Task, 'id' | 'createdAt'>): Task => {
    const task: Task = { ...data, id: uid(), createdAt: now() };
    set('heep_tasks', [...get<Task>('heep_tasks'), task]);
    return task;
  },
  updateTask: (id: string, data: Partial<Task>): void => {
    set('heep_tasks', get<Task>('heep_tasks').map(t => t.id === id ? { ...t, ...data } : t));
  },
  deleteTask: (id: string): void => {
    set('heep_tasks', get<Task>('heep_tasks').filter(t => t.id !== id));
  },

  // Submissions
  getSubmissions: (): TaskSubmission[] => get<TaskSubmission>('heep_submissions'),
  addSubmission: (data: Omit<TaskSubmission, 'id' | 'submittedAt'>): TaskSubmission => {
    const sub: TaskSubmission = { ...data, id: uid(), submittedAt: now() };
    set('heep_submissions', [...get<TaskSubmission>('heep_submissions'), sub]);
    return sub;
  },
  hasSubmitted: (userId: string, taskId: string): boolean => {
    return get<TaskSubmission>('heep_submissions').some(s => s.userId === userId && s.taskId === taskId);
  },
  getUserSubmission: (userId: string, taskId: string): TaskSubmission | undefined => {
    return get<TaskSubmission>('heep_submissions').find(s => s.userId === userId && s.taskId === taskId);
  },

  // Watches
  getWatches: (): VideoWatch[] => get<VideoWatch>('heep_watches'),
  addWatch: (userId: string, videoId: string): void => {
    const watches = get<VideoWatch>('heep_watches');
    if (!watches.some(w => w.userId === userId && w.videoId === videoId)) {
      set('heep_watches', [...watches, { id: uid(), userId, videoId, watchedAt: now() }]);
    }
  },
  hasWatched: (userId: string, videoId: string): boolean => {
    return get<VideoWatch>('heep_watches').some(w => w.userId === userId && w.videoId === videoId);
  },

  // Rewards
  getRewards: (): Reward[] => get<Reward>('heep_rewards'),
  addReward: (data: Omit<Reward, 'id' | 'createdAt'>): Reward => {
    const reward: Reward = { ...data, id: uid(), createdAt: now() };
    set('heep_rewards', [...get<Reward>('heep_rewards'), reward]);
    return reward;
  },
  updateReward: (id: string, data: Partial<Reward>): void => {
    set('heep_rewards', get<Reward>('heep_rewards').map(r => r.id === id ? { ...r, ...data } : r));
  },
  deleteReward: (id: string): void => {
    set('heep_rewards', get<Reward>('heep_rewards').filter(r => r.id !== id));
  },

  // Scoring
  getUserMonthlyScore: (userId: string, month: string): number => {
    const videos = get<Video>('heep_videos');
    const watchPts = get<VideoWatch>('heep_watches')
      .filter(w => w.userId === userId && w.watchedAt.startsWith(month))
      .reduce((s, w) => s + (videos.find(v => v.id === w.videoId)?.points || 0), 0);
    const taskPts = get<TaskSubmission>('heep_submissions')
      .filter(s => s.userId === userId && s.submittedAt.startsWith(month))
      .reduce((s, sub) => s + sub.score, 0);
    return watchPts + taskPts;
  },

  getMonthlyLeaderboard: (month: string): Array<{ user: User; score: number; watchPts: number; taskPts: number }> => {
    const users = get<User>('heep_users').filter(u => u.role === 'student');
    const videos = get<Video>('heep_videos');
    const watches = get<VideoWatch>('heep_watches');
    const submissions = get<TaskSubmission>('heep_submissions');
    return users.map(user => {
      const watchPts = watches.filter(w => w.userId === user.id && w.watchedAt.startsWith(month))
        .reduce((s, w) => s + (videos.find(v => v.id === w.videoId)?.points || 0), 0);
      const taskPts = submissions.filter(s => s.userId === user.id && s.submittedAt.startsWith(month))
        .reduce((s, sub) => s + sub.score, 0);
      return { user, score: watchPts + taskPts, watchPts, taskPts };
    }).sort((a, b) => b.score - a.score);
  },

  getEarnedRewards: (userId: string, month: string): Reward[] => {
    const score = store.getUserMonthlyScore(userId, month);
    return get<Reward>('heep_rewards')
      .filter(r => r.month === month && r.minScore <= score)
      .sort((a, b) => b.minScore - a.minScore);
  },
};

export function getEmbedUrl(url: string): string {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  if (url.includes('youtube.com/embed/')) return url;
  return url;
}

export function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

export function formatMonth(m: string): string {
  const [y, mo] = m.split('-');
  const months = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  return `${months[parseInt(mo) - 1]} ${y}`;
}
