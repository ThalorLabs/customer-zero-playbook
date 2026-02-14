const express = require('express');
const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');

const app = express();
const PORT = process.env.PORT || 4173;
const SUBSCRIBERS_PATH = path.join(__dirname, 'data', 'subscribers.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function loadSubscribers() {
  try {
    const raw = fs.readFileSync(SUBSCRIBERS_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Failed to read subscribers file, returning []', error.message);
    return [];
  }
}

function saveSubscribers(subscribers) {
  fs.writeFileSync(SUBSCRIBERS_PATH, JSON.stringify(subscribers, null, 2));
}

app.post('/api/subscribe', (req, res) => {
  const { email, name, blocker } = req.body || {};

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email is required.' });
  }

  const subscribers = loadSubscribers();
  const existingIndex = subscribers.findIndex((entry) => entry.email.toLowerCase() === email.toLowerCase());
  const payload = {
    id: existingIndex >= 0 ? subscribers[existingIndex].id : nanoid(10),
    email: email.trim(),
    name: (name || '').trim(),
    blocker: (blocker || '').trim(),
    updatedAt: new Date().toISOString(),
    createdAt: existingIndex >= 0 ? subscribers[existingIndex].createdAt : new Date().toISOString()
  };

  if (existingIndex >= 0) {
    subscribers[existingIndex] = { ...subscribers[existingIndex], ...payload };
  } else {
    subscribers.push(payload);
  }

  saveSubscribers(subscribers);
  return res.json({ ok: true, received: payload });
});

app.get('/healthz', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Customer Zero Playbook listening on port ${PORT}`);
});
