import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, Search, Bell, Plus, X, Shield } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { getInitials, getAvatarGradient, cn, formatPrice } from '../../lib/utils'
import { itemsAPI } from '../../lib/api'

export default function Navbar({ onMenuClick }) {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchResults, setSearchResults] = useState([])

  const handleSearch = async (query) => {
    setSearchQuery(query)
    if (query.trim().length > 1) {
      try {
        const res = await itemsAPI.getAll({ search: query.trim(), size: 5 })
        setSearchResults(res.data.content || [])
      } catch (err) {
        console.error('Search failed:', err)
      }
    } else {
      setSearchResults([])
    }
  }

  return (
    <header
      className="flex items-center gap-4 px-6 h-16 flex-shrink-0 relative z-20 nav-glow"
      style={{ background: 'rgba(8, 11, 20, 0.9)', backdropFilter: 'blur(20px)' }}
    >
      {/* Menu toggle */}
      <button
        onClick={onMenuClick}
        className="w-9 h-9 rounded-xl flex items-center justify-center text-text-muted hover:text-text transition-all hover:bg-surface-2"
      >
        <Menu size={20} />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-md relative">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim" />
          <input
            type="text"
            placeholder="Search items, categories..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
            className="w-full pl-10 pr-4 py-2.5 text-sm font-body rounded-xl outline-none transition-all"
            style={{
              background: 'rgba(22, 27, 39, 0.8)',
              border: '1px solid rgba(42, 58, 82, 0.6)',
              color: '#E8EDF5',
            }}
          />
          {searchQuery && (
            <button
              onClick={() => { setSearchQuery(''); setSearchResults([]) }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-dim hover:text-text"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Search results */}
        <AnimatePresence>
          {searchOpen && searchResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 right-0 mt-2 rounded-xl overflow-hidden z-50"
              style={{
                background: 'rgba(13, 17, 23, 0.98)',
                border: '1px solid rgba(42, 58, 82, 0.8)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
              }}
            >
              {searchResults.map((item, i) => (
                <motion.button
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => { navigate(`/item/${item.id}`); setSearchQuery(''); setSearchOpen(false) }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-2 transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-surface-2">
                    {item.images?.length > 0 ? (
                      <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-text-dim text-[10px]">No Img</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-body font-medium text-text truncate">{item.title}</div>
                    <div className="text-xs text-text-muted">{formatPrice(item.buyPrice)} · {item.category}</div>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Post item */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/sell')}
          className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-display font-semibold text-white transition-all"
          style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)' }}
        >
          <Plus size={16} />
          Sell Item
        </motion.button>

        {/* Admin Chat */}
        <button 
          onClick={() => navigate('/chat/admin')}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-text-muted hover:text-text transition-all hover:bg-surface-2"
          title="Contact Admin"
        >
          <Shield size={18} className="text-accent-2" />
        </button>

        {/* Notifications */}
        <button className="relative w-9 h-9 rounded-xl flex items-center justify-center text-text-muted hover:text-text transition-all hover:bg-surface-2">
          <Bell size={20} />
          <span className="notif-dot absolute top-1.5 right-1.5" />
        </button>

        {/* Avatar */}
        <button
          onClick={() => navigate('/profile')}
          className={cn(
            'w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-display font-bold bg-gradient-to-br transition-all hover:scale-105',
            getAvatarGradient(user?.name)
          )}
        >
          {getInitials(user?.name)}
        </button>
      </div>
    </header>
  )
}
