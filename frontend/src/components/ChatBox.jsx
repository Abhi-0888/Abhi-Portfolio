import { useState, useRef, useEffect, useCallback } from 'react'
import useGameStore from '../stores/gameStore'

// Empty string = use Vite proxy (relative /api/...) which forwards to localhost:5000
// Set VITE_API_URL in frontend/.env to override (e.g. for production)
const API_BASE = import.meta.env.VITE_API_URL ?? ''

const QUICK_ACTIONS = [
  { label: '👤 Who is Abisekh?',  msg: 'Who is Abisekh and what does he do?' },
  { label: '🛡 Projects',         msg: 'What projects has Abisekh built?' },
  { label: '⚛ Quantum research', msg: "Tell me about Abisekh's quantum computing research." },
  { label: '🎨 Digital art',     msg: "Tell me about Abisekh's digital art collection." },
  { label: '📬 Contact',         msg: "How can I contact Abisekh or see his work?" },
]

export default function ChatBox({ setIsThinking }) {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: "Hey! I'm Abisekh's personal AI agent. I live in his 3D world and know everything about him. Ask me anything — his projects, research, art, or just say hi! 👋",
    },
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isListening, setIsListening]   = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isExpanded, setIsExpanded]     = useState(false)
  const [showQuickActions, setShowQuickActions] = useState(true)

  const messagesEndRef  = useRef(null)
  const recognitionRef  = useRef(null)
  const textareaRef     = useRef(null)

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Init speech recognition
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SR) {
      const rec = new SR()
      rec.continuous = false
      rec.interimResults = false
      rec.lang = 'en-US'
      rec.onresult = (e) => { setInputMessage(e.results[0][0].transcript); setIsListening(false) }
      rec.onerror  = () => setIsListening(false)
      rec.onend    = () => setIsListening(false)
      recognitionRef.current = rec
    }
    if (!localStorage.getItem('userId')) {
      localStorage.setItem('userId', `user_${crypto.randomUUID()}`)
    }
  }, [])

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate  = 0.92
    utterance.pitch = 1.0
    window.speechSynthesis.speak(utterance)
  }, [])

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isProcessing) return
    const userMessage = text.trim()
    setInputMessage('')
    setIsProcessing(true)
    setIsThinking(true)
    setShowQuickActions(false)
    setMessages(prev => [...prev, { role: 'user', text: userMessage }])

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          userId: localStorage.getItem('userId') || 'default',
        }),
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      const aiText = data.message || 'I had trouble processing that — please try again.'
      const chatId = data.chatId

      setMessages(prev => [...prev, { role: 'ai', text: aiText, chatId }])
      speak(aiText)

    } catch (err) {
      console.error('Chat error:', err)
      const errMsg = "Sorry, I can't reach my brain right now. Make sure the backend is running!"
      setMessages(prev => [...prev, { role: 'ai', text: errMsg }])
      speak(errMsg)
    } finally {
      setIsProcessing(false)
      setIsThinking(false)
    }
  }, [isProcessing, speak, setIsThinking])

  const handleSend = () => sendMessage(inputMessage)

  const handleVoiceInput = () => {
    if (!recognitionRef.current) { alert('Speech recognition not supported in your browser.'); return }
    if (isListening) { recognitionRef.current.stop(); setIsListening(false) }
    else { recognitionRef.current.start(); setIsListening(true) }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const submitFeedback = async (chatId, feedback) => {
    if (!chatId) return
    try {
      await fetch(`${API_BASE}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatId, feedback, userId: localStorage.getItem('userId') || 'default' }),
      })
      setMessages(prev => prev.map(m => m.chatId === chatId ? { ...m, feedback } : m))
    } catch (e) {
      console.error('Feedback error:', e)
    }
  }

  const FeedbackRow = ({ chatId, feedback }) => {
    if (!chatId || feedback) return null
    const opts = [
      { val: 'unhelpful',       label: '👎', title: 'Not helpful',      cls: 'text-red-400' },
      { val: 'somewhat_helpful',label: '🤔', title: 'Somewhat helpful', cls: 'text-yellow-400' },
      { val: 'helpful',         label: '👍', title: 'Helpful',          cls: 'text-green-400' },
      { val: 'very_helpful',    label: '⭐', title: 'Very helpful',     cls: 'text-blue-400' },
    ]
    return (
      <div className="flex gap-1 mt-1 justify-end">
        {opts.map(o => (
          <button
            key={o.val}
            title={o.title}
            onClick={() => submitFeedback(chatId, o.val)}
            className={`text-base px-1 rounded hover:scale-125 transition-transform ${o.cls}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div
      style={{ position: 'fixed', right: 0, bottom: 0, margin: 0, padding: 0, zIndex: 50 }}
      className="w-[420px] max-w-[98vw] transition-all duration-500"
    >
      {/* Expand toggle */}
      <button
        onClick={() => setIsExpanded(e => !e)}
        className="absolute -top-10 right-3 z-20 p-1.5 rounded-full bg-black/50 backdrop-blur-xl border border-neon-blue/30 text-neon-blue hover:bg-black/70 transition-all"
        title={isExpanded ? 'Collapse' : 'Expand'}
      >
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
          {isExpanded
            ? <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
            : <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />}
        </svg>
      </button>

      {/* Chat panel */}
      <div className="rounded-tl-2xl overflow-hidden backdrop-blur-xl border-t border-l border-neon-blue/20 shadow-[0_0_20px_rgba(0,240,255,0.2)] bg-black/60">

        {/* Header bar */}
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-neon-blue/10 bg-black/40">
          <div className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-yellow-400 animate-pulse' : 'bg-neon-cyan'}`} />
          <span className="text-neon-cyan text-xs font-mono font-semibold tracking-wider flex-1">
            ABISEKH'S AI AGENT
          </span>
          <span className="text-gray-600 text-xs font-mono">{isProcessing ? 'thinking…' : 'online'}</span>
        </div>

        {/* Messages */}
        <div
          className={`overflow-y-auto p-4 transition-all duration-500 ${isExpanded ? 'max-h-[420px]' : 'max-h-[220px]'}`}
          style={{ backgroundImage: 'radial-gradient(circle at 50% 100%, rgba(77,0,255,0.12) 0%, transparent 70%)' }}
        >
          {messages.map((msg, idx) => (
            <div key={idx} className={`mb-3 flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-fadeIn`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-neon-blue/15 text-neon-blue border border-neon-blue/40 backdrop-blur-md'
                    : 'bg-neon-purple/15 text-neon-purple border border-neon-purple/40 backdrop-blur-md'
                }`}
              >
                {msg.text}
                {msg.feedback && (
                  <div className="mt-1 text-xs opacity-50">✓ {msg.feedback.replace('_', ' ')}</div>
                )}
              </div>
              {msg.role === 'ai' && <FeedbackRow chatId={msg.chatId} feedback={msg.feedback} />}
            </div>
          ))}

          {/* Typing indicator */}
          {isProcessing && (
            <div className="flex items-start mb-3">
              <div className="bg-neon-purple/15 rounded-2xl px-4 py-3 border border-neon-purple/40">
                <div className="flex gap-1.5">
                  {[0, 0.2, 0.4].map((d, i) => (
                    <div key={i} className="w-1.5 h-1.5 bg-neon-purple rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick actions — only shown initially */}
        {showQuickActions && (
          <div className="px-4 pb-2 flex flex-wrap gap-1.5">
            {QUICK_ACTIONS.map((qa, i) => (
              <button
                key={i}
                onClick={() => sendMessage(qa.msg)}
                className="text-xs px-2.5 py-1 rounded-full border border-neon-blue/25 bg-black/30 text-neon-cyan/70 hover:border-neon-blue/60 hover:text-neon-cyan hover:bg-neon-blue/10 transition-all font-mono"
              >
                {qa.label}
              </button>
            ))}
          </div>
        )}

        {/* Input row */}
        <div className="flex gap-2 items-end p-3 bg-black/50 border-t border-neon-blue/10">
          <textarea
            ref={textareaRef}
            value={inputMessage}
            onChange={e => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            onFocus={() => useGameStore.getState().setChatState({ isActive: true })}
            onBlur={() => useGameStore.getState().setChatState({ isActive: false })}
            placeholder="Ask anything about Abisekh…"
            rows={1}
            className="flex-1 bg-black/50 backdrop-blur-xl rounded-xl px-3 py-2.5 text-neon-blue text-sm border border-neon-blue/25 focus:border-neon-blue/60 focus:outline-none focus:ring-1 focus:ring-neon-blue/30 placeholder:text-gray-600 resize-none font-mono"
          />

          {/* Voice */}
          <button
            onClick={handleVoiceInput}
            title="Voice input"
            className={`p-2.5 rounded-xl border transition-all shrink-0 ${
              isListening
                ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse'
                : 'bg-black/40 border-neon-cyan/20 text-neon-cyan/60 hover:border-neon-cyan/50 hover:text-neon-cyan'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </button>

          {/* Send */}
          <button
            onClick={handleSend}
            disabled={!inputMessage.trim() || isProcessing}
            className="px-4 py-2.5 bg-gradient-to-r from-neon-blue to-neon-cyan rounded-xl text-white text-sm font-semibold hover:shadow-lg hover:shadow-neon-blue/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0 font-mono"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
