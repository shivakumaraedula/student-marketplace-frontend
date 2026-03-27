import React, { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, ShoppingBag, MessageSquare, Heart,
  User, Settings, LogOut, Zap, Shield, PlusCircle, X
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { getInitials, getAvatarGradient, cn } from '../../lib/utils'
import toast from 'react-hot-toast'
import { messagesAPI } from '../../lib/api'

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (user) {
      fetchUnreadCount()
      const interval = setInterval(fetchUnreadCount, 30000)
      return () => clearInterval(interval)
    }
  }, [user])

  const fetchUnreadCount = async () => {
    try {
      const res = await messagesAPI.getUnreadCount()
      setUnreadCount(res.data)
    } catch (err) {
      console.error('Failed to fetch unread count:', err)
    }
  }

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Marketplace', exact: true },
    { to: '/sell', icon: PlusCircle, label: 'Sell Item' },
    { to: '/chat', icon: MessageSquare, label: 'Messages', badge: unreadCount },
    { to: '/wishlist', icon: Heart, label: 'Wishlist' },
    { to: '/profile', icon: User, label: 'Profile' },
  ]

  const adminItems = [
    { to: '/admin', icon: Shield, label: 'Admin Panel' },
  ]

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: open ? 260 : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="relative z-30 flex-shrink-0 overflow-hidden"
      >
        <div
          className="h-full w-[260px] flex flex-col"
          style={{
            background: 'rgba(8, 11, 20, 0.95)',
            borderRight: '1px solid rgba(30, 45, 64, 0.8)',
          }}
        >
          {/* Logo */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-border/50">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)' }}>
                <Zap size={16} className="text-white" />
              </div>
              <div>
                <div className="font-display font-bold text-base text-text">UniMarket</div>
                <div className="text-[10px] text-text-muted font-mono">Student Marketplace</div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden text-text-muted hover:text-text transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* User card */}
          <div className="px-4 py-4 border-b border-border/50">
            <div className="flex items-center gap-3 p-3 rounded-xl"
              style={{ background: 'rgba(22, 27, 39, 0.6)' }}>
              <div
                className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-display font-bold bg-gradient-to-br flex-shrink-0',
                  getAvatarGradient(user?.name)
                )}
              >
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-display font-semibold text-text truncate">{user?.name}</div>
                <div className="text-xs text-text-muted truncate">{user?.university}</div>
              </div>
              {user?.verified && (
                <div className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
              )}
            </div>
          </div>

          {/* Nav items */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            <div className="text-[10px] font-display font-semibold text-text-dim uppercase tracking-widest px-4 mb-3">
              Navigation
            </div>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  cn('sidebar-link group', isActive && 'active')
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      size={18}
                      className={cn(
                        'transition-colors flex-shrink-0',
                        isActive ? 'text-primary-glow' : 'text-text-muted group-hover:text-text'
                      )}
                    />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="w-5 h-5 rounded-full text-[10px] font-display font-bold flex items-center justify-center"
                        style={{ background: 'rgba(244, 63, 94, 0.9)' }}>
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}

            {user?.role === 'ADMIN' && (
              <>
                <div className="text-[10px] font-display font-semibold text-text-dim uppercase tracking-widest px-4 mb-3 mt-6">
                  Admin
                </div>
                {adminItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      cn('sidebar-link group', isActive && 'active')
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          size={18}
                          className={cn(
                            'transition-colors flex-shrink-0',
                            isActive ? 'text-primary-glow' : 'text-text-muted group-hover:text-text'
                          )}
                        />
                        <span className="flex-1">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </>
            )}
          </nav>

          {/* Bottom actions */}
          <div className="px-4 py-4 border-t border-border/50 space-y-1">
            <button className="sidebar-link w-full">
              <Settings size={18} />
              <span>Settings</span>
            </button>
            <button onClick={handleLogout} className="sidebar-link w-full text-rose-400 hover:text-rose-300">
              <LogOut size={18} className="text-rose-400" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  )
}
