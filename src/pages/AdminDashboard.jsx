import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { Users, ShoppingBag, TrendingUp, DollarSign, Shield, Activity, Eye, Flag, Loader2, Image } from 'lucide-react'
import { adminAPI, itemsAPI } from '../lib/api'
import StatCard from '../components/ui/StatCard'
import { formatPrice, formatTimeAgo, getConditionColor, cn } from '../lib/utils'
import toast from 'react-hot-toast'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="px-4 py-3 rounded-xl text-sm font-body" style={{ background: 'rgba(13,17,23,0.98)', border: '1px solid rgba(42,58,82,0.8)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
        <p className="text-text-muted mb-2 font-display font-semibold text-xs">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            {p.name}: <span className="font-semibold ml-1">{p.dataKey === 'revenue' ? formatPrice(p.value) : p.value}</span>
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function AdminDashboard() {
  const [timeRange, setTimeRange] = useState('7d')
  const [stats, setStats] = useState(null)
  const [recentItems, setRecentItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAdminData()
  }, [])

  const fetchAdminData = async () => {
    try {
      setLoading(true)
      const [statsRes, itemsRes] = await Promise.all([
        adminAPI.getStats(),
        itemsAPI.getAll({ size: 6 })
      ])
      setStats(statsRes.data)
      setRecentItems(itemsRes.data.content || [])
    } catch (err) {
      console.error('Failed to fetch admin stats:', err)
      toast.error('Failed to load admin dashboard')
    } finally {
      setLoading(false)
    }
  }
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-primary-glow" />
        <p className="text-text-muted font-display text-sm">Loading admin dashboard...</p>
      </div>
    )
  }

  const categoryDistribution = stats?.categoryDistribution
    ? Object.entries(stats.categoryDistribution).map(([name, value], i) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
        color: ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#06B6D4', '#F43F5E'][i % 6]
      }))
    : []

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)' }}>
              <Shield size={16} className="text-accent-2" />
            </div>
            <h1 className="font-display font-bold text-2xl text-text">Admin Dashboard</h1>
          </div>
          <p className="text-text-muted font-body text-sm">Real-time platform analytics</p>
        </div>
        <button onClick={fetchAdminData} className="btn-secondary px-4 py-2 flex items-center gap-2">
          <Activity size={14} /> Refresh
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Users} label="Total Users" value={stats?.totalUsers || 0} change="+0%" changeType="up" color="blue" delay={0.05} />
        <StatCard icon={ShoppingBag} label="Active Listings" value={stats?.activeListings || 0} change="+0%" changeType="up" color="purple" delay={0.1} />
        <StatCard icon={TrendingUp} label="Total Items" value={stats?.totalItems || 0} change="+0%" changeType="up" color="emerald" delay={0.15} />
        <StatCard icon={DollarSign} label="Platform Health" value="100%" change="Stable" changeType="up" color="amber" delay={0.2} />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Activity Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card p-5 lg:col-span-2 flex flex-col items-center justify-center text-center"
        >
          <div className="text-4xl mb-3">📈</div>
          <h3 className="font-display font-bold text-base text-text">Growth Trends</h3>
          <p className="text-xs text-text-muted font-body mt-1 max-w-[250px]">
            Trend analysis will appear here as more data is collected over time.
          </p>
        </motion.div>

        {/* Categories Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-5"
        >
          <div className="mb-5">
            <h3 className="font-display font-bold text-base text-text">Categories</h3>
            <p className="text-xs text-text-muted font-body mt-0.5">Distribution by type</p>
          </div>
          {categoryDistribution.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} opacity={0.9} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {categoryDistribution.map((cat) => (
                  <div key={cat.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: cat.color }} />
                      <span className="text-xs text-text-muted font-body">{cat.name}</span>
                    </div>
                    <span className="text-xs font-display font-semibold text-text">{cat.value} items</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center text-text-dim italic text-xs">
              No categories data available
            </div>
          )}
        </motion.div>
      </div>

      {/* Revenue chart */}
      {/* <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="card p-5 mb-6"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-display font-bold text-base text-text">Revenue Overview</h3>
            <p className="text-xs text-text-muted font-body mt-0.5">Monthly platform revenue (last 6 months)</p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <Activity size={12} className="text-emerald-400" />
            <span className="text-xs font-display font-semibold text-emerald-400">+22.4% overall</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyRevenue} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.7} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(42,58,82,0.3)" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#4A5568', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#4A5568', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="revenue" fill="url(#barGradient)" radius={[6, 6, 0, 0]} name="Revenue" />
          </BarChart>
        </ResponsiveContainer>
      </motion.div> */}

      {/* Recent listings table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'rgba(30,45,64,0.6)' }}>
          <h3 className="font-display font-bold text-base text-text">Recent Listings</h3>
          <button className="text-sm text-primary-glow font-display font-medium hover:underline">View all</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(30,45,64,0.4)' }}>
                {['Item', 'Seller', 'Category', 'Price', 'Views', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-display font-semibold uppercase tracking-wider text-text-dim">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentItems.length > 0 ? (
                recentItems.map((item, i) => (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                    className="transition-colors hover:bg-surface-2/50"
                    style={{ borderBottom: '1px solid rgba(30,45,64,0.3)' }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0" style={{ background: 'rgba(22,27,39,0.8)' }}>
                          {item.images?.length > 0 ? (
                            <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><Image size={16} className="text-text-dim" /></div>
                          )}
                        </div>
                        <div>
                          <div className="font-display font-semibold text-sm text-text truncate max-w-[150px]">{item.title}</div>
                          <div className="text-xs text-text-dim">{formatTimeAgo(item.createdAt)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-muted font-body">{item.seller?.name || 'Unknown'}</td>
                    <td className="px-4 py-3">
                      <span className="capitalize text-xs text-text-muted">{item.category}</span>
                    </td>
                    <td className="px-4 py-3 font-display font-bold text-sm text-text">{formatPrice(item.buyPrice)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-sm text-text-muted">
                        <Eye size={13} /> {item.viewCount || 0}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="badge text-emerald-400 bg-emerald-400/10 border border-emerald-400/20">Active</span>
                    </td>
                    <td className="px-4 py-3">
                      <button className="w-7 h-7 rounded-lg flex items-center justify-center text-text-dim hover:text-rose-400 hover:bg-rose-400/10 transition-all">
                        <Flag size={13} />
                      </button>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-text-dim text-sm italic">No listings found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}
