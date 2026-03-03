/**
 * AI Chatbot Widget
 * Embed on any website: <script src="YOUR_DOMAIN/widget.js" async></script>
 */
(function() {
  'use strict';

  const BASE_URL = (window.ChatbotConfig && window.ChatbotConfig.baseUrl) || 
                   document.currentScript?.src?.replace('/widget.js', '') || 
                   window.location.origin;

  let config = {
    assistant_name: 'AI Assistant',
    welcome_message: 'Hello! How can I help you today?',
    widget_color: '#6366f1',
    widget_position: 'bottom-right',
    auto_open: false,
    delay_seconds: 5,
    enable_chat_widget: true,
    avatar: '',
  };
  
  let isOpen = false;
  let chatHistory = [];
  let sessionId = localStorage.getItem('chatbot_session_' + BASE_URL) || generateId();
  localStorage.setItem('chatbot_session_' + BASE_URL, sessionId);

  function generateId() {
    return 'sess_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }

  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return `${r},${g},${b}`;
  }

  // Load config from API
  async function loadConfig() {
    try {
      const res = await fetch(BASE_URL + '/api/widget');
      if (res.ok) config = await res.json();
    } catch(e) {}
  }

  function getPositionStyles() {
    const pos = config.widget_position || 'bottom-right';
    return {
      bottom: pos.includes('bottom') ? '20px' : 'auto',
      top: pos.includes('top') ? '20px' : 'auto',
      right: pos.includes('right') ? '20px' : 'auto',
      left: pos.includes('left') ? '20px' : 'auto',
    };
  }

  function injectStyles() {
    const c = config.widget_color;
    const style = document.createElement('style');
    style.textContent = `
      #chatbot-widget-wrap * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; }
      #chatbot-widget-wrap { position: fixed; z-index: 2147483647; }
      #chatbot-toggle-btn {
        width: 60px; height: 60px; border-radius: 50%; background: ${c}; border: none; cursor: pointer;
        box-shadow: 0 4px 16px rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center;
        transition: transform 0.2s, box-shadow 0.2s; outline: none;
      }
      #chatbot-toggle-btn:hover { transform: scale(1.07); box-shadow: 0 6px 20px rgba(0,0,0,0.25); }
      #chatbot-toggle-btn:active { transform: scale(0.95); }
      #chatbot-toggle-btn img { width: 60px; height: 60px; border-radius: 50%; object-fit: cover; }
      #chatbot-panel {
        width: 380px; height: 560px; background: #fff; border-radius: 16px; overflow: hidden;
        box-shadow: 0 20px 60px rgba(0,0,0,0.15); display: flex; flex-direction: column;
        margin-bottom: 12px; transform-origin: bottom center;
        animation: chatbot-slide-up 0.25s ease;
      }
      @keyframes chatbot-slide-up { from { opacity:0; transform:translateY(20px) scale(0.97); } to { opacity:1; transform:translateY(0) scale(1); } }
      #chatbot-header {
        background: ${c}; padding: 16px 20px; display: flex; align-items: center; gap: 12px; flex-shrink: 0;
      }
      #chatbot-header-avatar { width:40px; height:40px; border-radius:50%; background:rgba(255,255,255,0.25); display:flex; align-items:center; justify-content:center; flex-shrink:0; overflow:hidden; }
      #chatbot-header-avatar img { width:40px; height:40px; object-fit:cover; border-radius:50%; }
      #chatbot-header-info { flex:1; }
      #chatbot-header-name { color:#fff; font-weight:700; font-size:15px; }
      #chatbot-header-status { color:rgba(255,255,255,0.8); font-size:12px; margin-top:1px; display:flex; align-items:center; gap:5px; }
      #chatbot-header-status::before { content:''; width:6px; height:6px; background:#4ade80; border-radius:50%; display:inline-block; }
      #chatbot-close-btn { background:rgba(255,255,255,0.2); border:none; color:#fff; width:32px; height:32px; border-radius:50%; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:background 0.2s; flex-shrink:0; }
      #chatbot-close-btn:hover { background:rgba(255,255,255,0.35); }
      #chatbot-messages { flex:1; overflow-y:auto; padding:16px; display:flex; flex-direction:column; gap:12px; background:#f9f9fb; }
      #chatbot-messages::-webkit-scrollbar { width:4px; }
      #chatbot-messages::-webkit-scrollbar-track { background:transparent; }
      #chatbot-messages::-webkit-scrollbar-thumb { background:#ddd; border-radius:2px; }
      .chatbot-msg { display:flex; gap:8px; align-items:flex-end; max-width:88%; }
      .chatbot-msg.user { flex-direction:row-reverse; align-self:flex-end; }
      .chatbot-msg.ai { align-self:flex-start; }
      .chatbot-msg-avatar { width:28px; height:28px; border-radius:50%; background:${c}; display:flex; align-items:center; justify-content:center; flex-shrink:0; overflow:hidden; }
      .chatbot-msg-avatar img { width:28px; height:28px; object-fit:cover; border-radius:50%; }
      .chatbot-msg-bubble { padding:10px 14px; border-radius:16px; font-size:14px; line-height:1.5; max-width:100%; word-break:break-word; }
      .chatbot-msg.ai .chatbot-msg-bubble { background:#fff; color:#111; border-radius:4px 16px 16px 16px; box-shadow:0 1px 4px rgba(0,0,0,0.08); }
      .chatbot-msg.user .chatbot-msg-bubble { background:${c}; color:#fff; border-radius:16px 4px 16px 16px; }
      .chatbot-msg-time { font-size:10px; color:#9ca3af; margin-top:3px; text-align:right; }
      .chatbot-typing { display:flex; gap:4px; align-items:center; padding:10px 14px; }
      .chatbot-typing span { width:7px; height:7px; background:${c}; border-radius:50%; animation:chatbot-bounce 1.2s ease-in-out infinite; }
      .chatbot-typing span:nth-child(2) { animation-delay:0.2s; }
      .chatbot-typing span:nth-child(3) { animation-delay:0.4s; }
      @keyframes chatbot-bounce { 0%,80%,100% { transform:scale(0.8); opacity:0.5; } 40% { transform:scale(1.2); opacity:1; } }
      #chatbot-footer { padding:12px 16px; background:#fff; border-top:1px solid #f0f0f0; display:flex; gap:8px; align-items:flex-end; flex-shrink:0; }
      #chatbot-input { flex:1; border:1.5px solid #e5e7eb; border-radius:10px; padding:10px 14px; font-size:14px; resize:none; outline:none; min-height:42px; max-height:120px; overflow-y:auto; color:#111; background:#fff; line-height:1.4; }
      #chatbot-input:focus { border-color:${c}; box-shadow:0 0 0 3px rgba(${hexToRgb(c)},0.1); }
      #chatbot-send-btn { width:42px; height:42px; border-radius:10px; background:${c}; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all 0.2s; flex-shrink:0; }
      #chatbot-send-btn:hover:not(:disabled) { filter:brightness(0.9); transform:scale(1.05); }
      #chatbot-send-btn:disabled { opacity:0.5; cursor:not-allowed; }
      #chatbot-powered { text-align:center; font-size:10px; color:#d1d5db; padding:4px 0 8px; flex-shrink:0; background:#fff; }
    `;
    document.head.appendChild(style);
  }

  function createWidget() {
    const pos = getPositionStyles();
    const wrap = document.createElement('div');
    wrap.id = 'chatbot-widget-wrap';
    wrap.style.cssText = `position:fixed; z-index:2147483647; 
      bottom:${pos.bottom}; top:${pos.top}; right:${pos.right}; left:${pos.left};
      display:flex; flex-direction:column; align-items:${pos.right!=='auto'?'flex-end':'flex-start'};`;

    // Panel (hidden initially)
    const panel = document.createElement('div');
    panel.id = 'chatbot-panel';
    panel.style.display = 'none';

    // Header
    const avatarContent = config.avatar 
      ? `<img src="${config.avatar}" alt="${config.assistant_name}">`
      : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;

    panel.innerHTML = `
      <div id="chatbot-header">
        <div id="chatbot-header-avatar">${avatarContent}</div>
        <div id="chatbot-header-info">
          <div id="chatbot-header-name">${config.assistant_name}</div>
          <div id="chatbot-header-status">Online</div>
        </div>
        <button id="chatbot-close-btn" aria-label="Close chat">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>
      <div id="chatbot-messages"></div>
      <div id="chatbot-footer">
        <textarea id="chatbot-input" rows="1" placeholder="Type a message..." aria-label="Chat message"></textarea>
        <button id="chatbot-send-btn" aria-label="Send message">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
            <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2z"/>
          </svg>
        </button>
      </div>
      <div id="chatbot-powered">Powered by AI</div>
    `;

    // Toggle button
    const toggle = document.createElement('button');
    toggle.id = 'chatbot-toggle-btn';
    toggle.setAttribute('aria-label', 'Open chat');
    if (config.avatar) {
      toggle.innerHTML = `<img src="${config.avatar}" alt="${config.assistant_name}">`;
    } else {
      toggle.innerHTML = `<svg width="22" height="22" viewBox="0 0 28 32" fill="white">
        <path d="M28,32 C28,32 23.2863266,30.1450667 19.4727818,28.6592 L3.43749107,28.6592 C1.53921989,28.6592 0,27.0272 0,25.0144 L0,3.6448 C0,1.632 1.53921989,0 3.43749107,0 L24.5615088,0 C26.45978,0 27.9989999,1.632 27.9989999,3.6448 L27.9989999,22.0490667 L28,22.0490667 L28,32 Z M23.8614088,20.0181333 C23.5309223,19.6105242 22.9540812,19.5633836 22.5692242,19.9125333 C22.5392199,19.9392 19.5537934,22.5941333 13.9989999,22.5941333 C8.51321617,22.5941333 5.48178311,19.9584 5.4277754,19.9104 C5.04295119,19.5629428 4.46760991,19.6105095 4.13759108,20.0170667 C3.97913051,20.2124916 3.9004494,20.4673395 3.91904357,20.7249415 C3.93763774,20.9825435 4.05196575,21.2215447 4.23660523,21.3888 C4.37862552,21.5168 7.77411059,24.5386667 13.9989999,24.5386667 C20.2248893,24.5386667 23.6203743,21.5168 23.7623946,21.3888 C23.9467342,21.2215726 24.0608642,20.9827905 24.0794539,20.7254507 C24.0980436,20.4681109 24.0195551,20.2135019 23.8614088,20.0181333 Z"/>
      </svg>`;
    }

    wrap.appendChild(panel);
    wrap.appendChild(toggle);
    document.body.appendChild(wrap);

    // Show welcome message
    showWelcome();

    // Bind events
    toggle.addEventListener('click', toggleChat);
    document.getElementById('chatbot-close-btn').addEventListener('click', closeChat);
    document.getElementById('chatbot-send-btn').addEventListener('click', sendMessage);
    
    const input = document.getElementById('chatbot-input');
    input.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
    input.addEventListener('input', function() {
      this.style.height = 'auto';
      this.style.height = Math.min(this.scrollHeight, 120) + 'px';
    });

    // Auto-open
    if (config.auto_open) {
      setTimeout(() => openChat(), (config.delay_seconds || 0) * 1000);
    }
  }

  function showWelcome() {
    const msgs = document.getElementById('chatbot-messages');
    if (!msgs) return;
    const time = new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
    const avatarContent = config.avatar 
      ? `<img src="${config.avatar}" alt="">`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
    const div = document.createElement('div');
    div.className = 'chatbot-msg ai';
    div.innerHTML = `
      <div class="chatbot-msg-avatar">${avatarContent}</div>
      <div>
        <div class="chatbot-msg-bubble">${config.welcome_message}</div>
        <div class="chatbot-msg-time">${time}</div>
      </div>`;
    msgs.appendChild(div);
  }

  function addMessage(role, text) {
    const msgs = document.getElementById('chatbot-messages');
    if (!msgs) return;
    const time = new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
    const avatarContent = config.avatar 
      ? `<img src="${config.avatar}" alt="">`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
    const div = document.createElement('div');
    div.className = `chatbot-msg ${role}`;
    if (role === 'ai') {
      div.innerHTML = `
        <div class="chatbot-msg-avatar">${avatarContent}</div>
        <div>
          <div class="chatbot-msg-bubble">${escapeHtml(text)}</div>
          <div class="chatbot-msg-time">${time}</div>
        </div>`;
    } else {
      div.innerHTML = `
        <div>
          <div class="chatbot-msg-bubble">${escapeHtml(text)}</div>
          <div class="chatbot-msg-time">${time}</div>
        </div>`;
    }
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function addTyping() {
    const msgs = document.getElementById('chatbot-messages');
    const div = document.createElement('div');
    div.className = 'chatbot-msg ai';
    div.id = 'chatbot-typing';
    const avatarContent = config.avatar 
      ? `<img src="${config.avatar}" alt="">`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
    div.innerHTML = `
      <div class="chatbot-msg-avatar">${avatarContent}</div>
      <div class="chatbot-msg-bubble chatbot-typing"><span></span><span></span><span></span></div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function removeTyping() {
    const t = document.getElementById('chatbot-typing');
    if (t) t.remove();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
  }

  async function sendMessage() {
    const input = document.getElementById('chatbot-input');
    const sendBtn = document.getElementById('chatbot-send-btn');
    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    input.style.height = 'auto';
    sendBtn.disabled = true;

    addMessage('user', text);
    chatHistory.push({ role: 'user', content: text });
    addTyping();

    try {
      const res = await fetch(BASE_URL + '/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, sessionId, history: chatHistory.slice(-20) })
      });
      const data = await res.json();
      removeTyping();
      if (data.reply) {
        addMessage('ai', data.reply);
        chatHistory.push({ role: 'assistant', content: data.reply });
      } else {
        addMessage('ai', data.error || 'Sorry, something went wrong. Please try again.');
      }
    } catch(e) {
      removeTyping();
      addMessage('ai', 'Sorry, I could not connect. Please try again later.');
    }

    sendBtn.disabled = false;
    input.focus();
  }

  function openChat() {
    const panel = document.getElementById('chatbot-panel');
    if (panel) { panel.style.display = 'flex'; }
    isOpen = true;
    const input = document.getElementById('chatbot-input');
    if (input) setTimeout(() => input.focus(), 100);
  }

  function closeChat() {
    const panel = document.getElementById('chatbot-panel');
    if (panel) { panel.style.display = 'none'; }
    isOpen = false;
  }

  function toggleChat() {
    isOpen ? closeChat() : openChat();
  }

  async function init() {
    await loadConfig();
    if (!config.enable_chat_widget) return;
    injectStyles();
    createWidget();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
