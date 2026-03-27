import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, Zap, ArrowRight } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { authAPI } from '../lib/api'
import toast from 'react-hot-toast'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authAPI.login(form)
      const { token, ...userData } = res.data
      
      localStorage.setItem('token', token)
      login(userData, token)
      
      toast.success(`Welcome back, ${userData.name}! 👋`)
      navigate('/')
    } catch (err) {
      console.error('Login failed:', err)
      toast.error(err.response?.data?.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = (type) => {
    if (type === 'admin') {
      setForm({ email: 'admin@unimarket.com', password: 'password123' })
    } else {
      setForm({ email: 'alex@anurag.edu.in', password: 'password123' })
    }
    toast.success('Demo credentials filled! Click Sign In.')
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden px-4">
      {/* Background orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Grid */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpath d='M 40 0 L 0 0 0 40' fill='none' stroke='%231E2D40' stroke-width='0.5'/%3E%3C/svg%3E")`,
          opacity: 0.4,
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)', boxShadow: '0 0 30px rgba(59,130,246,0.4)' }}
            >
              <Zap size={20} className="text-white" />
            </div>
            <span className="font-display font-bold text-2xl text-text">UniMarket</span>
          </div>
          <p className="text-text-muted font-body text-sm">Sign in to your account</p>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="gradient-border"
        >
          <div
            className="rounded-2xl p-8"
            style={{ background: 'rgba(13,17,23,0.85)', backdropFilter: 'blur(24px)' }}
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim transition-colors"
                    style={{ color: focused === 'email' ? '#3B82F6' : undefined }}
                  />
                  <input
                    type="email"
                    placeholder="you@anurag.edu.in"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                    required
                    className="input-field pl-10"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim transition-colors"
                    style={{ color: focused === 'password' ? '#3B82F6' : undefined }}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused(null)}
                    required
                    className="input-field pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-dim hover:text-text transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded" />
                  <span className="text-sm text-text-muted font-body">Remember me</span>
                </label>
                <button type="button" className="text-sm text-primary-glow font-body hover:underline">
                  Forgot password?
                </button>
              </div>

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.01 }}
                whileTap={{ scale: loading ? 1 : 0.99 }}
                className="w-full py-3 rounded-xl font-display font-semibold text-sm text-white relative overflow-hidden"
                style={{
                  background: loading
                    ? 'rgba(59,130,246,0.4)'
                    : 'linear-gradient(135deg,#3B82F6,#8B5CF6)',
                  boxShadow: loading ? 'none' : '0 0 30px rgba(59,130,246,0.3)',
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    />
                    Signing in...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Sign In <ArrowRight size={16} />
                  </span>
                )}
              </motion.button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-text-dim font-body">or</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Demo buttons */}
            <div className="grid grid-cols-2 gap-3">
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleDemoLogin('student')}
                className="py-3 rounded-xl font-display font-semibold text-xs text-text transition-all"
                style={{ background: 'rgba(22,27,39,0.8)', border: '1px solid rgba(42,58,82,0.8)' }}
              >
                👤 Student Demo
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleDemoLogin('admin')}
                className="py-3 rounded-xl font-display font-semibold text-xs text-text transition-all"
                style={{ background: 'rgba(22,27,39,0.8)', border: '1px solid rgba(42,58,82,0.8)' }}
              >
                🛡️ Admin Demo
              </motion.button>
            </div>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center text-sm text-text-muted font-body mt-6"
        >
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-glow hover:underline font-semibold">
            Sign up free
          </Link>
        </motion.p>
      </div>
    </div>
  )
}
