import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Eye, MapPin, Star } from 'lucide-react'
import { formatPrice, formatTimeAgo, getConditionColor, cn } from '../../lib/utils'
import toast from 'react-hot-toast'
import { wishlistAPI } from '../../lib/api'

export default function ItemCard({ item, index = 0 }) {
  const navigate = useNavigate()
  const [wishlisted, setWishlisted] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)

  const toggleWishlist = async (e) => {
    e.stopPropagation()
    try {
      if (wishlisted) {
        await wishlistAPI.remove(item.id)
        toast.success('Removed from wishlist')
      } else {
        await wishlistAPI.add(item.id)
        toast.success('Added to wishlist')
      }
      setWishlisted(!wishlisted)
    } catch (err) {
      toast.error('Please login to add to wishlist')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
      onClick={() => navigate(`/item/${item.id}`)}
      className="card cursor-pointer group relative overflow-hidden"
    >
      {/* Featured badge */}
      {item.featured && (
        <div className="absolute top-3 left-3 z-10">
          <span className="badge text-amber-400 bg-amber-400/10 border border-amber-400/20">
            ⭐ Featured
          </span>
        </div>
      )}

      {/* Wishlist button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleWishlist}
        className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all"
        style={{
          background: wishlisted ? 'rgba(244, 63, 94, 0.9)' : 'rgba(8, 11, 20, 0.7)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(42, 58, 82, 0.6)',
        }}
      >
        <Heart
          size={14}
          className={wishlisted ? 'text-white fill-white' : 'text-text-muted'}
        />
      </motion.button>

      {/* Image */}
      <div className="relative h-44 overflow-hidden bg-surface-2">
        {!imageLoaded && (
          <div className="absolute inset-0 skeleton" />
        )}
        <img
          src={item.images?.[0] || ''}
          alt={item.title}
          className={cn(
            'w-full h-full object-cover transition-all duration-500 group-hover:scale-105',
            imageLoaded || !item.images?.length ? 'opacity-100' : 'opacity-0'
          )}
          onLoad={() => setImageLoaded(true)}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category + Condition */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-text-dim font-body capitalize">{item.category}</span>
          <span className="text-text-dim">·</span>
          <span className={cn('badge border text-[10px]', getConditionColor(item.condition))}>
            {item.condition}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-display font-semibold text-sm text-text leading-tight mb-3 line-clamp-2 group-hover:text-primary-glow transition-colors">
          {item.title}
        </h3>

        {/* Price & Rent Badge */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex flex-col">
            <span className="font-display font-bold text-lg text-text">
              {formatPrice(item.buyPrice)}
            </span>
            {item.availableForRent && (
              <span className="text-[10px] text-accent font-bold uppercase tracking-wider">
                Rent from {formatPrice(item.rentPriceDaily)}/day
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-text-dim text-xs">
            <Eye size={12} />
            <span>{item.viewCount || 0}</span>
          </div>
        </div>

        {/* Seller + Location */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Star size={11} className="text-amber-400 fill-amber-400" />
              <span className="text-xs text-text-muted font-body">{item.seller?.rating || '0'}</span>
            </div>
            <span className="text-xs text-text-muted font-body truncate max-w-[80px]">
              {(item.seller?.name || 'Seller').split(' ')[0]}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-text-dim">
            <MapPin size={11} />
            <span className="truncate max-w-[80px]">{item.location || 'Campus'}</span>
          </div>
        </div>

        {/* Time */}
        <div className="text-[11px] text-text-dim mt-2">
          {formatTimeAgo(item.createdAt)}
        </div>
      </div>
    </motion.div>
  )
}
