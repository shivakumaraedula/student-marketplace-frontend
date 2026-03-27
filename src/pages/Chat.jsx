import React, { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Search, MoreVertical, Phone, Video, Image, Smile, ArrowLeft, Loader2 } from 'lucide-react'
import { messagesAPI, authAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { formatTimeAgo, getInitials, getAvatarGradient, cn } from '../lib/utils'
import toast from 'react-hot-toast'

export default function Chat() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [conversations, setConversations] = useState([])
  const [activeConv, setActiveConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [input, setInput] = useState('')
  const [showConvList, setShowConvList] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [otherUserTyping, setOtherUserTyping] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    fetchConversations()
    const interval = setInterval(fetchConversations, 20000) // Poll every 20s
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (activeConv) {
      const pid = activeConv.participantId
      if (pid) {
        fetchMessages(pid)
        const interval = setInterval(() => fetchMessages(pid, false), 10000)
        return () => clearInterval(interval)
      }
      // Admin chat — no participantId, messages will be empty until first message sent
      setMessages([])
      setLoadingMsgs(false)
    }
  }, [activeConv])

  useEffect(() => {
    if (id && conversations.length > 0) {
      if (id === 'admin') {
        const adminConv = conversations.find(c => c.chatType === 'BUYER_ADMIN')
        if (adminConv) {
          setActiveConv(adminConv)
        } else {
          setActiveConv({
            participantId: null,
            participantName: 'Admin Support',
            chatType: 'BUYER_ADMIN',
            lastMessage: 'How can we help you?',
            unreadCount: 0
          })
        }
        setShowConvList(false)
        return
      }
      const conv = conversations.find(c => c.participantId === parseInt(id))
      if (conv) {
        setActiveConv(conv)
        setShowConvList(false)
      } else {
        // If not in conversations, fetch participant info
        fetchNewParticipant(id)
      }
    }
  }, [id, conversations])

  const fetchNewParticipant = async (participantId) => {
    try {
      const res = await authAPI.getUserById(participantId)
      const userData = res.data
      setActiveConv({
        participantId: userData.id,
        participantName: userData.name,
        lastMessage: 'Start a new conversation',
        unreadCount: 0
      })
      setShowConvList(false)
    } catch (err) {
      console.error('Failed to fetch participant:', err)
    }
  }

  const fetchConversations = async () => {
    try {
      const res = await messagesAPI.getConversations()
      setConversations(res.data || [])
      if (loading) setLoading(false)
    } catch (err) {
      console.error('Failed to fetch conversations:', err)
    }
  }

  const fetchMessages = async (otherId, showLoader = true) => {
    if (!otherId) return
    try {
      if (showLoader) setLoadingMsgs(true)
      const res = await messagesAPI.getConversation(otherId)
      setMessages(res.data || [])
      if (res.data?.some(m => !m.read && m.receiverId === user.id)) {
        await messagesAPI.markRead(otherId)
      }
    } catch (err) {
      console.error('Failed to fetch messages:', err)
    } finally {
      if (showLoader) setLoadingMsgs(false)
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!input.trim() || !activeConv) return
    
    const content = input.trim()
    setInput('')

    try {
      const searchParams = new URLSearchParams(window.location.search)
      const itemId = searchParams.get('item')
      const isAdmin = activeConv.chatType === 'BUYER_ADMIN'

      const res = await messagesAPI.send({
        content,
        receiverId: isAdmin ? null : activeConv.participantId,
        itemId: itemId ? parseInt(itemId) : null,
        chatType: isAdmin ? 'BUYER_ADMIN' : 'BUYER_SELLER'
      })

      // After sending, update the admin conv with real participantId
      if (isAdmin && !activeConv.participantId && res.data?.receiverId) {
        const updatedConv = { ...activeConv, participantId: res.data.receiverId }
        setActiveConv(updatedConv)
      } else {
        fetchMessages(activeConv.participantId, false)
      }
      // Optimistically add msg
      setMessages(prev => [...prev, res.data])
      fetchConversations()
    } catch (err) {
      toast.error('Failed to send message')
      setInput(content)
    }
  }

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Conversation list */}
      <motion.div
        initial={false}
        animate={{ width: showConvList ? 320 : 0, opacity: showConvList ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="flex-shrink-0 overflow-hidden border-r"
        style={{ borderColor: 'rgba(30,45,64,0.8)', background: 'rgba(8,11,20,0.9)' }}
      >
        <div className="w-[320px] h-full flex flex-col">
          {/* Header */}
          <div className="px-5 py-4 border-b" style={{ borderColor: 'rgba(30,45,64,0.6)' }}>
            <h2 className="font-display font-bold text-lg text-text mb-3">Messages</h2>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-dim" />
              <input
                type="text"
                placeholder="Search conversations..."
                className="input-field pl-9 text-sm py-2.5"
              />
            </div>
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-y-auto py-2">
            {loading ? (
              <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary-glow" /></div>
            ) : conversations.length > 0 ? (
              conversations.map((conv) => (
                <motion.button
                  key={conv.participantId}
                  whileHover={{ backgroundColor: 'rgba(22,27,39,0.6)' }}
                  onClick={() => { setActiveConv(conv); setShowConvList(false) }}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 transition-all text-left border-l-2',
                    activeConv?.participantId === conv.participantId ? 'bg-surface-2 border-primary' : 'border-transparent'
                  )}
                >
                  <div className="relative flex-shrink-0">
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-display font-bold bg-gradient-to-br', 
                      conv.chatType === 'BUYER_ADMIN' ? 'from-amber-400 to-rose-500' : getAvatarGradient(conv.participantName))}>
                      {conv.chatType === 'BUYER_ADMIN' ? 'AS' : getInitials(conv.participantName)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-display font-semibold text-sm text-text truncate">
                        {conv.chatType === 'BUYER_ADMIN' ? 'Admin Support' : conv.participantName}
                      </span>
                      <span className="text-[11px] text-text-dim flex-shrink-0 ml-2">{formatTimeAgo(conv.lastMessageTime).replace(' ago', '')}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-text-muted truncate flex-1">{conv.lastMessage}</span>
                      {conv.unreadCount > 0 && (
                        <span className="ml-2 w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center flex-shrink-0 text-white"
                          style={{ background: '#3B82F6' }}>
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.button>
              ))
            ) : (
              <div className="px-5 py-10 text-center">
                <p className="text-text-dim text-sm italic font-body">No conversations yet.</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Chat window */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeConv ? (
          <>
            {/* Chat header */}
            <div
              className="flex items-center gap-3 px-5 py-3 border-b flex-shrink-0"
              style={{ borderColor: 'rgba(30,45,64,0.6)', background: 'rgba(8,11,20,0.8)' }}
            >
              <button
                onClick={() => setShowConvList(true)}
                className="lg:hidden w-8 h-8 flex items-center justify-center text-text-muted hover:text-text"
              >
                <ArrowLeft size={18} />
              </button>
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-display font-bold bg-gradient-to-br flex-shrink-0', getAvatarGradient(activeConv.participantName))}>
                {getInitials(activeConv.participantName)}
              </div>
              <div className="flex-1">
                <div className="font-display font-semibold text-sm text-text">{activeConv.participantName}</div>
                <div className="text-xs text-emerald-400">Online</div>
              </div>
              <div className="flex items-center gap-1">
                {[Phone, Video, MoreVertical].map((Icon, i) => (
                  <button key={i} className="w-8 h-8 rounded-xl flex items-center justify-center text-text-muted hover:text-text hover:bg-surface-2 transition-all">
                    <Icon size={16} />
                  </button>
                ))}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {loadingMsgs ? (
                <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-glow" /></div>
              ) : (
                messages.map((msg, i) => {
                  const isMine = msg.senderId === user.id
                  const showAvatar = !isMine && (i === 0 || messages[i - 1]?.senderId !== msg.senderId)
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={cn('flex gap-2', isMine ? 'justify-end' : 'justify-start')}
                    >
                      {!isMine && (
                        <div className="w-8 flex-shrink-0 flex items-end">
                          {showAvatar && (
                            <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-display font-bold bg-gradient-to-br', getAvatarGradient(activeConv.participantName))}>
                              {getInitials(activeConv.participantName)}
                            </div>
                          )}
                        </div>
                      )}
                      <div className={cn('max-w-[70%]', isMine ? 'items-end' : 'items-start', 'flex flex-col gap-1')}>
                        <div
                          className={cn('px-4 py-2.5 text-sm font-body leading-relaxed', isMine ? 'message-sent text-white' : 'message-received text-text')}
                        >
                          {msg.content}
                        </div>
                        <div className="text-[10px] text-text-dim px-1">
                          {formatTimeAgo(msg.createdAt)}
                        </div>
                      </div>
                    </motion.div>
                  )
                })
              )}
              {otherUserTyping && (
                <div className="flex gap-2 items-center">
                  <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-display font-bold bg-gradient-to-br', getAvatarGradient(activeConv.participantName))}>
                    {getInitials(activeConv.participantName)}
                  </div>
                  <div className="flex gap-1 p-2 bg-surface-2 rounded-xl border border-border">
                    <div className="typing-dot w-1.5 h-1.5 rounded-full bg-primary" />
                    <div className="typing-dot w-1.5 h-1.5 rounded-full bg-primary" />
                    <div className="typing-dot w-1.5 h-1.5 rounded-full bg-primary" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-5 py-4 border-t flex-shrink-0" style={{ borderColor: 'rgba(30,45,64,0.6)', background: 'rgba(8,11,20,0.8)' }}>
              <form onSubmit={sendMessage} className="flex items-center gap-3">
                <div className="flex gap-2">
                  {[Image, Smile].map((Icon, i) => (
                    <button key={i} type="button" className="w-9 h-9 rounded-xl flex items-center justify-center text-text-muted hover:text-text hover:bg-surface-2 transition-all flex-shrink-0">
                      <Icon size={18} />
                    </button>
                  ))}
                </div>
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Type a message..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="input-field flex-1 py-2.5 text-sm"
                />
                <motion.button
                  type="submit"
                  whileHover={{ scale: input.trim() ? 1.05 : 1 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={!input.trim()}
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
                  style={{
                    background: input.trim() ? 'linear-gradient(135deg,#3B82F6,#8B5CF6)' : 'rgba(22,27,39,0.6)',
                    boxShadow: input.trim() ? '0 0 15px rgba(59,130,246,0.3)' : 'none',
                  }}
                >
                  <Send size={16} className={input.trim() ? 'text-white' : 'text-text-dim'} />
                </motion.button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-5xl mb-4">💬</div>
              <h3 className="font-display font-semibold text-text mb-2">Select a conversation</h3>
              <p className="text-text-muted text-sm font-body">Choose a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
