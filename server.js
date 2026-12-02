import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '128kb' }));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

// Simple per-process rate limit to protect a free API quota.
const windows = new Map();
function limitChat(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = windows.get(key) || { start: now, count: 0 };
  if (now - entry.start > 60_000) { entry.start = now; entry.count = 0; }
  entry.count += 1;
  windows.set(key, entry);
  if (entry.count > 12) return res.status(429).json({ error: 'Tu envoies trop de messages. Attends une minute puis réessaie.' });
  next();
}

app.get('/api/status', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ configured: Boolean(process.env.GEMINI_API_KEY), model: process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite', version: '2.0.0' });
});

app.post('/api/chat', limitChat, async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(503).json({ error: 'Le cerveau cloud n’est pas encore connecté. Ajoute GEMINI_API_KEY dans les variables secrètes de l’hébergeur.' });
    const { messages = [], memory = '' } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) return res.status(400).json({ error: 'Aucun message reçu.' });
    const safeMessages = messages.slice(-20).map(m => ({
      role: m?.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m?.content ?? '').slice(0, 8000) }]
    })).filter(m => m.parts[0].text.trim());
    if (!safeMessages.length || safeMessages.at(-1).role !== 'user') return res.status(400).json({ error: 'Le dernier message doit être un message utilisateur.' });

    const system = `Tu es Mini Ayy, l'assistant IA personnel de l'utilisateur. Tu parles français par défaut, avec un ton naturel, direct, chaleureux et intelligent. Tu peux être familier si l'utilisateur l'est, sans forcer. Tu expliques clairement, tu poses une seule question à la fois si une précision est nécessaire. Tu distingues toujours ce que tu sais, ce que tu supposes et ce que tu ne peux pas faire. Tu ne prétends jamais avoir envoyé un message, modifié un fichier, ouvert une application ou exécuté une action si aucun outil ne l'a réellement fait. Tu ne peux pas prendre le contrôle général d'iPadOS ni accéder aux autres applications sans intégration et autorisation explicites. Protège les données privées et n'invente jamais de souvenirs.

Mémoire personnelle fournie par l'utilisateur (contexte indicatif, ne pas la réciter inutilement) :\n${String(memory).slice(0, 5000) || 'Aucune mémoire enregistrée.'}`;
    const model = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: safeMessages,
        generationConfig: { temperature: 0.75, maxOutputTokens: 1600 }
      }),
      signal: AbortSignal.timeout(45_000)
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : upstream.status >= 500 ? 502 : upstream.status;
      return res.status(status).json({ error: upstream.status === 429 ? 'Le quota gratuit de l’IA est momentanément atteint. Réessaie plus tard.' : (data?.error?.message || 'Le fournisseur IA a refusé la demande. Vérifie la clé et le modèle.') });
    }
    const answer = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
    if (!answer) return res.status(502).json({ error: 'Le fournisseur IA a renvoyé une réponse vide.' });
    res.set('Cache-Control', 'no-store');
    res.json({ answer, model });
  } catch (error) {
    console.error('Mini Ayy chat error:', error?.message || error);
    res.status(500).json({ error: 'Impossible de joindre le cerveau cloud. Vérifie la connexion du serveur.' });
  }
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`Mini Ayy v2 prêt sur le port ${port}`));
