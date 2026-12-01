import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  CATEGORY_META,
  EXERCISES,
  Exercise,
  ExerciseCategory,
} from './data/exercises';
import { ExercisePlayer } from './components/ExercisePlayer';
import { ActiveBreakTab } from './components/ActiveBreakTab';
import { PainReliefCard } from './components/PainReliefCard';
import { PinLock } from './components/PinLock';

const CATEGORIES_ORDER: ExerciseCategory[] = [
  'movilidad',
  'fortalecimiento',
  'estiramientos',
  'automasaje',
];

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `fisio_done_${y}-${m}-${day}`;
}

export function App() {
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const initialTab = urlParams.get('tab') === 'pausa' ? 'pausa' : 'rutina';
  const initialBlock =
    urlParams.get('block') === 'estiramientos' ? 'estiramientos' : undefined;

  const [tab, setTab] = useState<'rutina' | 'pausa'>(initialTab);
  const [pinRequired, setPinRequired] = useState<boolean | null>(null);
  const [pin, setPin] = useState<string>(() => localStorage.getItem('fisio_pin') || '');
  const [unlocked, setUnlocked] = useState(false);

  const [completedToday, setCompletedToday] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(getTodayKey());
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [playerState, setPlayerState] = useState<{
    exercises: Exercise[];
    startIndex: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then((r) => r.json())
      .then(async (data: { pinRequired: boolean }) => {
        if (!active) return;
        setPinRequired(data.pinRequired);
        if (!data.pinRequired) {
          setUnlocked(true);
          return;
        }
        if (pin) {
          const v = await fetch('/api/auth/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pin }),
          });
          if (v.ok && active) {
            setUnlocked(true);
          } else if (active) {
            localStorage.removeItem('fisio_pin');
            setPin('');
            setUnlocked(false);
          }
        }
      })
      .catch(() => {
        // Offline fallback (PWA): allow using cached exercises
        if (active) {
          setPinRequired(false);
          setUnlocked(true);
        }
      });
    return () => {
      active = false;
    };
  }, [pin]);

  const toggleComplete = (exerciseNumber: number) => {
    setCompletedToday((prev) => {
      const next = prev.includes(exerciseNumber)
        ? prev.filter((n) => n !== exerciseNumber)
        : [...prev, exerciseNumber];
      try {
        localStorage.setItem(getTodayKey(), JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  const resetToday = () => {
    setCompletedToday([]);
    try {
      localStorage.removeItem(getTodayKey());
    } catch {
      // ignore
    }
  };

  if (pinRequired === null) {
    return (
      <div className="min-h-dvh bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Cargando Fisio Cervical...
      </div>
    );
  }

  if (pinRequired && !unlocked) {
    return (
      <PinLock
        onUnlock={(validPin) => {
          localStorage.setItem('fisio_pin', validPin);
          setPin(validPin);
          setUnlocked(true);
        }}
      />
    );
  }

  const progressPct = Math.round((completedToday.length / EXERCISES.length) * 100);

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-slate-950/85 backdrop-blur-md border-b border-slate-800/80 safe-top">
        <div className="max-w-lg mx-auto px-4 pb-3 pt-2 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              {tab === 'rutina' ? 'Rutina Cervical' : 'Pausa Activa'}
            </h1>
            <p className="text-xs text-slate-400">
              {tab === 'rutina'
                ? 'Plan diario completo (14 ejercicios)'
                : 'Movilidad o Estiramientos cada 1.5h – 2h'}
            </p>
          </div>
          {tab === 'rutina' && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30 tabular-nums">
                {completedToday.length}/{EXERCISES.length}
              </span>
              {completedToday.length > 0 && (
                <button
                  type="button"
                  onClick={resetToday}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 active:scale-95 transition"
                  title="Reiniciar progreso de hoy"
                  aria-label="Reiniciar progreso de hoy"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-lg w-full mx-auto px-4 pt-4 pb-28">
        {tab === 'rutina' ? (
          <div className="space-y-6">
            {/* Daily Progress + Start CTA */}
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">
                  Progreso de hoy
                </span>
                <span className="text-teal-300 font-bold tabular-nums">
                  {progressPct}%
                </span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-teal-400 to-sky-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setPlayerState({ exercises: EXERCISES, startIndex: 0 })
                }
                className="w-full py-3.5 px-4 rounded-xl bg-teal-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-teal-500/15 active:scale-[0.98] transition"
              >
                <Play className="w-4 h-4 fill-current" />
                Iniciar Rutina Guiada (1 al 14)
              </button>
            </div>

            {/* Pain / Heat Quick Card */}
            <PainReliefCard
              onOpenSelfMassage={() =>
                setPlayerState({ exercises: EXERCISES, startIndex: 13 })
              }
            />

            {/* Grouped Exercise List */}
            {CATEGORIES_ORDER.map((cat) => {
              const meta = CATEGORY_META[cat];
              const list = EXERCISES.filter((e) => e.category === cat);
              return (
                <section key={cat} className="space-y-2.5">
                  <div className="flex items-baseline justify-between px-1">
                    <div>
                      <h2 className={`text-sm font-bold ${meta.accentColor}`}>
                        {meta.label}{' '}
                        <span className="text-slate-500 font-normal text-xs">
                          ({meta.range})
                        </span>
                      </h2>
                      <p className="text-xs text-slate-400">{meta.description}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {list.map((ex) => {
                      const done = completedToday.includes(ex.number);
                      const globalIndex = EXERCISES.findIndex(
                        (item) => item.number === ex.number
                      );
                      return (
                        <div
                          key={ex.number}
                          className={`rounded-2xl border p-3.5 flex items-center gap-3 transition ${
                            done
                              ? 'bg-emerald-950/20 border-emerald-500/30'
                              : 'bg-slate-900 border-slate-800/90'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleComplete(ex.number)}
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition active:scale-90 ${
                              done
                                ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                                : 'bg-slate-950 border-slate-700 text-slate-400'
                            }`}
                            aria-label={`Marcar ejercicio ${ex.number}`}
                          >
                            {done ? (
                              <CheckCircle2 className="w-5 h-5" />
                            ) : (
                              <span className="text-xs font-bold">{ex.number}</span>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setPlayerState({
                                exercises: EXERCISES,
                                startIndex: globalIndex,
                              })
                            }
                            className="flex-1 min-w-0 text-left flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p
                                className={`text-sm font-semibold truncate ${
                                  done ? 'text-emerald-200' : 'text-slate-100'
                                }`}
                              >
                                {ex.title}
                              </p>
                              <p className="text-xs text-slate-400 mt-0.5 truncate">
                                {ex.sets ? `${ex.sets} series · ` : ''}
                                {ex.reps}
                                {ex.holdLabel ? ` · ${ex.holdLabel}` : ''}
                              </p>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-slate-800/80 flex items-center justify-center shrink-0">
                              <Play className="w-3.5 h-3.5 text-teal-400 fill-current ml-0.5" />
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <ActiveBreakTab
            pin={pin}
            initialBlock={initialBlock}
            completedToday={completedToday}
            onStartGuided={(exercises, startIndex) =>
              setPlayerState({ exercises, startIndex })
            }
          />
        )}
      </main>

      {/* Bottom Navigation Bar (iPhone-friendly) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-slate-950/90 backdrop-blur-lg border-t border-slate-800/80 safe-bottom">
        <div className="max-w-lg mx-auto grid grid-cols-2 px-4 pt-2 pb-1 gap-2">
          <button
            type="button"
            onClick={() => setTab('rutina')}
            className={`py-2.5 rounded-2xl flex flex-col items-center justify-center gap-1 transition active:scale-95 ${
              tab === 'rutina'
                ? 'text-teal-400 bg-teal-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-5 h-5" />
            <span className="text-[11px] font-bold">Rutina Cervical</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('pausa')}
            className={`py-2.5 rounded-2xl flex flex-col items-center justify-center gap-1 transition active:scale-95 ${
              tab === 'pausa'
                ? 'text-teal-400 bg-teal-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span className="text-[11px] font-bold">Pausa Activa</span>
          </button>
        </div>
      </nav>

      {/* Guided Video Player Modal */}
      {playerState && (
        <ExercisePlayer
          exercises={playerState.exercises}
          initialIndex={playerState.startIndex}
          completedNumbers={completedToday}
          onToggleComplete={toggleComplete}
          onClose={() => setPlayerState(null)}
        />
      )}
    </div>
  );
}

export default App;
