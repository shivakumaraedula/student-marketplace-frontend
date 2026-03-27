import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, User, GraduationCap, Eye, EyeOff, Zap, ArrowRight, Check } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { authAPI } from '../lib/api'
import toast from 'react-hot-toast'

const universities = ['Anurag University']

export default function Register() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [form, setForm] = useState({ name: '', email: '', university: 'Anurag University', password: '', confirm: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) {
      toast.error('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      const res = await authAPI.register({
        name: form.name,
        email: form.email,
        university: form.university,
        password: form.password
      })
      const { token, ...userData } = res.data
      
      localStorage.setItem('token', token)
      login(userData, token)
      
      toast.success('Account created! Welcome to UniMarket 🎉')
      navigate('/')
    } catch (err) {
      console.error('Registration failed:', err)
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const passwordStrength = () => {
    const p = form.password
    if (!p) return 0
    let score = 0
    if (p.length >= 8) score++
    if (/[A-Z]/.test(p)) score++
    if (/[0-9]/.test(p)) score++
    if (/[^A-Za-z0-9]/.test(p)) score++
    return score
  }

  const strength = passwordStrength()
  const strengthColors = ['', '#F43F5E', '#F59E0B', '#3B82F6', '#10B981']
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong']

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden px-4 py-8">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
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
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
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
          <p className="text-text-muted font-body text-sm">Create your student account</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="gradient-border"
        >
          <div className="rounded-2xl p-8" style={{ background: 'rgba(13,17,23,0.85)', backdropFilter: 'blur(24px)' }}>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim" />
                  <input
                    type="text"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="input-field pl-10"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">University Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim" />
                  <input
                    type="email"
                    placeholder="you@anurag.edu.in"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    className="input-field pl-10"
                  />
                </div>
              </div>

              {/* University */}
              <div>
                <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">University</label>
                <div className="relative">
                  <GraduationCap size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim" />
                  <select
                    value={form.university}
                    onChange={(e) => setForm({ ...form, university: e.target.value })}
                    required
                    className="input-field pl-10 cursor-pointer"
                  >
                    <option value="">Select your university</option>
                    {universities.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min. 8 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    className="input-field pl-10 pr-10"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-dim hover:text-text">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {form.password && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="h-1 flex-1 rounded-full transition-all duration-300"
                          style={{ background: i <= strength ? strengthColors[strength] : 'rgba(42,58,82,0.6)' }}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-body" style={{ color: strengthColors[strength] }}>
                      {strengthLabels[strength]}
                    </span>
                  </div>
                )}
              </div>

              {/* Confirm */}
              <div>
                <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Confirm Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim" />
                  <input
                    type="password"
                    placeholder="Repeat password"
                    value={form.confirm}
                    onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                    required
                    className="input-field pl-10 pr-10"
                  />
                  {form.confirm && form.confirm === form.password && (
                    <Check size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-400" />
                  )}
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.01 }}
                whileTap={{ scale: loading ? 1 : 0.99 }}
                className="w-full py-3 rounded-xl font-display font-semibold text-sm text-white mt-2"
                style={{
                  background: loading ? 'rgba(59,130,246,0.4)' : 'linear-gradient(135deg,#3B82F6,#8B5CF6)',
                  boxShadow: loading ? 'none' : '0 0 30px rgba(59,130,246,0.3)',
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                    Creating account...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">Create Account <ArrowRight size={16} /></span>
                )}
              </motion.button>
            </form>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center text-sm text-text-muted font-body mt-6"
        >
          Already have an account?{' '}
          <Link to="/login" className="text-primary-glow hover:underline font-semibold">Sign in</Link>
        </motion.p>
      </div>
    </div>
  )
}
