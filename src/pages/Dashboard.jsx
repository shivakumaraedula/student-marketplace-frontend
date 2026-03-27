import React, { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Search, SlidersHorizontal, TrendingUp, Users, ShoppingBag, DollarSign, Zap, ArrowRight, Loader2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import StatCard from '../components/ui/StatCard'
import ItemCard from '../components/marketplace/ItemCard'
import { categories } from '../lib/mockData'
import { itemsAPI } from '../lib/api'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const navigate = useNavigate()
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('recent')
  const [items, setItems] = useState([])
  const [featuredItems, setFeaturedItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchItems()
    fetchFeatured()
  }, [])

  const fetchItems = async () => {
    try {
      setLoading(true)
      const res = await itemsAPI.getAll({ size: 24 })
      setItems(res.data.content || [])
    } catch (err) {
      console.error('Failed to fetch items:', err)
      toast.error('Failed to load items')
    } finally {
      setLoading(false)
    }
  }

  const fetchFeatured = async () => {
    try {
      const res = await itemsAPI.getFeatured()
      setFeaturedItems(res.data || [])
    } catch (err) {
      console.error('Failed to fetch featured items:', err)
    }
  }

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [items, activeCategory, searchQuery])

  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      if (sortBy === 'price-asc') return (a.buyPrice || 0) - (b.buyPrice || 0)
      if (sortBy === 'price-desc') return (b.buyPrice || 0) - (a.buyPrice || 0)
      if (sortBy === 'popular') return (b.viewCount || 0) - (a.viewCount || 0)
      return new Date(b.createdAt) - new Date(a.createdAt)
    })
  }, [filteredItems, sortBy])

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      {/* Hero section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative mb-8 rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(139,92,246,0.1) 50%, rgba(6,182,212,0.08) 100%)',
          border: '1px solid rgba(59,130,246,0.2)',
        }}
      >
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
        <div className="relative px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="flex items-center gap-2 mb-3"
            >
              <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)' }}>
                <Zap size={12} className="text-white" />
              </div>
              <span className="text-xs font-display font-semibold text-primary-glow tracking-widest uppercase">Student Marketplace</span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="font-display font-bold text-3xl md:text-4xl text-text mb-2"
            >
              Buy & Sell on{' '}
              <span className="gradient-text">Campus</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="text-text-muted font-body text-sm max-w-md"
            >
              Connect with students at your university. Find great deals on textbooks, electronics, and more.
            </motion.p>
          </div>
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/sell')}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-display font-semibold text-sm text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)', boxShadow: '0 0 30px rgba(59,130,246,0.3)' }}
          >
            Start Selling <ArrowRight size={16} />
          </motion.button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Users} label="Active Students" value={items.length > 0 ? items.length * 2 : 0} change="+0%" changeType="up" color="blue" delay={0.1} />
        <StatCard icon={ShoppingBag} label="Live Listings" value={items.length} change="+0%" changeType="up" color="purple" delay={0.15} />
        <StatCard icon={TrendingUp} label="Sales This Month" value={0} change="+0%" changeType="up" color="emerald" delay={0.2} />
        <StatCard icon={DollarSign} label="Total Value" value={items.reduce((acc, i) => acc + (i.buyPrice || 0), 0)} prefix="₹" change="+0%" changeType="up" color="amber" delay={0.25} />
      </div>

      {/* Featured items */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display font-bold text-lg text-text">Featured Listings</h2>
            <p className="text-sm text-text-muted font-body">Hand-picked quality items</p>
          </div>
          <button
            onClick={() => setActiveCategory('all')}
            className="text-sm text-primary-glow font-display font-medium hover:underline flex items-center gap-1"
          >
            View all <ArrowRight size={14} />
          </button>
        </div>
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary-glow" /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredItems.map((item, i) => (
              <ItemCard key={item.id} item={item} index={i} />
            ))}
            {featuredItems.length === 0 && (
              <div className="col-span-full text-center py-8 text-text-dim text-sm italic">No featured items yet</div>
            )}
          </div>
        )}
      </motion.div>

      {/* Browse all */}
      <div>
        {/* Search + Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim" />
            <input
              type="text"
              placeholder="Search listings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field text-sm w-36 cursor-pointer"
            >
              <option value="recent">Most Recent</option>
              <option value="popular">Most Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
            <button className="btn-secondary flex items-center gap-2 px-4 py-2.5">
              <SlidersHorizontal size={16} />
              <span className="hidden sm:inline text-sm">Filters</span>
            </button>
          </div>
        </div>

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-5 scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
          {categories.map((cat) => (
            <motion.button
              key={cat.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveCategory(cat.id)}
              className={`category-chip flex-shrink-0 flex items-center gap-1.5 ${activeCategory === cat.id ? 'active' : ''}`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Items grid */}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary-glow" /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {sortedItems.length > 0 ? (
              sortedItems.map((item, i) => (
                <ItemCard key={item.id} item={item} index={i} />
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full text-center py-20"
              >
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="font-display font-semibold text-text mb-2">No items found</h3>
                <p className="text-text-muted text-sm font-body">Try adjusting your search or filters</p>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
