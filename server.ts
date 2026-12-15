import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { handleTTSRequest } from './api/ttsHandler.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

// API Endpoint for Indonesian Text-To-Speech
app.post('/api/tts', async (req, res) => {
  try {
    const result = await handleTTSRequest(req.body);
    res.json({ success: true, ...result });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown server error';
    res.status(500).json({ success: false, error: errorMessage });
  }
});

// Serve production static assets
app.use(express.static(path.join(__dirname, 'dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`SuaraStudio ID Server running on http://0.0.0.0:${PORT}`);
});
