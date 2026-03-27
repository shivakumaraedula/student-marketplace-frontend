import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Trash2, ShoppingBag, ArrowRight, Loader2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { wishlistAPI } from '../lib/api'
import { formatPrice, formatTimeAgo, getConditionColor, cn } from '../lib/utils'
import toast from 'react-hot-toast'

export default function Wishlist() {
  const navigate = useNavigate()
  const [wishlistItems, setWishlistItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWishlist()
  }, [])

  const fetchWishlist = async () => {
    try {
      setLoading(true)
      const res = await wishlistAPI.getAll()
      setWishlistItems(res.data || [])
    } catch (err) {
      console.error('Failed to fetch wishlist:', err)
      toast.error('Failed to load wishlist')
    } finally {
      setLoading(false)
    }
  }

  const removeItem = async (id) => {
    try {
      await wishlistAPI.remove(id)
      setWishlistItems((prev) => prev.filter((i) => i.id !== id))
      toast.success('Removed from wishlist')
    } catch (err) {
      toast.error('Failed to remove item')
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-primary-glow" />
        <p className="text-text-muted font-display text-sm">Loading wishlist...</p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)' }}>
              <Heart size={16} className="text-rose-400 fill-rose-400" />
            </div>
            <h1 className="font-display font-bold text-2xl text-text">Wishlist</h1>
          </div>
          <p className="text-text-muted font-body text-sm">{wishlistItems.length} saved item{wishlistItems.length !== 1 ? 's' : ''}</p>
        </div>
      </motion.div>

      {/* Items */}
      <AnimatePresence mode="popLayout">
        {wishlistItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {wishlistItems.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                transition={{ delay: i * 0.05 }}
                className="card group relative overflow-hidden cursor-pointer"
                onClick={() => navigate(`/item/${item.id}`)}
              >
                {/* Remove button */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => { e.stopPropagation(); removeItem(item.id) }}
                  className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(244,63,94,0.9)', backdropFilter: 'blur(8px)' }}
                >
                  <Heart size={14} className="text-white fill-white" />
                </motion.button>

                {/* Image */}
                <div className="h-44 overflow-hidden bg-surface-2">
                  {item.images?.length > 0 ? (
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-dim"><Heart size={24} /></div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-text-dim capitalize">{item.category}</span>
                    <span className={cn('badge border text-[10px]', getConditionColor(item.condition))}>{item.condition}</span>
                  </div>
                  <h3 className="font-display font-semibold text-sm text-text leading-tight mb-3 line-clamp-2 group-hover:text-primary-glow transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-display font-bold text-lg text-text">{formatPrice(item.buyPrice)}</span>
                    <span className="text-xs text-text-dim">{formatTimeAgo(item.createdAt)}</span>
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={(e) => { e.stopPropagation(); navigate(`/item/${item.id}`) }}
                      className="flex-1 py-2 rounded-xl text-xs font-display font-semibold text-white flex items-center justify-center gap-1.5"
                      style={{ background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)' }}
                    >
                      <ShoppingBag size={12} /> View Item
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-24"
          >
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-7xl mb-6"
            >
              💝
            </motion.div>
            <h3 className="font-display font-bold text-xl text-text mb-2">Your wishlist is empty</h3>
            <p className="text-text-muted font-body mb-6">Save items you love and come back to them later.</p>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-display font-semibold text-sm text-white"
              style={{ background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)' }}
            >
              Browse Marketplace <ArrowRight size={16} />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
