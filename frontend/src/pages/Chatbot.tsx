import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Sparkles, TrendingUp, Tag, Activity } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { chatbotApi } from '@/lib/api'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  confidence?: number
  tags?: string[]
  related_disease?: string
  timestamp: Date
}

interface ConversationStats {
  totalQuestions: number
  averageConfidence: number
  mostMentionedDisease: string
  tagCounts: Record<string, number>
  diseaseMentions: Record<string, number>
  confidenceHistory: { turn: number; confidence: number }[]
}

export function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [stats, setStats] = useState<ConversationStats>({
    totalQuestions: 0,
    averageConfidence: 0,
    mostMentionedDisease: '-',
    tagCounts: {},
    diseaseMentions: {},
    confidenceHistory: [],
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const updateStats = (newMessage: Message, allMessages: Message[]) => {
    const assistantMessages = allMessages.filter(m => m.role === 'assistant' && m.confidence !== undefined)
    const totalQuestions = assistantMessages.length
    const avgConfidence = assistantMessages.length > 0
      ? assistantMessages.reduce((sum, m) => sum + (m.confidence || 0), 0) / assistantMessages.length
      : 0

    const tagCounts: Record<string, number> = { ...stats.tagCounts }
    newMessage.tags?.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1
    })

    const diseaseMentions: Record<string, number> = { ...stats.diseaseMentions }
    if (newMessage.related_disease) {
      diseaseMentions[newMessage.related_disease] = (diseaseMentions[newMessage.related_disease] || 0) + 1
    }

    const mostMentionedDisease = Object.entries(diseaseMentions)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || '-'

    const confidenceHistory = [...stats.confidenceHistory]
    if (newMessage.confidence !== undefined) {
      confidenceHistory.push({ turn: totalQuestions, confidence: newMessage.confidence })
    }

    setStats({
      totalQuestions,
      averageConfidence: avgConfidence,
      mostMentionedDisease,
      tagCounts,
      diseaseMentions,
      confidenceHistory,
    })
  }

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await chatbotApi.ask(input)
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.data.answer,
        confidence: response.data.confidence,
        tags: response.data.tags,
        related_disease: response.data.related_disease,
        timestamp: new Date(),
      }

      const newMessages = [...messages, userMessage, assistantMessage]
      setMessages(newMessages)
      updateStats(assistantMessage, newMessages)
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const tagCloudData = Object.entries(stats.tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)

  const diseaseBarData = Object.entries(stats.diseaseMentions)
    .map(([disease, count]) => ({ disease, count }))
    .sort((a, b) => b.count - a.count)

  const getTagSize = (count: number, maxCount: number) => {
    const minSize = 12
    const maxSize = 28
    return minSize + (count / maxCount) * (maxSize - minSize)
  }

  const maxTagCount = Math.max(...tagCloudData.map(t => t[1]), 1)

  return (
    <div className="flex h-full">
      {/* Chat Panel */}
      <div className="w-[35%] flex flex-col border-r border-slate-800 bg-slate-950">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/10 rounded-lg">
              <Bot className="h-6 w-6 text-cyan-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Medical Assistant</h1>
              <p className="text-sm text-slate-400">Ask about diseases and symptoms</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <Sparkles className="h-12 w-12 text-cyan-500/50 mx-auto mb-4" />
              <p className="text-slate-400">Start a conversation by asking a medical question</p>
              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                {['What are symptoms of diabetes?', 'How to treat migraine?', 'Symptoms of heart attack?'].map(q => (
                  <button
                    key={q}
                    onClick={() => { setInput(q); }}
                    className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                message.role === 'user' ? 'bg-violet-500/20' : 'bg-cyan-500/20'
              }`}>
                {message.role === 'user' ? (
                  <User className="h-4 w-4 text-violet-400" />
                ) : (
                  <Bot className="h-4 w-4 text-cyan-400" />
                )}
              </div>
              <div className={`max-w-[80%] space-y-2 ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`p-3 rounded-xl text-sm ${
                  message.role === 'user'
                    ? 'bg-violet-500/20 text-violet-100'
                    : 'bg-slate-800 text-slate-200'
                }`}>
                  {message.content}
                </div>
                {message.role === 'assistant' && message.confidence !== undefined && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${
                      message.confidence > 0.7
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : message.confidence > 0.4
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {Math.round(message.confidence * 100)}% confidence
                    </span>
                    {message.related_disease && (
                      <span className="px-2 py-0.5 text-xs bg-cyan-500/20 text-cyan-400 rounded-full">
                        {message.related_disease}
                      </span>
                    )}
                  </div>
                )}
                {message.tags && message.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {message.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 text-xs bg-slate-700 text-slate-300 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                <Bot className="h-4 w-4 text-cyan-400" />
              </div>
              <div className="flex items-center gap-1 p-3 bg-slate-800 rounded-xl">
                <span className="w-2 h-2 bg-cyan-500 rounded-full typing-dot" />
                <span className="w-2 h-2 bg-cyan-500 rounded-full typing-dot" />
                <span className="w-2 h-2 bg-cyan-500 rounded-full typing-dot" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask a medical question..."
              className="flex-1 px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
            <Button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="px-4 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl disabled:opacity-50"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Analytics Panel */}
      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div>
          <h2 className="text-2xl font-bold text-white">Live Analytics</h2>
          <p className="text-slate-400">Conversation insights updated in real-time</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-cyan-500" />
                <div>
                  <p className="text-xs text-slate-400">Total Questions</p>
                  <p className="text-xl font-bold text-white">{stats.totalQuestions}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-emerald-500" />
                <div>
                  <p className="text-xs text-slate-400">Avg Confidence</p>
                  <p className="text-xl font-bold text-white">{(stats.averageConfidence * 100).toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Tag className="h-5 w-5 text-violet-500" />
                <div>
                  <p className="text-xs text-slate-400">Top Disease</p>
                  <p className="text-xl font-bold text-white truncate">{stats.mostMentionedDisease}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tag Cloud */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Tag Cloud</CardTitle>
            <CardDescription>Mentioned tags in this conversation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3 min-h-[100px] items-center justify-center">
              {tagCloudData.length === 0 ? (
                <p className="text-slate-500 text-sm">No tags yet. Start a conversation!</p>
              ) : (
                tagCloudData.map(([tag, count]) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full bg-slate-800 text-cyan-400 hover:bg-cyan-500/20 transition-colors cursor-default"
                    style={{ fontSize: `${getTagSize(count, maxTagCount)}px` }}
                  >
                    {tag} ({count})
                  </span>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Disease Mentions Bar Chart */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Diseases Mentioned</CardTitle>
            <CardDescription>Frequency of disease references</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              {diseaseBarData.length === 0 ? (
                <div className="flex items-center justify-center h-full text-slate-500">
                  No data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={diseaseBarData} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis type="number" tick={{ fill: '#94a3b8' }} />
                    <YAxis dataKey="disease" type="category" width={120} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                    <Bar dataKey="count" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Confidence History Line Chart */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Confidence Over Time</CardTitle>
            <CardDescription>Confidence scores across conversation turns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              {stats.confidenceHistory.length === 0 ? (
                <div className="flex items-center justify-center h-full text-slate-500">
                  No data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.confidenceHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="turn" tick={{ fill: '#94a3b8' }} />
                    <YAxis domain={[0, 1]} tick={{ fill: '#94a3b8' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                    <Line type="monotone" dataKey="confidence" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4' }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
