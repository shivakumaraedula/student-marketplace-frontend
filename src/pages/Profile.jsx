import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Star, Edit, ShoppingBag, Heart, Tag, CheckCircle, MapPin, Calendar, Loader2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { itemsAPI, reviewsAPI } from '../lib/api'
import { formatPrice, formatTimeAgo, getInitials, getAvatarGradient, getConditionColor, cn } from '../lib/utils'
import toast from 'react-hot-toast'

const tabs = ['Listings', 'Sold', 'Reviews']

export default function Profile() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('Listings')
  const [editing, setEditing] = useState(false)
  const [userItems, setUserItems] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.id) fetchProfileData()
  }, [user?.id])

  const fetchProfileData = async () => {
    try {
      setLoading(true)
      const [itemsRes, reviewsRes] = await Promise.all([
        itemsAPI.getUserItems(user.id),
        reviewsAPI.getBySeller(user.id)
      ])
      setUserItems(itemsRes.data.content || [])
      setReviews(reviewsRes.data.content || [])
    } catch (err) {
      console.error('Failed to fetch profile data:', err)
      toast.error('Failed to load profile data')
    } finally {
      setLoading(false)
    }
  }

  const listings = userItems.filter(i => i.status === 'ACTIVE')
  const soldItems = userItems.filter(i => i.status === 'SOLD')

  if (loading && !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-primary-glow" />
        <p className="text-text-muted font-display text-sm">Loading profile...</p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-[1100px] mx-auto">
      {/* Profile header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 mb-6 relative overflow-hidden"
      >
        {/* Gradient bg */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.06) 0%, rgba(139,92,246,0.04) 100%)' }} />

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div
              className={cn('w-20 h-20 rounded-2xl flex items-center justify-center text-white text-2xl font-display font-bold bg-gradient-to-br', getAvatarGradient(user?.name))}
              style={{ boxShadow: '0 0 30px rgba(59,130,246,0.3)' }}
            >
              {getInitials(user?.name)}
            </div>
            {user?.verified && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
                style={{ background: '#0D1117', border: '2px solid rgba(16,185,129,0.4)' }}>
                <CheckCircle size={14} className="text-emerald-400" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="font-display font-bold text-2xl text-text mb-1">{user?.name}</h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-text-muted">
                  <span className="flex items-center gap-1.5"><MapPin size={13} /> {user?.university || 'Student'}</span>
                  <span className="flex items-center gap-1.5"><Calendar size={13} /> Joined {formatTimeAgo(user?.createdAt)}</span>
                  <span className="flex items-center gap-1.5"><Star size={13} className="text-amber-400" /> {user?.rating?.toFixed(1) || '0.0'} rating</span>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setEditing(!editing)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-display font-semibold transition-all flex-shrink-0"
                style={{ background: 'rgba(22,27,39,0.8)', border: '1px solid rgba(42,58,82,0.8)', color: '#7A8BA0' }}
              >
                <Edit size={14} /> Edit Profile
              </motion.button>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-4 mt-4">
              {[
                { label: 'Items Sold', value: soldItems.length, color: '#10B981' },
                { label: 'Total Items', value: userItems.length, color: '#3B82F6' },
                { label: 'Active', value: listings.length, color: '#8B5CF6' },
                { label: 'Rating', value: `${user?.rating?.toFixed(1) || '0.0'}★`, color: '#F59E0B' },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col">
                  <span className="font-display font-bold text-xl" style={{ color: stat.color }}>{stat.value}</span>
                  <span className="text-xs text-text-muted font-body">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 rounded-xl w-fit" style={{ background: 'rgba(13,17,23,0.9)', border: '1px solid rgba(30,45,64,0.8)' }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="relative px-5 py-2 rounded-lg text-sm font-display font-semibold transition-all"
            style={{ color: activeTab === tab ? '#E8EDF5' : '#7A8BA0' }}
          >
            {activeTab === tab && (
              <motion.div
                layoutId="tab-bg"
                className="absolute inset-0 rounded-lg"
                style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.15))', border: '1px solid rgba(59,130,246,0.25)' }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
            <span className="relative">{tab}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeTab === 'Listings' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {listings.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card group cursor-pointer"
                onClick={() => navigate(`/item/${item.id}`)}
              >
                <div className="h-36 overflow-hidden rounded-t-2xl bg-surface-2">
                  {item.images?.length > 0 ? (
                    <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-dim"><Tag size={24} /></div>
                  )}
                </div>
                <div className="p-3">
                  <span className={cn('badge border text-[10px] mb-2', getConditionColor(item.condition))}>{item.condition}</span>
                  <div className="font-display font-semibold text-sm text-text line-clamp-1 mb-1">{item.title}</div>
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-base text-text">{formatPrice(item.buyPrice)}</span>
                    <span className="text-xs text-text-dim">{item.viewCount || 0} views</span>
                  </div>
                </div>
              </motion.div>
            ))}
            {/* Add new button */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: listings.length * 0.05 }}
              whileHover={{ scale: 1.02 }}
              onClick={() => navigate('/sell')}
              className="card flex flex-col items-center justify-center gap-3 min-h-[180px] group"
              style={{ border: '2px dashed rgba(42,58,82,0.6)' }}
            >
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110"
                style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}>
                <Tag size={20} className="text-primary-glow" />
              </div>
              <div className="text-sm font-display font-semibold text-text-muted group-hover:text-text transition-colors">
                List New Item
              </div>
            </motion.button>
          </div>
        )}

        {activeTab === 'Sold' && (
          <div className="space-y-3">
            {soldItems.length > 0 ? soldItems.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="card p-4 flex items-center gap-4"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-surface-2">
                  {item.images?.length > 0 ? (
                    <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-dim"><Tag size={16} /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-semibold text-sm text-text mb-1 truncate">{item.title}</div>
                  <div className="text-xs text-text-muted">Sold {formatTimeAgo(item.updatedAt)}</div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="font-display font-bold text-base text-emerald-400">{formatPrice(item.buyPrice)}</span>
                  <span className="badge bg-emerald-400/10 text-emerald-400 border border-emerald-400/20">Sold</span>
                </div>
              </motion.div>
            )) : (
              <div className="px-5 py-10 text-center text-text-dim italic text-sm">No items sold yet.</div>
            )}
          </div>
        )}

        {activeTab === 'Reviews' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.length > 0 ? reviews.map((review, i) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="card p-5"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-display font-bold bg-gradient-to-br flex-shrink-0', getAvatarGradient(review.reviewerName || 'U'))}>
                    {getInitials(review.reviewerName || 'U')}
                  </div>
                  <div className="flex-1">
                    <div className="font-display font-semibold text-sm text-text">{review.reviewerName}</div>
                    <div className="flex gap-0.5 mt-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={12} className={s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-text-dim'} />
                      ))}
                    </div>
                  </div>
                  <div className="text-xs text-text-dim">{formatTimeAgo(review.createdAt)}</div>
                </div>
                <p className="text-sm text-text-muted font-body leading-relaxed">{review.comment}</p>
                <div className="mt-3 pt-3 border-t border-border/50">
                  <span className="text-xs text-text-dim">Item: </span>
                  <span className="text-xs text-text">{review.itemTitle || 'Unknown Item'}</span>
                </div>
              </motion.div>
            )) : (
              <div className="col-span-full px-5 py-10 text-center text-text-dim italic text-sm">No reviews yet.</div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  )
}
