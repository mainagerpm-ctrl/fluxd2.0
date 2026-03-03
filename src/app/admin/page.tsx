'use client'

import { useState, useEffect, useRef } from 'react'

interface Settings {
  assistant_name: string
  welcome_message: string
  instructions: string
  api_key: string
  widget_color: string
  widget_position: string
  auto_open: boolean
  delay_seconds: number
  enable_chat_widget: boolean
  avatar_url: string
  avatar_base64: string
  model: string
}

const DEFAULT: Settings = {
  assistant_name: 'AI Assistant',
  welcome_message: 'Hello! How can I help you today?',
  instructions: 'You are a helpful, friendly AI assistant. Answer questions clearly and concisely.',
  api_key: '',
  widget_color: '#6366f1',
  widget_position: 'bottom-right',
  auto_open: false,
  delay_seconds: 5,
  enable_chat_widget: true,
  avatar_url: '',
  avatar_base64: '',
  model: 'gpt-4o-mini',
}

export default function AdminPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULT)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [uploadStatus, setUploadStatus] = useState('')
  const [activeTab, setActiveTab] = useState('assistant')
  const fileRef = useRef<HTMLInputElement>(null)
  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(data => { setSettings({ ...DEFAULT, ...data }); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const save = async () => {
    setSaving(true); setError(''); setSaved(false)
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    })
    const data = await res.json()
    if (data.success) { setSaved(true); setTimeout(() => setSaved(false), 3000) }
    else setError(data.error || 'Save failed')
    setSaving(false)
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadStatus('Uploading...')
    const fd = new FormData()
    fd.append('avatar', file)
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.success) {
      setSettings(s => ({ ...s, avatar_base64: data.avatar_base64, avatar_url: '' }))
      setUploadStatus('✓ Uploaded!')
      setTimeout(() => setUploadStatus(''), 3000)
    } else {
      setUploadStatus(`Error: ${data.error}`)
    }
  }

  const embedCode = `<!-- AI Chatbot Widget -->
<script>
  window.ChatbotConfig = { baseUrl: '${origin}' };
</script>
<script src="${origin}/widget.js" async></script>`

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#f8f9fb' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ width:40,height:40,border:'3px solid #6366f1',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 0.8s linear infinite',margin:'0 auto 12px' }}></div>
        <p style={{ color:'#6b7280' }}>Loading settings...</p>
      </div>
    </div>
  )

  const inp = (s: React.CSSProperties = {}): React.CSSProperties => ({
    width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: 8,
    fontSize: 14, outline: 'none', background: '#fff', color: '#111', boxSizing: 'border-box', ...s
  })
  const lbl: React.CSSProperties = { display:'block', fontSize:13, fontWeight:600, color:'#374151', marginBottom:5 }
  const field: React.CSSProperties = { marginBottom: 20 }

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: '10px 20px', border: 'none', background: active ? '#6366f1' : 'transparent',
    color: active ? '#fff' : '#6b7280', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14,
    transition: 'all 0.2s'
  })

  return (
    <div style={{ fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif', background: '#f8f9fb', minHeight: '100vh' }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        input:focus, textarea:focus, select:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
        .copy-btn:hover { background: #4f46e5 !important; }
        .save-btn:hover:not(:disabled) { background: #4f46e5 !important; transform: translateY(-1px); }
      `}</style>

      {/* Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', padding: '0 40px' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', maxWidth:900, margin:'0 auto', height:64 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:36,height:36,background:'linear-gradient(135deg,#6366f1,#8b5cf6)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <span style={{ fontWeight:700, fontSize:18, color:'#111' }}>ChatWidget Admin</span>
          </div>
          <button onClick={save} disabled={saving} className="save-btn" style={{
            background:'#6366f1',color:'#fff',border:'none',borderRadius:8,padding:'9px 24px',
            fontWeight:600,fontSize:14,cursor:saving?'not-allowed':'pointer',opacity:saving?0.7:1,
            transition:'all 0.2s', display:'flex',alignItems:'center',gap:6
          }}>
            {saving ? '⏳ Saving...' : saved ? '✓ Saved!' : '💾 Save Settings'}
          </button>
        </div>
      </div>

      <div style={{ maxWidth:900, margin:'0 auto', padding:'32px 40px' }}>
        {error && <div style={{ background:'#fef2f2',border:'1px solid #fecaca',borderRadius:8,padding:'12px 16px',marginBottom:20,color:'#dc2626',fontSize:14 }}>⚠️ {error}</div>}

        {/* Tabs */}
        <div style={{ display:'flex', gap:6, background:'#fff', padding:6, borderRadius:10, border:'1px solid #e5e7eb', marginBottom:24, width:'fit-content' }}>
          {['assistant','widget','embed'].map(t => (
            <button key={t} onClick={() => setActiveTab(t)} style={tabStyle(activeTab===t)}>
              {t==='assistant'?'🤖 Assistant':t==='widget'?'🎨 Widget':'📋 Embed Code'}
            </button>
          ))}
        </div>

        <div style={{ background:'#fff', borderRadius:12, border:'1px solid #e5e7eb', padding:32 }}>
          
          {/* ASSISTANT TAB */}
          {activeTab === 'assistant' && (
            <div>
              <h2 style={{ margin:'0 0 6px', fontSize:18, fontWeight:700, color:'#111' }}>Assistant Configuration</h2>
              <p style={{ margin:'0 0 28px', color:'#6b7280', fontSize:14 }}>Configure your AI assistant's personality and behavior.</p>

              <div style={field}>
                <label style={lbl}>Assistant Name</label>
                <input style={inp()} value={settings.assistant_name} onChange={e=>setSettings(s=>({...s,assistant_name:e.target.value}))} placeholder="My AI Assistant" />
              </div>

              <div style={field}>
                <label style={lbl}>OpenAI API Key</label>
                <input type="password" style={inp()} value={settings.api_key} onChange={e=>setSettings(s=>({...s,api_key:e.target.value}))} placeholder="sk-..." />
                <p style={{ fontSize:12, color:'#9ca3af', marginTop:5 }}>Your API key is stored securely in MongoDB and never exposed to the client.</p>
              </div>

              <div style={field}>
                <label style={lbl}>Model</label>
                <select style={inp()} value={settings.model} onChange={e=>setSettings(s=>({...s,model:e.target.value}))}>
                  <option value="gpt-4o-mini">GPT-4o Mini (Fast & Affordable)</option>
                  <option value="gpt-4o">GPT-4o (Most Capable)</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Legacy)</option>
                </select>
              </div>

              <div style={field}>
                <label style={lbl}>System Instructions</label>
                <textarea rows={6} style={inp({ resize:'vertical' })} value={settings.instructions} onChange={e=>setSettings(s=>({...s,instructions:e.target.value}))} placeholder="You are a helpful AI assistant..." />
                <p style={{ fontSize:12, color:'#9ca3af', marginTop:5 }}>This is the system prompt that defines how your assistant behaves.</p>
              </div>

              <div style={field}>
                <label style={lbl}>Welcome Message</label>
                <textarea rows={3} style={inp({ resize:'vertical' })} value={settings.welcome_message} onChange={e=>setSettings(s=>({...s,welcome_message:e.target.value}))} />
              </div>

              {/* Avatar Upload */}
              <div style={field}>
                <label style={lbl}>Assistant Avatar</label>
                <div style={{ display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
                  {(settings.avatar_base64 || settings.avatar_url) && (
                    <img src={settings.avatar_base64 || settings.avatar_url} alt="avatar" style={{ width:60,height:60,borderRadius:'50%',objectFit:'cover',border:'2px solid #e5e7eb' }} />
                  )}
                  {!settings.avatar_base64 && !settings.avatar_url && (
                    <div style={{ width:60,height:60,borderRadius:'50%',background:'linear-gradient(135deg,#6366f1,#8b5cf6)',display:'flex',alignItems:'center',justifyContent:'center' }}>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                      </svg>
                    </div>
                  )}
                  <div>
                    <button onClick={()=>fileRef.current?.click()} style={{ background:'#f3f4f6',border:'1.5px solid #e5e7eb',borderRadius:8,padding:'8px 16px',cursor:'pointer',fontSize:14,fontWeight:600,color:'#374151' }}>
                      📁 Upload Image
                    </button>
                    <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleAvatarUpload} />
                    {uploadStatus && <p style={{ fontSize:13,color:uploadStatus.startsWith('Error')?'#dc2626':'#16a34a',marginTop:5 }}>{uploadStatus}</p>}
                    <p style={{ fontSize:12,color:'#9ca3af',marginTop:4 }}>PNG, JPG, GIF up to 2MB. Stored in MongoDB.</p>
                  </div>
                </div>
                {!settings.avatar_base64 && (
                  <div style={{ marginTop:12 }}>
                    <label style={{ ...lbl, fontWeight:500, color:'#6b7280' }}>Or use image URL instead:</label>
                    <input style={inp()} value={settings.avatar_url} onChange={e=>setSettings(s=>({...s,avatar_url:e.target.value}))} placeholder="https://example.com/avatar.png" />
                  </div>
                )}
                {settings.avatar_base64 && (
                  <button onClick={()=>setSettings(s=>({...s,avatar_base64:'',avatar_url:''}))} style={{ marginTop:8,background:'none',border:'none',color:'#ef4444',cursor:'pointer',fontSize:13,padding:0 }}>
                    ✕ Remove avatar
                  </button>
                )}
              </div>
            </div>
          )}

          {/* WIDGET TAB */}
          {activeTab === 'widget' && (
            <div>
              <h2 style={{ margin:'0 0 6px', fontSize:18, fontWeight:700, color:'#111' }}>Widget Appearance</h2>
              <p style={{ margin:'0 0 28px', color:'#6b7280', fontSize:14 }}>Control how the chat widget looks and behaves on your website.</p>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
                <div style={field}>
                  <label style={lbl}>Widget Color</label>
                  <div style={{ display:'flex',alignItems:'center',gap:10 }}>
                    <input type="color" value={settings.widget_color} onChange={e=>setSettings(s=>({...s,widget_color:e.target.value}))} style={{ width:48,height:40,border:'none',cursor:'pointer',borderRadius:8,padding:2 }} />
                    <input style={inp({ flex:1,width:'auto' })} value={settings.widget_color} onChange={e=>setSettings(s=>({...s,widget_color:e.target.value}))} />
                  </div>
                </div>

                <div style={field}>
                  <label style={lbl}>Widget Position</label>
                  <select style={inp()} value={settings.widget_position} onChange={e=>setSettings(s=>({...s,widget_position:e.target.value}))}>
                    <option value="bottom-right">Bottom Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="top-left">Top Left</option>
                  </select>
                </div>
              </div>

              <div style={field}>
                <label style={{ ...lbl, display:'flex',alignItems:'center',gap:10,cursor:'pointer' }}>
                  <input type="checkbox" checked={settings.enable_chat_widget} onChange={e=>setSettings(s=>({...s,enable_chat_widget:e.target.checked}))} style={{ width:18,height:18,accentColor:'#6366f1' }} />
                  Enable Chat Widget
                </label>
              </div>

              <div style={field}>
                <label style={{ ...lbl, display:'flex',alignItems:'center',gap:10,cursor:'pointer' }}>
                  <input type="checkbox" checked={settings.auto_open} onChange={e=>setSettings(s=>({...s,auto_open:e.target.checked}))} style={{ width:18,height:18,accentColor:'#6366f1' }} />
                  Auto-open chat on page load
                </label>
              </div>

              {settings.auto_open && (
                <div style={field}>
                  <label style={lbl}>Auto-open Delay (seconds)</label>
                  <input type="number" style={inp({ width:160 })} min={0} max={60} value={settings.delay_seconds} onChange={e=>setSettings(s=>({...s,delay_seconds:+e.target.value}))} />
                </div>
              )}

              {/* Live Preview */}
              <div style={{ marginTop:32, padding:24, background:'#f8f9fb', borderRadius:10, border:'1px solid #e5e7eb' }}>
                <p style={{ fontSize:13, fontWeight:600, color:'#374151', marginBottom:16 }}>Preview</p>
                <div style={{ position:'relative', height:80, display:'flex', alignItems:'center',
                  justifyContent: settings.widget_position.includes('right') ? 'flex-end' : 'flex-start'
                }}>
                  <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:6 }}>
                    <div style={{
                      width:60, height:60, borderRadius:'50%', background:settings.widget_color,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      boxShadow:'0 4px 12px rgba(0,0,0,0.15)', cursor:'pointer'
                    }}>
                      {(settings.avatar_base64 || settings.avatar_url) ? (
                        <img src={settings.avatar_base64||settings.avatar_url} alt="" style={{ width:60,height:60,borderRadius:'50%',objectFit:'cover' }} />
                      ) : (
                        <svg width="22" height="22" viewBox="0 0 28 32" fill="#fff">
                          <path d="M28,32 C28,32 23.2863266,30.1450667 19.4727818,28.6592 L3.43749107,28.6592 C1.53921989,28.6592 0,27.0272 0,25.0144 L0,3.6448 C0,1.632 1.53921989,0 3.43749107,0 L24.5615088,0 C26.45978,0 27.9989999,1.632 27.9989999,3.6448 L27.9989999,22.0490667 L28,22.0490667 L28,32 Z"/>
                        </svg>
                      )}
                    </div>
                    <span style={{ fontSize:11,color:'#6b7280' }}>Chat button</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* EMBED TAB */}
          {activeTab === 'embed' && (
            <div>
              <h2 style={{ margin:'0 0 6px', fontSize:18, fontWeight:700, color:'#111' }}>Embed on Any Website</h2>
              <p style={{ margin:'0 0 28px', color:'#6b7280', fontSize:14 }}>Add the chat widget to any website by pasting this code snippet.</p>

              <div style={{ background:'#1e1e2e', borderRadius:10, overflow:'hidden' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 16px', background:'#2a2a3e', borderBottom:'1px solid #3a3a4e' }}>
                  <span style={{ fontSize:13, color:'#8a8aaa', fontFamily:'monospace' }}>HTML snippet</span>
                  <button className="copy-btn" onClick={()=>navigator.clipboard.writeText(embedCode)} style={{ background:'#6366f1',color:'#fff',border:'none',borderRadius:6,padding:'5px 14px',fontSize:13,cursor:'pointer',fontWeight:600,transition:'background 0.2s' }}>
                    Copy
                  </button>
                </div>
                <pre style={{ padding:'20px 24px', margin:0, overflowX:'auto', fontSize:13, color:'#a6e3a1', fontFamily:'monospace', lineHeight:1.7 }}>
                  {embedCode}
                </pre>
              </div>

              <div style={{ marginTop:24, padding:20, background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:10 }}>
                <p style={{ margin:'0 0 8px', fontWeight:600, color:'#166534', fontSize:14 }}>✅ How to use</p>
                <ol style={{ margin:0, paddingLeft:20, color:'#15803d', fontSize:14, lineHeight:1.8 }}>
                  <li>Deploy this app to Vercel (or any host)</li>
                  <li>Set your <code style={{ background:'#dcfce7',padding:'1px 5px',borderRadius:4 }}>MONGODB_URI</code> environment variable in Vercel</li>
                  <li>Copy the embed code above</li>
                  <li>Paste it before <code style={{ background:'#dcfce7',padding:'1px 5px',borderRadius:4 }}>&lt;/body&gt;</code> on any webpage</li>
                </ol>
              </div>

              <div style={{ marginTop:16, padding:20, background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:10 }}>
                <p style={{ margin:'0 0 8px', fontWeight:600, color:'#1d4ed8', fontSize:14 }}>ℹ️ Environment Variables Needed</p>
                <div style={{ fontFamily:'monospace', fontSize:13, color:'#1e40af', lineHeight:2 }}>
                  <div><strong>MONGODB_URI</strong>=mongodb+srv://...</div>
                  <div style={{ color:'#6b7280', fontFamily:'sans-serif', fontSize:12 }}>Your MongoDB connection string (MongoDB Atlas recommended)</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
