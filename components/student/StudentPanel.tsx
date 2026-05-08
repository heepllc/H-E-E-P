import React, { useState, useCallback } from 'react';
import { User, Video, Task, TaskSubmission } from '../../types';
import { store, getEmbedUrl, currentMonth, formatMonth } from '../../store';
import Navbar from '../Navbar';

interface Props { currentUser: User; onLogout: () => void; }

type Tab = 'dashboard' | 'courses' | 'leaderboard' | 'rewards';

// ─── helpers ─────────────────────────────────────────────────────────────────
function Badge({ children, color }: { children: React.ReactNode; color: string }) {
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${color}`}>{children}</span>;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function StudentDashboard({ user }: { user: User }) {
  const month = currentMonth();
  const score = store.getUserMonthlyScore(user.id, month);
  const lb = store.getMonthlyLeaderboard(month);
  const rank = lb.findIndex(e => e.user.id === user.id) + 1;
  const videos = store.getVideos();
  const tasks = store.getTasks();
  const watchedCount = store.getWatches().filter(w => w.userId === user.id).length;
  const doneCount = store.getSubmissions().filter(s => s.userId === user.id).length;
  const rewards = store.getEarnedRewards(user.id, month);

  const nextRewards = store.getRewards()
    .filter(r => r.month === month && r.minScore > score)
    .sort((a, b) => a.minScore - b.minScore);
  const nextReward = nextRewards[0];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-indigo-900/60 to-purple-900/60 rounded-2xl border border-indigo-700/50 p-6">
        <p className="text-indigo-300 text-sm mb-1">Hoş geldiniz,</p>
        <h2 className="text-2xl font-bold text-white">{user.name} 👋</h2>
        <p className="text-gray-400 text-sm mt-1">{formatMonth(month)} ayı eğitim döneminde ilerlemeye devam edin.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
          <p className="text-gray-400 text-sm">Bu Ay Puanım</p>
          <p className="text-3xl font-bold text-yellow-400 mt-1">{score}</p>
          <p className="text-gray-500 text-xs mt-1">puan</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
          <p className="text-gray-400 text-sm">Sıralama</p>
          <p className="text-3xl font-bold text-indigo-400 mt-1">{rank > 0 ? `#${rank}` : '—'}</p>
          <p className="text-gray-500 text-xs mt-1">{lb.length} öğrenci içinde</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
          <p className="text-gray-400 text-sm">İzlenen Video</p>
          <p className="text-3xl font-bold text-green-400 mt-1">{watchedCount}</p>
          <p className="text-gray-500 text-xs mt-1">/ {videos.length} video</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
          <p className="text-gray-400 text-sm">Tamamlanan Görev</p>
          <p className="text-3xl font-bold text-pink-400 mt-1">{doneCount}</p>
          <p className="text-gray-500 text-xs mt-1">/ {tasks.length} görev</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Earned rewards */}
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-5">
          <h3 className="text-white font-semibold mb-4">Bu Ay Kazanılan Ödüller</h3>
          {rewards.length > 0 ? (
            <div className="space-y-3">
              {rewards.map(r => (
                <div key={r.id} className="flex items-center gap-3 bg-indigo-900/30 rounded-lg p-3 border border-indigo-700/50">
                  <span className="text-3xl">{r.emoji}</span>
                  <div>
                    <p className="text-white font-medium text-sm">{r.title}</p>
                    <p className="text-gray-400 text-xs">{r.description}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-500 text-sm">Henüz ödül kazanılmadı.</p>
              {nextReward && <p className="text-indigo-400 text-sm mt-1">{nextReward.minScore - score} puan daha kazanın → <strong>{nextReward.emoji} {nextReward.title}</strong></p>}
            </div>
          )}
        </div>

        {/* Next goal */}
        {nextReward && (
          <div className="bg-gray-800 rounded-xl border border-gray-700 p-5">
            <h3 className="text-white font-semibold mb-4">Sonraki Hedef</h3>
            <div className="text-center space-y-3">
              <span className="text-6xl">{nextReward.emoji}</span>
              <p className="text-white font-bold text-lg">{nextReward.title}</p>
              <p className="text-gray-400 text-sm">{nextReward.description}</p>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>{score} puan</span>
                  <span>{nextReward.minScore} puan</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full transition-all"
                    style={{ width: `${Math.min((score / nextReward.minScore) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-indigo-400 text-sm mt-2">{nextReward.minScore - score} puan kaldı</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Courses ──────────────────────────────────────────────────────────────────
function Courses({ user }: { user: User }) {
  const [videos] = useState(() => store.getVideos());
  const [tasks] = useState(() => store.getTasks());
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [watched, setWatched] = useState<Set<string>>(() => new Set(store.getWatches().filter(w => w.userId === user.id).map(w => w.videoId)));
  const [submitted, setSubmitted] = useState<Set<string>>(() => new Set(store.getSubmissions().filter(s => s.userId === user.id).map(s => s.taskId)));
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{ score: number; maxScore: number; correct: number[]; wrong: number[] } | null>(null);

  const handleWatch = useCallback((video: Video) => {
    setActiveVideo(video);
    setActiveTask(null);
    setQuizResult(null);
    if (!watched.has(video.id)) {
      store.addWatch(user.id, video.id);
      setWatched(prev => new Set([...prev, video.id]));
    }
  }, [watched, user.id]);

  const handleStartTask = useCallback((task: Task) => {
    if (submitted.has(task.id)) return;
    setActiveTask(task);
    setActiveVideo(null);
    setQuizAnswers({});
    setQuizResult(null);
  }, [submitted]);

  const handleSubmitQuiz = useCallback(() => {
    if (!activeTask) return;
    const correct: number[] = [];
    const wrong: number[] = [];
    activeTask.questions.forEach((q, i) => {
      if (quizAnswers[q.id] === q.correctAnswer) correct.push(i);
      else wrong.push(i);
    });
    const score = correct.length * activeTask.pointsPerQuestion;
    const maxScore = activeTask.questions.length * activeTask.pointsPerQuestion;
    const sub: Omit<TaskSubmission, 'id' | 'submittedAt'> = {
      taskId: activeTask.id,
      userId: user.id,
      answers: activeTask.questions.map(q => quizAnswers[q.id] ?? -1),
      score,
      maxScore,
    };
    store.addSubmission(sub);
    setSubmitted(prev => new Set([...prev, activeTask.id]));
    setQuizResult({ score, maxScore, correct, wrong });
  }, [activeTask, quizAnswers, user.id]);

  const videoTasks = (videoId: string) => tasks.filter(t => t.videoId === videoId);
  const standaloneTask = tasks.filter(t => !t.videoId);

  const categories = [...new Set(videos.map(v => v.category))];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Derslerim</h2>

      {/* Active video player */}
      {activeVideo && (
        <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden">
          <div className="aspect-video bg-black">
            {getEmbedUrl(activeVideo.url).includes('youtube.com/embed') ? (
              <iframe src={getEmbedUrl(activeVideo.url)} className="w-full h-full" allowFullScreen title={activeVideo.title} />
            ) : (
              <video src={activeVideo.url} controls className="w-full h-full" />
            )}
          </div>
          <div className="p-5 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-white font-semibold text-lg">{activeVideo.title}</h3>
              <p className="text-gray-400 text-sm mt-1">{activeVideo.description}</p>
              <div className="flex items-center gap-3 mt-3">
                <Badge color="bg-indigo-900/50 text-indigo-300">{activeVideo.category}</Badge>
                {activeVideo.duration && <span className="text-gray-500 text-xs">{activeVideo.duration}</span>}
                <Badge color="bg-yellow-900/50 text-yellow-300">{activeVideo.points} puan</Badge>
                {watched.has(activeVideo.id) && <Badge color="bg-green-900/50 text-green-300">✓ İzlendi</Badge>}
              </div>
            </div>
            <button onClick={() => setActiveVideo(null)} className="text-gray-500 hover:text-white p-2 rounded-lg hover:bg-gray-700 transition-colors flex-shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          {/* Tasks for this video */}
          {videoTasks(activeVideo.id).length > 0 && (
            <div className="border-t border-gray-700 p-5">
              <h4 className="text-white font-medium mb-3">Bu Videoya Ait Görevler</h4>
              <div className="space-y-2">
                {videoTasks(activeVideo.id).map(t => (
                  <div key={t.id} className="flex items-center justify-between bg-gray-700 rounded-lg p-3">
                    <div>
                      <p className="text-white text-sm font-medium">{t.title}</p>
                      <p className="text-gray-400 text-xs">{t.questions.length} soru • maks. {t.questions.length * t.pointsPerQuestion} puan</p>
                    </div>
                    {submitted.has(t.id) ? (
                      <Badge color="bg-green-900/50 text-green-300">✓ Tamamlandı</Badge>
                    ) : (
                      <button onClick={() => handleStartTask(t)} disabled={!watched.has(activeVideo.id)}
                        className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-sm px-3 py-1.5 rounded-lg transition-colors">
                        {watched.has(activeVideo.id) ? 'Başla' : 'Önce videoyu izle'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Active quiz */}
      {activeTask && !quizResult && (
        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-white font-bold text-xl">{activeTask.title}</h3>
            <button onClick={() => setActiveTask(null)} className="text-gray-500 hover:text-white p-2 rounded-lg hover:bg-gray-700 transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <p className="text-gray-400 text-sm mb-6">{activeTask.description}</p>
          <div className="space-y-6">
            {activeTask.questions.map((q, qi) => (
              <div key={q.id} className="space-y-3">
                <p className="text-white font-medium">{qi + 1}. {q.text}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oi) => (
                    <label key={oi} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${quizAnswers[q.id] === oi ? 'border-indigo-500 bg-indigo-900/40' : 'border-gray-600 hover:border-gray-500 hover:bg-gray-700'}`}>
                      <input type="radio" name={`q-${q.id}`} checked={quizAnswers[q.id] === oi} onChange={() => setQuizAnswers(a => ({ ...a, [q.id]: oi }))} className="accent-indigo-500 flex-shrink-0" />
                      <span className="text-sm text-gray-200">{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleSubmitQuiz}
              disabled={Object.keys(quizAnswers).length < activeTask.questions.length}
              className="bg-green-600 hover:bg-green-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
            >
              Gönder ({Object.keys(quizAnswers).length}/{activeTask.questions.length} cevaplandı)
            </button>
          </div>
        </div>
      )}

      {/* Quiz result */}
      {quizResult && activeTask && (
        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-8 text-center">
          <div className="text-6xl mb-4">{quizResult.score === quizResult.maxScore ? '🏆' : quizResult.score >= quizResult.maxScore * 0.7 ? '🎉' : '📚'}</div>
          <h3 className="text-2xl font-bold text-white mb-2">{activeTask.title} — Tamamlandı!</h3>
          <p className="text-gray-400 mb-6">{quizResult.correct.length} doğru, {quizResult.wrong.length} yanlış</p>
          <div className="inline-flex items-center gap-3 bg-indigo-900/40 rounded-2xl px-8 py-4 border border-indigo-700/50">
            <span className="text-4xl font-bold text-yellow-400">{quizResult.score}</span>
            <span className="text-gray-400">/ {quizResult.maxScore} puan</span>
          </div>
          <div className="mt-6">
            <button onClick={() => { setActiveTask(null); setQuizResult(null); }} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-lg font-medium transition-colors">
              Derslere Dön
            </button>
          </div>
        </div>
      )}

      {/* Video list by category */}
      {categories.map(cat => {
        const catVideos = videos.filter(v => v.category === cat);
        return (
          <div key={cat}>
            <h3 className="text-gray-300 font-semibold text-sm uppercase tracking-wider mb-3">{cat}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {catVideos.map(video => {
                const vTasks = videoTasks(video.id);
                const allDone = vTasks.every(t => submitted.has(t.id));
                const isWatched = watched.has(video.id);
                return (
                  <div key={video.id} className={`bg-gray-800 rounded-xl border ${isWatched && allDone ? 'border-green-700/50' : 'border-gray-700'} overflow-hidden hover:border-indigo-600 transition-colors`}>
                    {/* Thumbnail / placeholder */}
                    <div className="aspect-video bg-gray-900 flex items-center justify-center relative cursor-pointer group" onClick={() => handleWatch(video)}>
                      <div className="absolute inset-0 bg-indigo-900/20 group-hover:bg-indigo-900/30 transition-colors" />
                      <div className="w-16 h-16 rounded-full bg-indigo-600/80 group-hover:bg-indigo-500 flex items-center justify-center transition-colors z-10">
                        <svg className="w-8 h-8 text-white ml-1" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                      </div>
                      {isWatched && (
                        <div className="absolute top-2 right-2 bg-green-600 rounded-full p-1 z-10">
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                        </div>
                      )}
                      <div className="absolute bottom-2 right-2 bg-black/70 rounded px-1.5 py-0.5 text-xs text-white z-10">{video.duration || '—'}</div>
                    </div>
                    <div className="p-4">
                      <h4 className="text-white font-medium text-sm leading-snug">{video.title}</h4>
                      <p className="text-gray-500 text-xs mt-1 line-clamp-2">{video.description}</p>
                      <div className="flex items-center justify-between mt-3">
                        <Badge color="bg-yellow-900/50 text-yellow-300">{video.points} puan</Badge>
                        {vTasks.length > 0 && (
                          <span className="text-gray-500 text-xs">{vTasks.filter(t => submitted.has(t.id)).length}/{vTasks.length} görev</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Standalone tasks */}
      {standaloneTask.length > 0 && (
        <div>
          <h3 className="text-gray-300 font-semibold text-sm uppercase tracking-wider mb-3">Bağımsız Görevler</h3>
          <div className="space-y-3">
            {standaloneTask.map(task => (
              <div key={task.id} className="bg-gray-800 rounded-xl border border-gray-700 p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-white font-medium">{task.title}</p>
                  <p className="text-gray-400 text-sm mt-0.5">{task.description}</p>
                  <p className="text-gray-500 text-xs mt-1">{task.questions.length} soru • maks. {task.questions.length * task.pointsPerQuestion} puan</p>
                </div>
                {submitted.has(task.id) ? (
                  <Badge color="bg-green-900/50 text-green-300">✓ Tamamlandı</Badge>
                ) : (
                  <button onClick={() => handleStartTask(task)} className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-2 rounded-lg transition-colors flex-shrink-0">
                    Başla
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Leaderboard ──────────────────────────────────────────────────────────────
function Leaderboard({ user }: { user: User }) {
  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const lb = store.getMonthlyLeaderboard(selectedMonth);
  const myRank = lb.findIndex(e => e.user.id === user.id) + 1;
  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Lider Tablosu</h2>
        <input type="month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      {myRank > 0 && (
        <div className="bg-indigo-900/30 border border-indigo-700/50 rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">{myRank <= 3 ? medals[myRank - 1] : `#${myRank}`}</span>
          <div>
            <p className="text-white font-medium">Sıralamam: <strong>#{myRank}</strong></p>
            <p className="text-indigo-300 text-sm">{lb.find(e => e.user.id === user.id)?.score || 0} puan</p>
          </div>
        </div>
      )}

      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-700">
          <p className="text-gray-400 text-sm font-medium">{formatMonth(selectedMonth)} — Sıralama</p>
        </div>
        <div className="divide-y divide-gray-700">
          {lb.map((entry, i) => (
            <div key={entry.user.id} className={`flex items-center gap-4 px-5 py-4 ${entry.user.id === user.id ? 'bg-indigo-900/20' : ''}`}>
              <div className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold flex-shrink-0 ${i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-gray-300 text-black' : i === 2 ? 'bg-orange-600 text-white' : 'bg-gray-700 text-gray-300'}`}>
                {i < 3 ? medals[i] : i + 1}
              </div>
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0" style={{ backgroundColor: entry.user.avatarColor }}>
                {entry.user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm">{entry.user.name} {entry.user.id === user.id && <span className="text-indigo-400 text-xs">(ben)</span>}</p>
                <p className="text-gray-500 text-xs">{entry.watchPts} video + {entry.taskPts} görev puanı</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-yellow-400 font-bold">{entry.score}</p>
                <p className="text-gray-500 text-xs">puan</p>
              </div>
            </div>
          ))}
          {lb.length === 0 && <p className="px-5 py-8 text-gray-500 text-center text-sm">Bu ay için henüz veri yok.</p>}
        </div>
      </div>
    </div>
  );
}

// ─── Rewards page ─────────────────────────────────────────────────────────────
function RewardsPage({ user }: { user: User }) {
  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const myScore = store.getUserMonthlyScore(user.id, selectedMonth);
  const rewards = store.getRewards().filter(r => r.month === selectedMonth).sort((a, b) => a.minScore - b.minScore);
  const earned = rewards.filter(r => r.minScore <= myScore);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Ödüllerim</h2>
        <input type="month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <div className="bg-gray-800 rounded-xl border border-gray-700 p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-400 text-sm">{formatMonth(selectedMonth)} toplam puanım</span>
          <span className="text-yellow-400 font-bold text-2xl">{myScore}</span>
        </div>
        {rewards.length > 0 && (
          <div className="mt-3 space-y-2">
            {rewards.map(r => {
              const isEarned = r.minScore <= myScore;
              const progress = Math.min((myScore / r.minScore) * 100, 100);
              return (
                <div key={r.id} className={`flex items-center gap-3 ${isEarned ? 'opacity-100' : 'opacity-60'}`}>
                  <span className="text-sm text-gray-500 w-16 text-right">{r.minScore}</span>
                  <div className="flex-1 bg-gray-700 rounded-full h-2">
                    <div className={`h-2 rounded-full transition-all ${isEarned ? 'bg-green-500' : 'bg-indigo-500'}`} style={{ width: `${progress}%` }} />
                  </div>
                  <span className="text-lg">{r.emoji}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {rewards.length === 0 && <p className="text-gray-500 text-center py-8">Bu ay için henüz ödül tanımlanmamış.</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rewards.map(r => {
          const isEarned = r.minScore <= myScore;
          return (
            <div key={r.id} className={`rounded-2xl border p-6 transition-all ${isEarned ? 'bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border-indigo-600/50 shadow-lg shadow-indigo-900/20' : 'bg-gray-800 border-gray-700 opacity-50 grayscale'}`}>
              <div className="text-center space-y-3">
                <div className="text-5xl">{r.emoji}</div>
                <h3 className="text-white font-bold text-lg">{r.title}</h3>
                <p className="text-gray-400 text-sm">{r.description}</p>
                <div className={`inline-block px-4 py-1.5 rounded-full text-sm font-medium ${isEarned ? 'bg-green-900/50 text-green-300' : 'bg-gray-700 text-gray-400'}`}>
                  {isEarned ? '✓ Kazanıldı!' : `${r.minScore} puan gerekli`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── StudentPanel ─────────────────────────────────────────────────────────────
export default function StudentPanel({ currentUser, onLogout }: Props) {
  const [tab, setTab] = useState<Tab>('dashboard');

  const tabs = [
    { id: 'dashboard', label: 'Ana Sayfa', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg> },
    { id: 'courses', label: 'Derslerim', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.069A1 1 0 0121 8.868v6.264a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg> },
    { id: 'leaderboard', label: 'Sıralama', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg> },
    { id: 'rewards', label: 'Ödüllerim', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg> },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <Navbar currentUser={currentUser} activeTab={tab} tabs={tabs} onTabChange={id => setTab(id as Tab)} onLogout={onLogout} />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {tab === 'dashboard' && <StudentDashboard user={currentUser} />}
        {tab === 'courses' && <Courses user={currentUser} />}
        {tab === 'leaderboard' && <Leaderboard user={currentUser} />}
        {tab === 'rewards' && <RewardsPage user={currentUser} />}
      </main>
    </div>
  );
}
