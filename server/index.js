import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cron from 'node-cron';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const PORT = Number(process.env.PORT || 3001);
const APP_PIN = (process.env.APP_PIN || '').trim();
const APP_URL = (process.env.APP_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const DATA_DIR = path.resolve(ROOT_DIR, process.env.DATA_DIR || './data');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

fs.mkdirSync(DATA_DIR, { recursive: true });

const DEFAULT_SETTINGS = {
  emailEnabled: false,
  recipientEmail: '',
  startTime: '08:00',
  endTime: '18:00',
  intervalMinutes: 120,
  activeDays: [1, 2, 3, 4, 5],
  timezone: 'America/Bogota',
  nextBlock: 'movilidad',
  pausedUntilDate: null,
  lastSentAt: null,
  lastSentSlotKey: null,
};

function loadSettings() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const raw = fs.readFileSync(SETTINGS_FILE, 'utf-8');
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (err) {
    console.error('Error reading settings.json:', err);
  }
  return { ...DEFAULT_SETTINGS };
}

function saveSettings(next) {
  const merged = { ...DEFAULT_SETTINGS, ...next };
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(merged, null, 2), 'utf-8');
  return merged;
}

let settings = loadSettings();

function isGmailConfigured() {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

function createTransporter() {
  if (!isGmailConfigured()) {
    throw new Error('GMAIL_USER o GMAIL_APP_PASSWORD no están configurados en el servidor.');
  }
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
}

const BLOCK_DETAILS = {
  movilidad: {
    title: 'Bloque A: Movilidad Cervical (1 al 5)',
    subtitle: '2 series × 10 repeticiones suaves y controladas',
    color: '#0284c7',
    items: [
      '1. RdM de la flexión del cuello — 2×10 reps',
      '2. Extensión cervical en silla — 2×10 reps',
      '3. Rotación cervical sentado — 2×10 reps',
      '4. Flexión lateral del cuello — 2×10 reps',
      '5. Rotación de hombro — 2×10 reps',
    ],
  },
  estiramientos: {
    title: 'Bloque B: Estiramientos Cervicales (10 al 13)',
    subtitle: '2 repeticiones × 20 segundos manteniendo cada lado',
    color: '#059669',
    items: [
      '10. Auto-estiramiento cervical en rotación — 2×20s',
      '11. Estiramiento de la flexión del cuello — 2×20s',
      '12. Estiramiento de elevador de la escápula — 2×20s',
      '13. Estiramiento cervical lateral en flexión — 2×20s',
    ],
  },
};

async function sendActiveBreakEmail(to, blockKey, isTest = false) {
  const transporter = createTransporter();
  const block = BLOCK_DETAILS[blockKey] || BLOCK_DETAILS.movilidad;
  const targetUrl = `${APP_URL}/?tab=pausa&block=${blockKey}`;

  const subjectPrefix = isTest ? '[PRUEBA] ' : '';
  const subject = `${subjectPrefix}⏰ Pausa Activa Cervical — ${block.title}`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; background: #0f172a; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #1e293b;">
      <div style="background: ${block.color}; padding: 20px 24px;">
        <p style="margin: 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: rgba(255,255,255,0.85); font-weight: 700;">
          ${isTest ? 'Correo de prueba • ' : ''}Recordatorio de Pausa Activa
        </p>
        <h1 style="margin: 6px 0 0; font-size: 20px; color: #ffffff;">${block.title}</h1>
      </div>
      <div style="padding: 24px;">
        <p style="margin: 0 0 14px; color: #cbd5e1; font-size: 15px; line-height: 1.5;">
          Es momento de hacer una pausa breve para cuidar tu cuello. Hoy en esta pausa toca:
        </p>
        <p style="margin: 0 0 14px; font-size: 13px; color: #94a3b8; font-weight: 600;">
          ${block.subtitle}
        </p>
        <ul style="margin: 0 0 22px; padding-left: 18px; color: #e2e8f0; font-size: 14px; line-height: 1.7;">
          ${block.items.map((item) => `<li>${item}</li>`).join('')}
        </ul>
        <a href="${targetUrl}" style="display: inline-block; background: #14b8a6; color: #042f2e; text-decoration: none; font-weight: 700; padding: 14px 22px; border-radius: 12px; font-size: 15px;">
          Abrir Pausa Activa en la App →
        </a>
        <p style="margin: 20px 0 0; font-size: 12px; color: #64748b;">
          Recuerda realizar los movimientos de forma controlada y sin dolor.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Fisio Cervical" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
  });
}

function getZonedParts(date, timeZone) {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      weekday: 'short',
      hour12: false,
    });
    const parts = Object.fromEntries(
      formatter.formatToParts(date).map((p) => [p.type, p.value])
    );
    const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const hour = Number(parts.hour === '24' ? '0' : parts.hour);
    const minute = Number(parts.minute);
    const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
    const dayOfWeek = weekdayMap[parts.weekday] ?? date.getDay();
    return { hour, minute, dateStr, dayOfWeek, nowMins: hour * 60 + minute };
  } catch {
    const hour = date.getHours();
    const minute = date.getMinutes();
    const dateStr = date.toISOString().slice(0, 10);
    return { hour, minute, dateStr, dayOfWeek: date.getDay(), nowMins: hour * 60 + minute };
  }
}

