import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/status', (_req, res) => {
  res.json({ configured: Boolean(process.env.GEMINI_API_KEY), model: process.env.GEMINI_MODEL || 'gemini-2.5-flash' });
});

app.post('/api/chat', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(503).json({ error: 'Le cerveau cloud n’est pas encore connecté. Ajoute GEMINI_API_KEY dans les variables secrètes du serveur.' });
    const { messages = [], memory = '' } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) return res.status(400).json({ error: 'Aucun message reçu.' });
    const safeMessages = messages.slice(-24).map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content ?? '').slice(0, 12000) }]
    }));
    const system = `Tu es Mini Ayy, un assistant IA personnel francophone, utile, naturel, précis et honnête. Tu t'adresses à l'utilisateur en français sauf demande contraire. Réponds clairement, sans prétendre avoir effectué une action que tu n'as pas réellement effectuée. Tu ne peux pas contrôler librement iPadOS ni les autres applications. Propose des méthodes via les fonctions officiellement accessibles (partage, Raccourcis, liens, API).\n\nMémoire fournie par l'utilisateur (à utiliser avec discernement) :\n${String(memory).slice(0, 6000) || 'Aucune mémoire enregistrée.'}`;
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: safeMessages,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1800 }
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data?.error?.message || 'Erreur du fournisseur IA.' });
    const answer = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
    if (!answer) return res.status(502).json({ error: 'Le fournisseur IA a renvoyé une réponse vide.' });
    res.json({ answer, model });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Impossible de joindre le cerveau cloud. Vérifie la connexion et la configuration.' });
  }
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`Mini Ayy prêt sur le port ${port}`));
