import { useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Mail,
  Play,
  Send,
  AlertTriangle,
  Clock,
  PauseCircle,
} from 'lucide-react';
import {
  Exercise,
  MOBILITY_EXERCISES,
  STRETCHING_EXERCISES,
} from '../data/exercises';

export interface NotificationSettings {
  emailEnabled: boolean;
  recipientEmail: string;
  startTime: string;
  endTime: string;
  intervalMinutes: 90 | 120;
  activeDays: number[];
  timezone: string;
  nextBlock: 'movilidad' | 'estiramientos';
  pausedUntilDate: string | null;
  lastSentAt: string | null;
  gmailConfigured?: boolean;
  gmailSender?: string | null;
}

interface ActiveBreakTabProps {
  pin: string;
  initialBlock?: 'movilidad' | 'estiramientos';
  completedToday: number[];
  onStartGuided: (exercises: Exercise[], startIndex: number) => void;
}

const DAYS = [
  { id: 1, label: 'L' },
  { id: 2, label: 'M' },
  { id: 3, label: 'X' },
  { id: 4, label: 'J' },
  { id: 5, label: 'V' },
  { id: 6, label: 'S' },
  { id: 0, label: 'D' },
];

export function ActiveBreakTab({
  pin,
  initialBlock,
  completedToday,
  onStartGuided,
}: ActiveBreakTabProps) {
  const [selectedBlock, setSelectedBlock] = useState<'movilidad' | 'estiramientos'>(
    initialBlock || 'movilidad'
  );
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const authHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(pin ? { 'x-app-pin': pin } : {}),
  };

  useEffect(() => {
    fetch('/api/settings', { headers: authHeaders })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: NotificationSettings | null) => {
        if (data) {
          const detectedTz =
            Intl.DateTimeFormat().resolvedOptions().timeZone || data.timezone;
          setSettings({
            ...data,
            timezone: data.timezone || detectedTz,
          });
          if (!initialBlock && data.nextBlock) {
            setSelectedBlock(data.nextBlock);
          }
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);

  const activeExercises =
    selectedBlock === 'movilidad' ? MOBILITY_EXERCISES : STRETCHING_EXERCISES;

  const todayStr = new Date().toISOString().slice(0, 10);
  const isPausedToday = settings?.pausedUntilDate === todayStr;

  const handleSave = async (override?: Partial<NotificationSettings>) => {
    if (!settings) return;
    setSaving(true);
    setFeedback(null);
    const payload = { ...settings, ...override };
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error guardando configuración');
      setSettings(data);
      setFeedback({ type: 'ok', text: 'Configuración guardada correctamente.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al guardar',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    if (!settings?.recipientEmail) {
      setFeedback({ type: 'err', text: 'Escribe tu correo electrónico primero.' });
      return;
    }
    setTesting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/email/test', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          email: settings.recipientEmail,
          block: selectedBlock,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo enviar');
      setFeedback({ type: 'ok', text: data.message });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error enviando prueba',
      });
    } finally {
      setTesting(false);
    }
  };

  const toggleDay = (dayId: number) => {
    if (!settings) return;
    const exists = settings.activeDays.includes(dayId);
    const nextDays = exists
      ? settings.activeDays.filter((d) => d !== dayId)
      : [...settings.activeDays, dayId];
    setSettings({ ...settings, activeDays: nextDays });
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Intro */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
        <p className="text-xs text-slate-300 leading-relaxed">
          En tus pausas activas (cada 1.5h o 2h mientras trabajas) alterna entre{' '}
          <span className="text-sky-300 font-semibold">Movilidad (1–5)</span> y{' '}
          <span className="text-emerald-300 font-semibold">Estiramientos (10–13)</span>.
          No necesitas hacer los 14 ejercicios en cada pausa.
        </p>
      </div>

      {/* Block Switcher */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-900 border border-slate-800">
        <button
          type="button"
          onClick={() => setSelectedBlock('movilidad')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition ${
            selectedBlock === 'movilidad'
              ? 'bg-sky-500 text-slate-950 shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Bloque A: Movilidad (1–5)
        </button>
        <button
          type="button"
          onClick={() => setSelectedBlock('estiramientos')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition ${
            selectedBlock === 'estiramientos'
              ? 'bg-emerald-500 text-slate-950 shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Bloque B: Estiramientos (10–13)
        </button>
      </div>

      {/* Start Guided Break CTA */}
      <button
        type="button"
        onClick={() => onStartGuided(activeExercises, 0)}
        className={`w-full py-4 px-5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition ${
          selectedBlock === 'movilidad'
            ? 'bg-sky-500 text-slate-950 shadow-sky-500/20'
            : 'bg-emerald-500 text-slate-950 shadow-emerald-500/20'
        }`}
      >
        <Play className="w-4 h-4 fill-current" />
        Iniciar Pausa Activa ({activeExercises.length} ejercicios)
      </button>

      {/* Exercises in Selected Block */}
      <div className="space-y-2.5">
        {activeExercises.map((ex, idx) => {
          const done = completedToday.includes(ex.number);
          return (
            <button
              key={ex.number}
              type="button"
              onClick={() => onStartGuided(activeExercises, idx)}
              className="w-full text-left rounded-2xl bg-slate-900 border border-slate-800/90 p-3.5 flex items-center justify-between gap-3 active:scale-[0.99] transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                    selectedBlock === 'movilidad'
                      ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {ex.number}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100 truncate">
                    {ex.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {ex.sets ? `${ex.sets} series · ` : ''}
                    {ex.reps}
                    {ex.holdLabel ? ` · ${ex.holdLabel}` : ''}
                  </p>
                </div>
              </div>
              {done ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <Play className="w-4 h-4 text-slate-500 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Email Notification Settings */}
      {settings && (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center">
                <Mail className="w-4 h-4 text-teal-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Recordatorios por Correo
                </h3>
                <p className="text-[11px] text-slate-400">
                  Alternancia automática en cada pausa
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setSettings({ ...settings, emailEnabled: !settings.emailEnabled })
              }
              className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition ${
                settings.emailEnabled
                  ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              {settings.emailEnabled ? (
                <>
                  <Bell className="w-3.5 h-3.5" /> Activo
                </>
              ) : (
                <>
                  <BellOff className="w-3.5 h-3.5" /> Apagado
                </>
              )}
            </button>
          </div>

          {!settings.gmailConfigured && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-200/90 leading-relaxed">
                Falta configurar <code>GMAIL_USER</code> y{' '}
                <code>GMAIL_APP_PASSWORD</code> en el archivo <code>.env</code> o en
                las variables de entorno de Coolify para enviar correos gratis.
              </p>
            </div>
          )}

          {/* Recipient Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Correo de destino
            </label>
            <input
              type="email"
              value={settings.recipientEmail}
              onChange={(e) =>
                setSettings({ ...settings, recipientEmail: e.target.value })
              }
              placeholder="tu_correo@gmail.com"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-500"
            />
          </div>

          {/* Schedule Hours */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Hora inicio
              </label>
              <input
                type="time"
                value={settings.startTime}
                onChange={(e) =>
                  setSettings({ ...settings, startTime: e.target.value })
                }
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Hora fin
              </label>
              <input
                type="time"
                value={settings.endTime}
                onChange={(e) =>
                  setSettings({ ...settings, endTime: e.target.value })
                }
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          {/* Interval */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Frecuencia
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSettings({ ...settings, intervalMinutes: 90 })}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition ${
                  settings.intervalMinutes === 90
                    ? 'bg-teal-500/20 border-teal-500/40 text-teal-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <Clock className="w-3.5 h-3.5" /> Cada 1h 30m
              </button>
              <button
                type="button"
                onClick={() => setSettings({ ...settings, intervalMinutes: 120 })}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition ${
                  settings.intervalMinutes === 120
                    ? 'bg-teal-500/20 border-teal-500/40 text-teal-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <Clock className="w-3.5 h-3.5" /> Cada 2 horas
              </button>
            </div>
          </div>

          {/* Days of Week */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Días activos
            </label>
            <div className="flex justify-between gap-1.5">
              {DAYS.map((d) => {
                const active = settings.activeDays.includes(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDay(d.id)}
                    className={`flex-1 h-10 rounded-xl text-xs font-bold border transition ${
                      active
                        ? 'bg-teal-500 text-slate-950 border-teal-400'
                        : 'bg-slate-950 text-slate-500 border-slate-800'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Timezone & Pause Today */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-slate-400 truncate">
              Zona: <strong className="text-slate-300">{settings.timezone}</strong>
            </span>
            <button
              type="button"
              onClick={() =>
                handleSave({
                  pausedUntilDate: isPausedToday ? null : todayStr,
                })
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 shrink-0 transition ${
                isPausedToday
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                  : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              <PauseCircle className="w-3.5 h-3.5" />
              {isPausedToday ? 'Reanudar hoy' : 'Pausar por hoy'}
            </button>
          </div>

          {feedback && (
            <p
              className={`text-xs font-medium px-3 py-2 rounded-xl border ${
                feedback.type === 'ok'
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
              }`}
            >
              {feedback.text}
            </p>
          )}

          {/* Save & Test */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={testing}
              onClick={handleTestEmail}
              className="py-3 px-3 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {testing ? 'Enviando...' : 'Probar correo'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave()}
              className="py-3 px-3 rounded-xl bg-teal-500 text-slate-950 font-bold text-xs active:scale-95 transition disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar horario'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