function parseTimeToMins(hhmm) {
  const [h, m] = (hhmm || '08:00').split(':').map(Number);
  return (Number.isFinite(h) ? h : 8) * 60 + (Number.isFinite(m) ? m : 0);
}

// Check every minute if an active-break email is due
cron.schedule('* * * * *', async () => {
  if (!settings.emailEnabled || !settings.recipientEmail || !isGmailConfigured()) {
    return;
  }

  const now = new Date();
  const { dateStr, dayOfWeek, nowMins } = getZonedParts(now, settings.timezone);

  if (settings.pausedUntilDate === dateStr) return;
  if (!Array.isArray(settings.activeDays) || !settings.activeDays.includes(dayOfWeek)) return;

  const startMins = parseTimeToMins(settings.startTime);
  const endMins = parseTimeToMins(settings.endTime);
  const interval = Number(settings.intervalMinutes) === 90 ? 90 : 120;

  if (nowMins < startMins || nowMins > endMins) return;

  // Trigger on slots: startMins + k * interval (skipping k=0? Actually k=1.. so first reminder is 1.5h or 2h after start, or k=0 if user expects start time. Let's trigger at startMins + k*interval for k >= 1, and if startMins == nowMins only if they want; usually k >= 1 means 2h after starting work!)
  const diff = nowMins - startMins;
  if (diff <= 0 || diff % interval !== 0) return;

  const slotKey = `${dateStr}-${nowMins}`;
  if (settings.lastSentSlotKey === slotKey) return;

  const blockToSend = settings.nextBlock === 'estiramientos' ? 'estiramientos' : 'movilidad';
  try {
    await sendActiveBreakEmail(settings.recipientEmail, blockToSend, false);
    const nextBlock = blockToSend === 'movilidad' ? 'estiramientos' : 'movilidad';
    settings = saveSettings({
      ...settings,
      nextBlock,
      lastSentAt: now.toISOString(),
      lastSentSlotKey: slotKey,
    });
    console.log(`[Cron] Pausa activa (${blockToSend}) enviada a ${settings.recipientEmail}`);
  } catch (err) {
    console.error('[Cron] Error enviando correo de pausa activa:', err.message);
  }
});

const app = express();
app.use(cors());
app.use(express.json());

function requirePin(req, res, next) {
  if (!APP_PIN) return next();
  const provided = String(req.headers['x-app-pin'] || '');
  if (provided === APP_PIN) return next();
  return res.status(401).json({ error: 'PIN incorrecto o requerido' });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, gmailConfigured: isGmailConfigured(), pinRequired: Boolean(APP_PIN) });
});

app.get('/api/auth/status', (_req, res) => {
  res.json({ pinRequired: Boolean(APP_PIN) });
});

app.post('/api/auth/verify', (req, res) => {
  if (!APP_PIN) return res.json({ ok: true });
  const { pin } = req.body || {};
  if (String(pin || '') === APP_PIN) {
    return res.json({ ok: true });
  }
  return res.status(401).json({ ok: false, error: 'PIN incorrecto' });
});

app.get('/api/settings', requirePin, (_req, res) => {
  res.json({
    ...settings,
    gmailConfigured: isGmailConfigured(),
    gmailSender: process.env.GMAIL_USER || null,
  });
});

app.put('/api/settings', requirePin, (req, res) => {
  const body = req.body || {};
  const allowed = {
    emailEnabled: typeof body.emailEnabled === 'boolean' ? body.emailEnabled : settings.emailEnabled,
    recipientEmail: typeof body.recipientEmail === 'string' ? body.recipientEmail.trim() : settings.recipientEmail,
    startTime: typeof body.startTime === 'string' ? body.startTime : settings.startTime,
    endTime: typeof body.endTime === 'string' ? body.endTime : settings.endTime,
    intervalMinutes: body.intervalMinutes === 90 ? 90 : 120,
    activeDays: Array.isArray(body.activeDays) ? body.activeDays : settings.activeDays,
    timezone: typeof body.timezone === 'string' && body.timezone ? body.timezone : settings.timezone,
    nextBlock: body.nextBlock === 'estiramientos' ? 'estiramientos' : 'movilidad',
    pausedUntilDate: body.pausedUntilDate === null || typeof body.pausedUntilDate === 'string' ? body.pausedUntilDate : settings.pausedUntilDate,
  };
  settings = saveSettings({ ...settings, ...allowed });
  res.json({
    ...settings,
    gmailConfigured: isGmailConfigured(),
    gmailSender: process.env.GMAIL_USER || null,
  });
});

app.post('/api/email/test', requirePin, async (req, res) => {
  const targetEmail = (req.body?.email || settings.recipientEmail || '').trim();
  const block = req.body?.block === 'estiramientos' ? 'estiramientos' : settings.nextBlock;
  if (!targetEmail) {
    return res.status(400).json({ error: 'Ingresa un correo electrónico de destino primero.' });
  }
  try {
    await sendActiveBreakEmail(targetEmail, block, true);
    res.json({ ok: true, message: `Correo de prueba enviado a ${targetEmail}` });
  } catch (err) {
    res.status(500).json({ error: err.message || 'No se pudo enviar el correo.' });
  }
});

// Serve built frontend in production
const DIST_DIR = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Fisio Cervical server running on http://localhost:${PORT}`);
});
