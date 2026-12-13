# GloboTalk — Full-Stack Global Stranger Video, Audio & Text Call App

Complete Node.js backend + responsive WebRTC frontend for connecting **real men and women** worldwide across all countries and languages.

## Project Structure
- `server.js` — Express web server, WebSocket matchmaking queue (Country, Language, Gender, Interests, Video/Audio/Text), WebRTC signaling relay, report/block handling, `/api/health`, `/api/ice-servers`, and optional `/api/translate`.
- `public/index.html` — Responsive UI for desktop & mobile.
- `public/styles.css` — Custom dark glassmorphism theme & animations.
- `public/app.js` — Live `RTCPeerConnection` + `getUserMedia` + WebSocket client with mic meter, call timer, typing indicators, and chat.
- `package.json` — Dependencies (`express`, `ws`, `dotenv`).
- `.env.example` — Optional TURN & Google Translate environment variables.
- `render.yaml` — Ready-to-use Render deployment blueprint.

## Run Locally
```bash
npm install
npm start
```
Open `http://localhost:3000` in **two browser tabs**, choose matching filters, and click **Start Live Video Call** in both tabs.

## Deploy Live (Free HTTPS on Render)
1. Upload this folder to a GitHub repository.
2. On [Render](https://render.com), click **New +** -> **Web Service** (or **Blueprint** using `render.yaml`).
3. Build command: `npm install` | Start command: `npm start`.
4. (Optional for 4G/5G mobile networks) Add `TURN_URL`, `TURN_USERNAME`, and `TURN_CREDENTIAL` in Render's Environment Variables.
