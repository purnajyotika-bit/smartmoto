import { createFileRoute } from '@tanstack/react-router'
import { useState, useRef, useEffect } from 'react'

export const Route = createFileRoute('/ai-mechanic')({
  component: AIMechanicPage,
})

type Message = { role: 'user' | 'assistant'; content: string; timestamp: Date }

const suggestions = [
  "My car makes a grinding noise when braking",
  "Engine check light is on — what could it be?",
  "Car is overheating frequently",
  "Battery drains overnight — what should I check?",
  "Clutch is slipping on my manual car",
  "My bike vibrates at high speeds",
]

export default function AIMechanicPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Namaste! 🙏 I'm AutoMech AI, your 24/7 automotive expert powered by Claude AI.\n\nI can help you:\n• Diagnose vehicle problems from your description\n• Recommend the exact spare parts you need\n• Provide repair cost estimates\n• Create maintenance schedules\n\nDescribe your vehicle issue and I'll help you find the right solution!`,
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId] = useState(() => `session-${Date.now()}`)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return
    const userMsg: Message = { role: 'user', content: text, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    try {
      const res = await fetch('/api/ai/mechanic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, sessionId }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.message, timestamp: new Date() }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', timestamp: new Date() }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-violet-600 rounded-full flex items-center justify-center text-2xl">🤖</div>
          <div className="text-left">
            <h1 className="text-xl font-bold text-white">AutoMech AI</h1>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-green-400 text-sm">Online • Powered by Claude AI</span>
            </div>
          </div>
        </div>
        <p className="text-slate-400">Expert automotive diagnosis, parts recommendations, and repair estimates — 24/7</p>
        <div className="flex flex-wrap justify-center gap-2 mt-2">
          <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-full">🇮🇳 Hindi</span>
          <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-full">Telugu</span>
          <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-full">Tamil</span>
          <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-full">English</span>
        </div>
      </div>

      {/* Chat Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {/* Messages */}
        <div className="h-[500px] overflow-y-auto p-6 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-3`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-violet-600 rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-1">🤖</div>
              )}
              <div className={`max-w-[80%] px-4 py-3 text-sm leading-relaxed ${msg.role === 'user' ? 'chat-bubble-user text-white' : 'chat-bubble-ai text-slate-200'}`}>
                {msg.content.split('\n').map((line, j) => (
                  <span key={j}>{line}{j < msg.content.split('\n').length - 1 && <br />}</span>
                ))}
                <div className={`text-xs mt-1 ${msg.role === 'user' ? 'text-orange-200' : 'text-slate-500'}`}>
                  {msg.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-violet-600 rounded-full flex items-center justify-center text-sm flex-shrink-0">🤖</div>
              <div className="chat-bubble-ai px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="px-6 pb-3">
            <div className="text-xs text-slate-500 mb-2">Try asking:</div>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s)}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-orange-400 border border-slate-700 hover:border-orange-500/50 px-3 py-1.5 rounded-full transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-slate-800 p-4 flex gap-3">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Describe your vehicle problem..."
            className="flex-1 bg-slate-800 border border-slate-700 text-slate-100 px-4 py-3 rounded-xl focus:outline-none focus:border-orange-500 text-sm transition-colors"
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white px-5 py-3 rounded-xl font-semibold transition-colors"
          >
            {loading ? '⏳' : '➤'}
          </button>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        {[
          { icon: '🔍', title: 'Problem Diagnosis', desc: 'Describe symptoms and get expert diagnosis' },
          { icon: '🛒', title: 'Parts Recommendation', desc: 'Get specific part names with brand suggestions' },
          { icon: '💰', title: 'Repair Estimates', desc: 'Estimated costs for parts and labor' },
        ].map(f => (
          <div key={f.title} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-3xl mb-2">{f.icon}</div>
            <div className="font-semibold text-slate-200 text-sm mb-1">{f.title}</div>
            <div className="text-slate-500 text-xs">{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
