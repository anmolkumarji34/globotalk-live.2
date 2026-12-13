require('dotenv').config();
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const { WebSocketServer } = require('ws');

const app = express();
app.use(express.json({ limit: '64kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// --- REST API Endpoints ---

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptimeSeconds: Math.floor(process.uptime()),
    onlineUsers: clients.size,
    waitingQueue: queue.length
  });
});

app.get('/api/ice-servers', (_req, res) => {
  const iceServers = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ];

  if (process.env.TURN_URL && process.env.TURN_USERNAME && process.env.TURN_CREDENTIAL) {
    iceServers.push({
      urls: process.env.TURN_URL,
      username: process.env.TURN_USERNAME,
      credential: process.env.TURN_CREDENTIAL
    });
  }

  res.json({
    iceServers,
    turnConfigured: Boolean(process.env.TURN_URL && process.env.TURN_USERNAME && process.env.TURN_CREDENTIAL)
  });
});

app.post('/api/translate', async (req, res) => {
  const { text, targetLang = 'en' } = req.body || {};
  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'Missing text' });
  }
  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!apiKey) {
    return res.json({ translatedText: null, configured: false });
  }

  try {
    const url = `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: text.slice(0, 500), target: targetLang, format: 'text' })
    });
    if (!response.ok) {
      return res.status(502).json({ translatedText: null, error: 'Translation provider error' });
    }
    const data = await response.json();
    const translatedText = data?.data?.translations?.[0]?.translatedText || null;
    res.json({ translatedText, configured: true });
  } catch (err) {
    res.status(500).json({ translatedText: null, error: 'Translation failed' });
  }
});

// Fallback to index.html for root
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// --- WebSocket Signaling & Matchmaking Server ---

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const clients = new Map(); // id -> { id, ws, prefs, partnerId, waiting, blockedIds: Set }
const queue = [];          // array of waiting client IDs
const reports = [];        // in-memory report log (replace with DB in high-scale prod)

function send(ws, payload) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastStats() {
  const payload = {
    type: 'stats',
    onlineCount: clients.size,
    waitingCount: queue.length
  };
  for (const client of clients.values()) {
    send(client.ws, payload);
  }
}

function removeFromQueue(id) {
  const idx = queue.indexOf(id);
  if (idx !== -1) queue.splice(idx, 1);
}

function sanitizeText(val, maxLen = 40, fallback = '') {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen) || fallback;
}

function isCompatible(a, b) {
  if (a.blockedIds.has(b.id) || b.blockedIds.has(a.id)) return false;
  if (a.prefs.mode !== b.prefs.mode) return false;

  // Country filter: ALL matches anyone; otherwise require matching country
  if (a.prefs.country !== 'ALL' && b.prefs.country !== 'ALL' && a.prefs.country !== b.prefs.country) {
    return false;
  }

  // Language filter
  if (a.prefs.language !== 'All Languages' && b.prefs.language !== 'All Languages' && a.prefs.language !== b.prefs.language) {
    return false;
  }

  // Gender filter (both directions must be satisfied)
  if (a.prefs.targetGender !== 'ALL' && b.prefs.myGender !== a.prefs.targetGender) return false;
  if (b.prefs.targetGender !== 'ALL' && a.prefs.myGender !== b.prefs.targetGender) return false;

  return true;
}

function countSharedInterests(aList, bList) {
  if (!aList.length || !bList.length) return 0;
  const setB = new Set(bList.map(x => x.toLowerCase()));
  return aList.filter(x => setB.has(x.toLowerCase())).length;
}

function disconnectPartner(client, reason = 'partner_left') {
  if (!client || !client.partnerId) return;
  const partner = clients.get(client.partnerId);
  client.partnerId = null;
  if (partner) {
    partner.partnerId = null;
    send(partner.ws, { type: reason });
  }
}

function tryMatch(clientId) {
  const me = clients.get(clientId);
  if (!me || !me.waiting) return;

  let bestCandidate = null;
  let bestScore = -1;

  for (let i = queue.length - 1; i >= 0; i--) {
    const otherId = queue[i];
    if (otherId === clientId) continue;
    const other = clients.get(otherId);
    if (!other || !other.waiting) {
      queue.splice(i, 1);
      continue;
    }
    if (isCompatible(me, other)) {
      const score = countSharedInterests(me.prefs.interests, other.prefs.interests);
      if (score > bestScore) {
        bestScore = score;
        bestCandidate = other;
      }
    }
  }

  if (bestCandidate) {
    removeFromQueue(me.id);
    removeFromQueue(bestCandidate.id);
    me.waiting = false;
    bestCandidate.waiting = false;
    me.partnerId = bestCandidate.id;
    bestCandidate.partnerId = me.id;

    const sharedInterests = me.prefs.interests.filter(tag =>
      bestCandidate.prefs.interests.some(t => t.toLowerCase() === tag.toLowerCase())
    );

    send(me.ws, {
      type: 'matched',
      initiator: true,
      sharedInterests,
      partner: {
        name: bestCandidate.prefs.name,
        myGender: bestCandidate.prefs.myGender,
        country: bestCandidate.prefs.country,
        countryName: bestCandidate.prefs.countryName,
        countryFlag: bestCandidate.prefs.countryFlag,
        language: bestCandidate.prefs.language,
        interests: bestCandidate.prefs.interests
      }
    });

    send(bestCandidate.ws, {
      type: 'matched',
      initiator: false,
      sharedInterests,
      partner: {
        name: me.prefs.name,
        myGender: me.prefs.myGender,
        country: me.prefs.country,
        countryName: me.prefs.countryName,
        countryFlag: me.prefs.countryFlag,
        language: me.prefs.language,
        interests: me.prefs.interests
      }
    });

    broadcastStats();
  }
}

wss.on('connection', (ws) => {
  const id = crypto.randomUUID();
  const client = {
    id,
    ws,
    isAlive: true,
    prefs: {
      mode: 'video',
      name: 'Stranger',
      myGender: 'Man',
      targetGender: 'ALL',
      country: 'ALL',
      countryName: 'Global',
      countryFlag: '🌍',
      language: 'All Languages',
      interests: []
    },
    partnerId: null,
    waiting: false,
    blockedIds: new Set()
  };

  clients.set(id, client);
  send(ws, { type: 'welcome', clientId: id });
  broadcastStats();

  ws.on('pong', () => {
    client.isAlive = true;
  });

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch (_) {
      return;
    }

    switch (msg.type) {
      case 'find': {
        disconnectPartner(client, 'partner_left');
        removeFromQueue(id);

        const validModes = ['video', 'audio', 'text'];
        const validGenders = ['Man', 'Woman'];
        const validTargets = ['ALL', 'Man', 'Woman'];

        client.prefs = {
          mode: validModes.includes(msg.mode) ? msg.mode : 'video',
          name: sanitizeText(msg.name, 24, 'Stranger'),
          myGender: validGenders.includes(msg.myGender) ? msg.myGender : 'Man',
          targetGender: validTargets.includes(msg.targetGender) ? msg.targetGender : 'ALL',
          country: sanitizeText(msg.country, 12, 'ALL'),
          countryName: sanitizeText(msg.countryName, 40, 'Global'),
          countryFlag: sanitizeText(msg.countryFlag, 8, '🌍'),
          language: sanitizeText(msg.language, 40, 'All Languages'),
          interests: Array.isArray(msg.interests)
            ? msg.interests.slice(0, 8).map(t => sanitizeText(String(t), 24)).filter(Boolean)
            : []
        };

        client.waiting = true;
        queue.push(id);
        send(ws, { type: 'searching' });
        broadcastStats();
        tryMatch(id);
        break;
      }

      case 'leave': {
        client.waiting = false;
        removeFromQueue(id);
        disconnectPartner(client, 'partner_left');
        broadcastStats();
        break;
      }

      case 'report': {
        if (client.partnerId) {
          client.blockedIds.add(client.partnerId);
          reports.push({
            at: new Date().toISOString(),
            reporterId: id,
            reportedId: client.partnerId,
            reason: sanitizeText(msg.reason, 120, 'Unspecified')
          });
          disconnectPartner(client, 'partner_left');
        }
        break;
      }

      case 'offer':
      case 'answer':
      case 'ice-candidate': {
        if (client.partnerId) {
          const partner = clients.get(client.partnerId);
          if (partner) send(partner.ws, msg);
        }
        break;
      }

      case 'chat': {
        const text = sanitizeText(msg.text, 500);
        if (text && client.partnerId) {
          const partner = clients.get(client.partnerId);
          if (partner) {
            send(partner.ws, { type: 'chat', text, senderName: client.prefs.name });
          }
        }
        break;
      }

      case 'typing': {
        if (client.partnerId) {
          const partner = clients.get(client.partnerId);
          if (partner) {
            send(partner.ws, { type: 'typing', isTyping: Boolean(msg.isTyping) });
          }
        }
        break;
      }
    }
  });

  ws.on('close', () => {
    removeFromQueue(id);
    disconnectPartner(client, 'partner_left');
    clients.delete(id);
    broadcastStats();
  });
});

// Keep-alive heartbeat so idle WebSockets don't drop behind proxies (Render/Nginx)
const heartbeat = setInterval(() => {
  for (const [id, client] of clients.entries()) {
    if (!client.isAlive) {
      client.ws.terminate();
      removeFromQueue(id);
      disconnectPartner(client, 'partner_left');
      clients.delete(id);
      continue;
    }
    client.isAlive = false;
    client.ws.ping();
  }
}, 25000);

wss.on('close', () => clearInterval(heartbeat));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`GloboTalk full-stack server listening on http://localhost:${PORT}`);
});
