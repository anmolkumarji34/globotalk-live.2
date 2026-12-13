(function () {
  'use strict';

  const COUNTRIES = [
    { code: 'ALL', name: 'All Countries (Global)', flag: '🌍' },
    { code: 'AR', name: 'Argentina', flag: '🇦🇷' }, { code: 'AU', name: 'Australia', flag: '🇦🇺' },
    { code: 'BD', name: 'Bangladesh', flag: '🇧🇩' }, { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
    { code: 'CA', name: 'Canada', flag: '🇨🇦' }, { code: 'CN', name: 'China', flag: '🇨🇳' },
    { code: 'CO', name: 'Colombia', flag: '🇨🇴' }, { code: 'EG', name: 'Egypt', flag: '🇪🇬' },
    { code: 'FR', name: 'France', flag: '🇫🇷' }, { code: 'DE', name: 'Germany', flag: '🇩🇪' },
    { code: 'IN', name: 'India', flag: '🇮🇳' }, { code: 'ID', name: 'Indonesia', flag: '🇮🇩' },
    { code: 'IT', name: 'Italy', flag: '🇮🇹' }, { code: 'JP', name: 'Japan', flag: '🇯🇵' },
    { code: 'KE', name: 'Kenya', flag: '🇰🇪' }, { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
    { code: 'MY', name: 'Malaysia', flag: '🇲🇾' }, { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
    { code: 'NP', name: 'Nepal', flag: '🇳🇵' }, { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
    { code: 'NG', name: 'Nigeria', flag: '🇳🇬' }, { code: 'PK', name: 'Pakistan', flag: '🇵🇰' },
    { code: 'PH', name: 'Philippines', flag: '🇵🇭' }, { code: 'PL', name: 'Poland', flag: '🇵🇱' },
    { code: 'PT', name: 'Portugal', flag: '🇵🇹' }, { code: 'RU', name: 'Russia', flag: '🇷🇺' },
    { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦' }, { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
    { code: 'ZA', name: 'South Africa', flag: '🇿🇦' }, { code: 'ES', name: 'Spain', flag: '🇪🇸' },
    { code: 'LK', name: 'Sri Lanka', flag: '🇱🇰' }, { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
    { code: 'TH', name: 'Thailand', flag: '🇹🇭' }, { code: 'TR', name: 'Turkey', flag: '🇹🇷' },
    { code: 'UA', name: 'Ukraine', flag: '🇺🇦' }, { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪' },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' }, { code: 'US', name: 'United States', flag: '🇺🇸' },
    { code: 'VN', name: 'Vietnam', flag: '🇻🇳' }
  ];

  const LANGUAGES = [
    'All Languages', 'English', 'Hindi (हिन्दी)', 'Spanish (Español)', 'Arabic (العربية)',
    'Mandarin (中文)', 'Bengali (বাংলা)', 'Portuguese (Português)', 'Russian (Русский)',
    'Japanese (日本語)', 'French (Français)', 'German (Deutsch)', 'Korean (한국어)',
    'Urdu (اردو)', 'Tamil (தமிழ்)', 'Telugu (తెలుగు)', 'Turkish (Türkçe)',
    'Italian (Italiano)', 'Vietnamese (Tiếng Việt)', 'Indonesian (Bahasa Indonesia)',
    'Thai (ไทย)', 'Polish (Polski)', 'Dutch (Nederlands)', 'Swahili (Kiswahili)'
  ];

  const DEFAULT_INTERESTS = ['Travel', 'Music', 'Tech', 'Movies', 'Gaming', 'Language Exchange', 'Food', 'Art'];

  const state = {
    mode: 'video',
    status: 'idle', // 'idle' | 'searching' | 'connected'
    interests: ['Travel', 'Music'],
    allInterests: [...DEFAULT_INTERESTS],
    micEnabled: true,
    camEnabled: true,
    autoTranslate: false,
    ws: null,
    pc: null,
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    localStream: null,
    audioCtx: null,
    analyser: null,
    micData: null,
    callSeconds: 0,
    callTimerId: null,
    typingTimeout: null
  };

  const el = {
    onlineCount: document.getElementById('onlineCount'),
    modeBtns: document.querySelectorAll('.mode-btn'),
    filterToggleBtn: document.getElementById('filterToggleBtn'),
    filterBar: document.getElementById('filterBar'),
    displayNameInput: document.getElementById('displayNameInput'),
    myGenderSelect: document.getElementById('myGenderSelect'),
    targetGenderSelect: document.getElementById('targetGenderSelect'),
    countrySelect: document.getElementById('countrySelect'),
    languageSelect: document.getElementById('languageSelect'),
    interestChips: document.getElementById('interestChips'),
    interestInput: document.getElementById('interestInput'),
    addInterestBtn: document.getElementById('addInterestBtn'),

    remoteVideo: document.getElementById('remoteVideo'),
    localPip: document.getElementById('localPip'),
    localVideo: document.getElementById('localVideo'),
    localFallback: document.getElementById('localFallback'),
    micLevelBar: document.getElementById('micLevelBar'),

    statusDot: document.getElementById('statusDot'),
    statusText: document.getElementById('statusText'),
    partnerMetaPill: document.getElementById('partnerMetaPill'),
    partnerFlag: document.getElementById('partnerFlag'),
    partnerNameLabel: document.getElementById('partnerNameLabel'),
    partnerDetailsLabel: document.getElementById('partnerDetailsLabel'),
    callTimer: document.getElementById('callTimer'),

    stageOverlay: document.getElementById('stageOverlay'),
    idleCard: document.getElementById('idleCard'),
    idleIcon: document.getElementById('idleIcon'),
    heroStartBtn: document.getElementById('heroStartBtn'),
    heroStartLabel: document.getElementById('heroStartLabel'),
    searchingCard: document.getElementById('searchingCard'),
    searchingDetail: document.getElementById('searchingDetail'),
    cancelSearchBtn: document.getElementById('cancelSearchBtn'),
    audioOnlyCard: document.getElementById('audioOnlyCard'),
    audioPartnerInitials: document.getElementById('audioPartnerInitials'),
    audioPartnerName: document.getElementById('audioPartnerName'),
    audioPartnerSub: document.getElementById('audioPartnerSub'),

    toggleMicBtn: document.getElementById('toggleMicBtn'),
    micBtnIcon: document.getElementById('micBtnIcon'),
    toggleCamBtn: document.getElementById('toggleCamBtn'),
    camBtnIcon: document.getElementById('camBtnIcon'),
    primaryCallBtn: document.getElementById('primaryCallBtn'),
    primaryCallIcon: document.getElementById('primaryCallIcon'),
    primaryCallLabel: document.getElementById('primaryCallLabel'),
    endCallBtn: document.getElementById('endCallBtn'),
    reportBtn: document.getElementById('reportBtn'),

    autoTranslateToggle: document.getElementById('autoTranslateToggle'),
    chatMessages: document.getElementById('chatMessages'),
    typingIndicator: document.getElementById('typingIndicator'),
    chatForm: document.getElementById('chatForm'),
    chatInput: document.getElementById('chatInput'),
    sendMsgBtn: document.getElementById('sendMsgBtn'),
    toastContainer: document.getElementById('toastContainer'),

    safetyBtn: document.getElementById('safetyBtn'),
    safetyModal: document.getElementById('safetyModal'),
    closeSafetyModal: document.getElementById('closeSafetyModal'),
    acceptSafetyBtn: document.getElementById('acceptSafetyBtn'),

    reportModal: document.getElementById('reportModal'),
    reportReasonSelect: document.getElementById('reportReasonSelect'),
    cancelReportBtn: document.getElementById('cancelReportBtn'),
    confirmReportBtn: document.getElementById('confirmReportBtn')
  };

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function showToast(msg) {
    const div = document.createElement('div');
    div.className = 'pointer-events-auto px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-medium text-slate-100 shadow-xl';
    div.textContent = msg;
    el.toastContainer.appendChild(div);
    setTimeout(() => div.remove(), 2600);
  }

  function formatTime(sec) {
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  }

  function populateFilters() {
    el.countrySelect.innerHTML = COUNTRIES.map(c => `<option value="${c.code}">${c.flag} ${c.name}</option>`).join('');
    el.languageSelect.innerHTML = LANGUAGES.map(l => `<option value="${l}">${l}</option>`).join('');
    renderInterests();
  }

  function renderInterests() {
    el.interestChips.innerHTML = '';
    state.allInterests.forEach(tag => {
      const active = state.interests.includes(tag);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = active
        ? 'px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-600 text-white border border-indigo-400/50'
        : 'px-2.5 py-1 rounded-full text-[11px] bg-slate-900 text-slate-400 border border-slate-700 hover:text-slate-200';
      btn.textContent = (active ? '✓ ' : '+ ') + tag;
      btn.addEventListener('click', () => {
        state.interests = active ? state.interests.filter(t => t !== tag) : [...state.interests, tag];
        renderInterests();
      });
      el.interestChips.appendChild(btn);
    });
  }

  // --- Fetch ICE (STUN/TURN) Config from Backend ---
  async function loadIceServers() {
    try {
      const res = await fetch('/api/ice-servers');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.iceServers) && data.iceServers.length) {
          state.iceServers = data.iceServers;
        }
      }
    } catch (_) {}
  }

  // --- WebSocket Connection with Auto-Reconnect ---
  function connectWebSocket() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${location.host}`);
    state.ws = ws;

    ws.onopen = () => {
      el.statusDot.className = 'w-2 h-2 rounded-full bg-emerald-400';
      el.statusText.textContent = 'Server ready — click Start to match';
    };

    ws.onclose = () => {
      el.statusDot.className = 'w-2 h-2 rounded-full bg-rose-400';
      el.statusText.textContent = 'Reconnecting to server...';
      setTimeout(connectWebSocket, 2500);
    };

    ws.onmessage = async (event) => {
      let msg;
      try { msg = JSON.parse(event.data); } catch (_) { return; }

      if (msg.type === 'stats') {
        el.onlineCount.textContent = String(msg.onlineCount || 1);
      } else if (msg.type === 'matched') {
        await onMatched(msg);
      } else if (msg.type === 'offer' && state.pc) {
        await state.pc.setRemoteDescription(new RTCSessionDescription(msg.offer));
        const answer = await state.pc.createAnswer();
        await state.pc.setLocalDescription(answer);
        wsSend({ type: 'answer', answer });
      } else if (msg.type === 'answer' && state.pc) {
        await state.pc.setRemoteDescription(new RTCSessionDescription(msg.answer));
      } else if (msg.type === 'ice-candidate' && state.pc) {
        try { await state.pc.addIceCandidate(new RTCIceCandidate(msg.candidate)); } catch (_) {}
      } else if (msg.type === 'chat') {
        el.typingIndicator.classList.add('hidden');
        await appendChatMessage('partner', msg.text, msg.senderName || 'Stranger');
      } else if (msg.type === 'typing') {
        el.typingIndicator.classList.toggle('hidden', !msg.isTyping);
      } else if (msg.type === 'partner_left') {
        handleDisconnect('Stranger disconnected. Click Next to match again.');
        showToast('Stranger left the call');
      }
    };
  }

  function wsSend(payload) {
    if (state.ws && state.ws.readyState === 1) {
      state.ws.send(JSON.stringify(payload));
    }
  }

  // --- Local Media ---
  async function ensureLocalMedia() {
    if (state.mode === 'text') {
      stopLocalMedia();
      return null;
    }
    stopLocalMedia();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: state.mode === 'video'
    });
    state.localStream = stream;
    stream.getAudioTracks().forEach(t => { t.enabled = state.micEnabled; });
    stream.getVideoTracks().forEach(t => { t.enabled = state.camEnabled && state.mode === 'video'; });

    if (state.mode === 'video') {
      el.localVideo.srcObject = stream;
      el.localVideo.classList.remove('hidden');
      el.localFallback.classList.add('hidden');
    }

    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!state.audioCtx) state.audioCtx = new Ctx();
        if (state.audioCtx.state === 'suspended') await state.audioCtx.resume();
        const src = state.audioCtx.createMediaStreamSource(stream);
        const analyser = state.audioCtx.createAnalyser();
        analyser.fftSize = 128;
        src.connect(analyser);
        state.analyser = analyser;
        state.micData = new Uint8Array(analyser.frequencyBinCount);
      }
    } catch (_) {}

    return stream;
  }

  function stopLocalMedia() {
    if (state.localStream) {
      state.localStream.getTracks().forEach(t => t.stop());
      state.localStream = null;
    }
    state.analyser = null;
    el.localVideo.srcObject = null;
    el.localVideo.classList.add('hidden');
    el.localFallback.classList.remove('hidden');
  }

  function updateMicMeter() {
    if (state.analyser && state.micData && state.micEnabled) {
      state.analyser.getByteFrequencyData(state.micData);
      let sum = 0;
      for (let i = 0; i < state.micData.length; i++) sum += state.micData[i];
      const pct = Math.min(100, Math.round((sum / state.micData.length / 80) * 100));
      el.micLevelBar.style.width = pct + '%';
    } else {
      el.micLevelBar.style.width = '0%';
    }
    requestAnimationFrame(updateMicMeter);
  }

  // --- WebRTC Peer Setup ---
  function closePeer() {
    if (state.pc) {
      state.pc.close();
      state.pc = null;
    }
    el.remoteVideo.srcObject = null;
    clearInterval(state.callTimerId);
    state.callSeconds = 0;
  }

  async function onMatched(msg) {
    state.status = 'connected';
    const p = msg.partner || {};

    el.searchingCard.classList.add('hidden');
    el.idleCard.classList.add('hidden');
    el.partnerMetaPill.classList.remove('hidden');
    el.partnerMetaPill.classList.add('inline-flex');
    el.partnerFlag.textContent = p.countryFlag || '🌍';
    el.partnerNameLabel.textContent = p.name || 'Stranger';
    el.partnerDetailsLabel.textContent = `${p.myGender || ''} • ${p.countryName || 'Global'} • ${(p.language || 'All').split(' ')[0]}`;
    el.callTimer.textContent = '00:00';

    el.statusDot.className = 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse';
    el.statusText.textContent = 'Live Call Connected';
    el.primaryCallLabel.textContent = 'Next';
    el.primaryCallIcon.setAttribute('data-lucide', 'skip-forward');
    el.endCallBtn.disabled = false;
    el.reportBtn.disabled = false;
    el.chatInput.disabled = false;
    el.sendMsgBtn.disabled = false;
    el.chatInput.placeholder = `Message ${p.name || 'Stranger'}...`;

    if (state.mode === 'audio' || state.mode === 'text') {
      el.audioOnlyCard.classList.remove('hidden');
      el.audioOnlyCard.classList.add('flex');
      el.audioPartnerInitials.textContent = (p.name || 'ST').slice(0, 2).toUpperCase();
      el.audioPartnerName.textContent = p.name || 'Stranger';
      el.audioPartnerSub.textContent = state.mode === 'audio' ? 'Live WebRTC Voice Call' : 'Live Text Chat';
    } else {
      el.audioOnlyCard.classList.add('hidden');
      el.stageOverlay.classList.add('hidden');
    }

    el.chatMessages.innerHTML = '';
    appendSystemNote(`Connected with ${p.name || 'Stranger'} (${p.myGender || 'User'}, ${p.countryFlag || '🌍'} ${p.countryName || 'Global'})`);
    refreshIcons();

    state.callTimerId = setInterval(() => {
      state.callSeconds += 1;
      el.callTimer.textContent = formatTime(state.callSeconds);
    }, 1000);

    if (state.mode !== 'text') {
      closePeer();
      state.pc = new RTCPeerConnection({ iceServers: state.iceServers });
      if (state.localStream) {
        state.localStream.getTracks().forEach(track => state.pc.addTrack(track, state.localStream));
      }
      state.pc.ontrack = (e) => {
        el.remoteVideo.srcObject = e.streams[0];
      };
      state.pc.onicecandidate = (e) => {
        if (e.candidate) wsSend({ type: 'ice-candidate', candidate: e.candidate });
      };
      if (msg.initiator) {
        const offer = await state.pc.createOffer();
        await state.pc.setLocalDescription(offer);
        wsSend({ type: 'offer', offer });
      }
    }
  }

  async function startSearch() {
    closePeer();
    try {
      await ensureLocalMedia();
    } catch (err) {
      if (state.mode !== 'text') {
        showToast('Please allow camera/microphone permission');
        return;
      }
    }

    state.status = 'searching';
    el.stageOverlay.classList.remove('hidden');
    el.idleCard.classList.add('hidden');
    el.audioOnlyCard.classList.add('hidden');
    el.searchingCard.classList.remove('hidden');
    el.partnerMetaPill.classList.add('hidden');

    el.statusDot.className = 'w-2 h-2 rounded-full bg-amber-400 animate-ping';
    el.statusText.textContent = 'Waiting for a real user...';
    el.primaryCallLabel.textContent = 'Searching...';
    el.endCallBtn.disabled = false;
    el.reportBtn.disabled = true;
    el.chatInput.disabled = true;
    el.sendMsgBtn.disabled = true;

    const cObj = COUNTRIES.find(c => c.code === el.countrySelect.value) || COUNTRIES[0];
    wsSend({
      type: 'find',
      mode: state.mode,
      name: el.displayNameInput.value.trim() || 'Stranger',
      myGender: el.myGenderSelect.value,
      targetGender: el.targetGenderSelect.value,
      country: cObj.code,
      countryName: cObj.name,
      countryFlag: cObj.flag,
      language: el.languageSelect.value,
      interests: state.interests
    });
  }

  function handleDisconnect(message = 'Call ended') {
    closePeer();
    state.status = 'idle';
    el.stageOverlay.classList.remove('hidden');
    el.searchingCard.classList.add('hidden');
    el.audioOnlyCard.classList.add('hidden');
    el.idleCard.classList.remove('hidden');
    el.partnerMetaPill.classList.add('hidden');
    el.typingIndicator.classList.add('hidden');

    el.statusDot.className = 'w-2 h-2 rounded-full bg-slate-400';
    el.statusText.textContent = message;
    el.primaryCallLabel.textContent = 'Start';
    el.primaryCallIcon.setAttribute('data-lucide', 'play');
    el.endCallBtn.disabled = true;
    el.reportBtn.disabled = true;
    el.chatInput.disabled = true;
    el.sendMsgBtn.disabled = true;
    refreshIcons();
  }

  // --- Chat ---
  function appendSystemNote(text) {
    const div = document.createElement('div');
    div.className = 'text-center text-[11px] text-slate-400 bg-slate-900/70 border border-slate-800 rounded-lg py-1.5 px-3';
    div.textContent = text;
    el.chatMessages.appendChild(div);
  }

  async function appendChatMessage(sender, text, label) {
    const isMe = sender === 'me';
    const wrap = document.createElement('div');
    wrap.className = `flex flex-col ${isMe ? 'items-end' : 'items-start'}`;

    const bubble = document.createElement('div');
    bubble.className = isMe
      ? 'max-w-[85%] rounded-2xl rounded-br-sm bg-indigo-600 text-white px-3.5 py-2 text-xs sm:text-sm'
      : 'max-w-[85%] rounded-2xl rounded-bl-sm bg-slate-800 border border-slate-700 text-slate-100 px-3.5 py-2 text-xs sm:text-sm';

    const p = document.createElement('p');
    p.textContent = text;
    bubble.appendChild(p);

    if (!isMe && state.autoTranslate) {
      try {
        const res = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, targetLang: 'en' })
        });
        const data = await res.json();
        if (data.translatedText && data.translatedText !== text) {
          const tp = document.createElement('p');
          tp.className = 'mt-1 pt-1 border-t border-slate-700 text-[11px] text-cyan-300 italic';
          tp.textContent = '🌐 ' + data.translatedText;
          bubble.appendChild(tp);
        }
      } catch (_) {}
    }

    const meta = document.createElement('span');
    meta.className = 'text-[10px] text-slate-500 mt-1 px-1';
    meta.textContent = label;

    wrap.appendChild(bubble);
    wrap.appendChild(meta);
    el.chatMessages.appendChild(wrap);
    el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
  }

  // --- Events ---
  function bindEvents() {
    el.modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.mode;
        el.modeBtns.forEach(b => {
          const active = b.dataset.mode === state.mode;
          b.className = active
            ? 'mode-btn flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all bg-indigo-600 text-white shadow'
            : 'mode-btn flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all text-slate-400 hover:text-slate-100';
        });
        el.localPip.classList.toggle('hidden', state.mode === 'text');
        el.heroStartLabel.textContent = state.mode === 'video' ? 'Start Live Video Call' : (state.mode === 'audio' ? 'Start Live Audio Call' : 'Start Live Text Chat');
        el.idleIcon.setAttribute('data-lucide', state.mode === 'video' ? 'video' : (state.mode === 'audio' ? 'phone' : 'message-square'));
        refreshIcons();
      });
    });

    el.filterToggleBtn.addEventListener('click', () => el.filterBar.classList.toggle('hidden'));

    function addInterest() {
      const v = el.interestInput.value.trim();
      if (!v) return;
      if (!state.allInterests.includes(v)) state.allInterests.push(v);
      if (!state.interests.includes(v)) state.interests.push(v);
      el.interestInput.value = '';
      renderInterests();
    }
    el.addInterestBtn.addEventListener('click', addInterest);
    el.interestInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addInterest(); } });

    el.heroStartBtn.addEventListener('click', startSearch);
    el.primaryCallBtn.addEventListener('click', startSearch);

    el.cancelSearchBtn.addEventListener('click', () => {
      wsSend({ type: 'leave' });
      handleDisconnect('Search cancelled');
    });

    el.endCallBtn.addEventListener('click', () => {
      wsSend({ type: 'leave' });
      handleDisconnect('You ended the call');
    });

    el.toggleMicBtn.addEventListener('click', () => {
      state.micEnabled = !state.micEnabled;
      if (state.localStream) state.localStream.getAudioTracks().forEach(t => { t.enabled = state.micEnabled; });
      el.micBtnIcon.setAttribute('data-lucide', state.micEnabled ? 'mic' : 'mic-off');
      refreshIcons();
    });

    el.toggleCamBtn.addEventListener('click', () => {
      state.camEnabled = !state.camEnabled;
      if (state.localStream) state.localStream.getVideoTracks().forEach(t => { t.enabled = state.camEnabled; });
      el.camBtnIcon.setAttribute('data-lucide', state.camEnabled ? 'video' : 'video-off');
      refreshIcons();
    });

    el.autoTranslateToggle.addEventListener('change', (e) => {
      state.autoTranslate = e.target.checked;
    });

    el.chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = el.chatInput.value.trim();
      if (!text || state.status !== 'connected') return;
      wsSend({ type: 'chat', text });
      appendChatMessage('me', text, 'You');
      el.chatInput.value = '';
    });

    el.chatInput.addEventListener('input', () => {
      if (state.status !== 'connected') return;
      wsSend({ type: 'typing', isTyping: true });
      clearTimeout(state.typingTimeout);
      state.typingTimeout = setTimeout(() => wsSend({ type: 'typing', isTyping: false }), 1200);
    });

    el.safetyBtn.addEventListener('click', () => { el.safetyModal.classList.remove('hidden'); el.safetyModal.classList.add('flex'); });
    [el.closeSafetyModal, el.acceptSafetyBtn].forEach(b => b.addEventListener('click', () => { el.safetyModal.classList.add('hidden'); el.safetyModal.classList.remove('flex'); }));

    el.reportBtn.addEventListener('click', () => { el.reportModal.classList.remove('hidden'); el.reportModal.classList.add('flex'); });
    el.cancelReportBtn.addEventListener('click', () => { el.reportModal.classList.add('hidden'); el.reportModal.classList.remove('flex'); });
    el.confirmReportBtn.addEventListener('click', () => {
      wsSend({ type: 'report', reason: el.reportReasonSelect.value });
      el.reportModal.classList.add('hidden');
      el.reportModal.classList.remove('flex');
      showToast('User reported & blocked. Finding next match...');
      startSearch();
    });
  }

  populateFilters();
  bindEvents();
  loadIceServers();
  connectWebSocket();
  updateMicMeter();
  refreshIcons();
})();
