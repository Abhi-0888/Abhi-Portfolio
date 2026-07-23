import { useState, useRef, useEffect } from 'react'
import useGameStore from '../stores/gameStore'

export default function ChatBox({ setIsThinking }) {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Hello! I am your AI agent. How can I assist you today?' }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const messagesEndRef = useRef(null)
  const recognitionRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Initialize Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = 'en-US'

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setInputMessage(transcript)
        setIsListening(false)
      }

      recognitionRef.current.onerror = () => {
        setIsListening(false)
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
      }
    }

    // Generate a persistent user ID if not exists
    if (!localStorage.getItem('userId')) {
      localStorage.setItem('userId', `user_${Math.random().toString(36).substring(2, 15)}`)
    }
  }, [])

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.9
    utterance.pitch = 1
    window.speechSynthesis.speak(utterance)
  }

  const handleSend = async () => {
    if (!inputMessage.trim()) return

    const userMessage = inputMessage.trim()
    setInputMessage('')
    setIsProcessing(true)
    setIsThinking(true)

    // Add user message to chat
    setMessages(prev => [...prev, { role: 'user', text: userMessage }])

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          message: userMessage,
          userId: localStorage.getItem('userId') || 'default'
        }),
      })

      const data = await response.json()
      const aiResponse = data.message || 'I apologize, but I could not process your request.'
      const chatId = data.chatId

      // Add AI response to chat with chatId for feedback
      setMessages(prev => [...prev, { 
        role: 'ai', 
        text: aiResponse,
        chatId: chatId 
      }])

      // Speak the response
      speak(aiResponse)
    } catch (error) {
      console.error('Error:', error)
      const errorMessage = 'Sorry, I encountered an error. Please try again.'
      setMessages(prev => [...prev, { role: 'ai', text: errorMessage }])
      speak(errorMessage)
    } finally {
      setIsProcessing(false)
      setIsThinking(false)
    }
  }

  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition not supported in your browser.')
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const submitFeedback = async (chatId, feedback) => {
    try {
      await fetch('http://localhost:5000/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ chatId, feedback }),
      })
      
      // Update the message in state to show feedback was given
      setMessages(prev => 
        prev.map(msg => 
          msg.chatId === chatId 
            ? { ...msg, feedback } 
            : msg
        )
      )
    } catch (error) {
      console.error('Error submitting feedback:', error)
    }
  }

  const FeedbackButtons = ({ chatId, feedback }) => {
    if (!chatId || feedback) return null
    
    return (
      <div className="flex mt-2 space-x-2 justify-end">
        <button 
          onClick={() => submitFeedback(chatId, 'unhelpful')}
          className="text-xs px-2 py-1 rounded-md bg-red-500/20 text-red-400 hover:bg-red-500/30"
        >
          Not Helpful
        </button>
        <button 
          onClick={() => submitFeedback(chatId, 'somewhat_helpful')}
          className="text-xs px-2 py-1 rounded-md bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
        >
          Somewhat Helpful
        </button>
        <button 
          onClick={() => submitFeedback(chatId, 'helpful')}
          className="text-xs px-2 py-1 rounded-md bg-green-500/20 text-green-400 hover:bg-green-500/30"
        >
          Helpful
        </button>
        <button 
          onClick={() => submitFeedback(chatId, 'very_helpful')}
          className="text-xs px-2 py-1 rounded-md bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
        >
          Very Helpful
        </button>
      </div>
    )
  }

  const toggleChatExpansion = () => {
    setIsExpanded(!isExpanded)
  }

  return (
    <div style={{position: 'fixed', right: 0, bottom: 0, margin: 0, padding: 0, top: 'auto', left: 'auto', zIndex: 50}} className={`w-[450px] transition-all duration-500 ${isExpanded ? 'h-[550px]' : 'h-auto'}`}>
      {/* Toggle button */}
      <button 
        onClick={toggleChatExpansion}
        className="absolute -top-12 right-4 z-20 p-2 rounded-full bg-black/40 backdrop-blur-xl border border-neon-blue/30 text-neon-blue hover:bg-black/60 transition-all"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          {isExpanded ? (
            <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
          ) : (
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          )}
        </svg>
      </button>
      
      {/* Chat container with glassmorphism */}
      <div className="relative z-10 rounded-2xl overflow-hidden backdrop-blur-xl border border-neon-blue/20 shadow-[0_0_15px_rgba(0,240,255,0.3)]">
        {/* Chat Messages */}
        <div 
          className={`bg-black/60 overflow-y-auto p-6 transition-all duration-500 ${
            isExpanded ? 'max-h-[400px]' : 'max-h-[250px]'
          }`}
          style={{
            backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(77, 0, 255, 0.15) 0%, rgba(0, 0, 0, 0.5) 100%)'
          }}
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`mb-4 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} flex-col animate-fadeIn`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/50 self-end backdrop-blur-md'
                    : 'bg-neon-purple/20 text-neon-purple border border-neon-purple/50 self-start backdrop-blur-md'
                }`}
                style={{
                  boxShadow: msg.role === 'user' 
                    ? '0 0 10px rgba(0, 240, 255, 0.2)' 
                    : '0 0 10px rgba(157, 78, 221, 0.2)'
                }}
              >
                <p className="text-sm leading-relaxed">{msg.text}</p>
                {msg.feedback && (
                  <div className="mt-1 text-xs opacity-70">
                    Feedback: {msg.feedback.replace('_', ' ')}
                  </div>
                )}
              </div>
              {msg.role === 'ai' && <FeedbackButtons chatId={msg.chatId} feedback={msg.feedback} />}
            </div>
          ))}
          {isProcessing && (
            <div className="flex justify-start mb-4">
              <div className="bg-neon-purple/20 rounded-2xl px-4 py-3 border border-neon-purple/50 backdrop-blur-md">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-neon-purple rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                  <div className="w-2 h-2 bg-neon-purple rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-neon-purple rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="flex gap-3 items-center p-4 bg-black/70 backdrop-blur-xl border-t border-neon-blue/20">
          <textarea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            onFocus={() => useGameStore.getState().setChatState({ isActive: true })}
            onBlur={() => useGameStore.getState().setChatState({ isActive: false })}
            placeholder="Type your message..."
            className="flex-1 bg-black/60 backdrop-blur-xl rounded-xl px-4 py-3 text-neon-blue border border-neon-blue/30 focus:border-neon-blue focus:outline-none focus:ring-2 focus:ring-neon-blue/50 placeholder:text-gray-500 resize-none"
            rows="1"
          />
          <button
            onClick={handleVoiceInput}
            className={`p-3 rounded-xl border transition-all duration-300 ${
              isListening
                ? 'bg-red-500/20 border-red-500 text-red-500 animate-pulse'
                : 'bg-black/40 backdrop-blur-xl border-neon-cyan/30 text-neon-cyan hover:border-neon-cyan'
            }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </button>
          <button
            onClick={handleSend}
            disabled={!inputMessage.trim() || isProcessing}
            className="px-6 py-3 bg-gradient-to-r from-neon-blue to-neon-cyan rounded-xl text-white font-semibold hover:shadow-lg hover:shadow-neon-blue/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}


