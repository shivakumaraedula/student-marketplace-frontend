import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Heart, Share2, MapPin, Eye, Star, MessageCircle,
  Shield, Tag, ChevronLeft, ChevronRight, User, Calendar, Loader2
} from 'lucide-react'
import { itemsAPI, reviewsAPI, wishlistAPI } from '../lib/api'
import { formatPrice, formatTimeAgo, getConditionColor, getInitials, getAvatarGradient, cn } from '../lib/utils'
import toast from 'react-hot-toast'

export default function ItemDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [reviews, setReviews] = useState([])
  const [relatedItems, setRelatedItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentImage, setCurrentImage] = useState(0)
  const [wishlisted, setWishlisted] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [mode, setMode] = useState('buy') // 'buy' or 'rent'
  const [rentDays, setRentDays] = useState(1)
  const [rentType, setRentType] = useState('daily') // 'daily', 'weekly', 'monthly'

  useEffect(() => {
    if (id) fetchItemData()
  }, [id])

  const fetchItemData = async () => {
    try {
      setLoading(true)
      const itemRes = await itemsAPI.getById(id)
      const itemData = itemRes.data
      setItem(itemData)
      
      // Fetch reviews for this seller
      if (itemData.seller?.id) {
        try {
          const reviewsRes = await reviewsAPI.getBySeller(itemData.seller.id)
          setReviews(reviewsRes.data.content || [])
        } catch (err) {
          console.error('Failed to fetch reviews:', err)
        }
      }

      // Fetch related items
      try {
        const relatedRes = await itemsAPI.getAll({ category: itemData.category, size: 4 })
        setRelatedItems((relatedRes.data.content || []).filter(i => i.id !== parseInt(id)))
      } catch (err) {
        console.error('Failed to fetch related items:', err)
      }

      // Check wishlist only if logged in
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const wishlistRes = await wishlistAPI.getAll()
          const isWishlisted = (wishlistRes.data || []).some(i => i.id === parseInt(id))
          setWishlisted(isWishlisted)
        } catch (err) {
          console.error('Failed to fetch wishlist:', err)
          // Don't toast error here, just skip setting wishlisted
        }
      }

    } catch (err) {
      console.error('Failed to fetch item details:', err)
      toast.error('Failed to load item details')
    } finally {
      setLoading(false)
    }
  }

  const toggleWishlist = async () => {
    try {
      if (wishlisted) {
        await wishlistAPI.remove(id)
        toast.success('Removed from wishlist')
      } else {
        await wishlistAPI.add(id)
        toast.success('Added to wishlist')
      }
      setWishlisted(!wishlisted)
    } catch (err) {
      toast.error('Action failed')
    }
  }

  const handleMouseMove = (e) => {
    if (!zoomed) return
    const rect = e.currentTarget.getBoundingClientRect()
    setMousePos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    })
  }  

  const calculateRentPrice = () => {
    if (!item) return 0
    if (rentType === 'daily') return item.rentPriceDaily * rentDays
    if (rentType === 'weekly') return item.rentPriceWeekly * Math.ceil(rentDays / 7)
    if (rentType === 'monthly') return item.rentPriceMonthly * Math.ceil(rentDays / 30)
    return 0
  }

  const handleBuy = async () => {
    try {
      await itemsAPI.buy(id)
      toast.success('Purchase successful!')
      fetchItemData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Purchase failed')
    }
  }

  const handleRent = async () => {
    try {
      await itemsAPI.rent(id, rentDays)
      toast.success(`Rented for ${rentDays} days!`)
      fetchItemData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rental failed')
    }
  }
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-primary-glow" />
        <p className="text-text-muted font-display text-sm">Loading details...</p>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="text-6xl">😕</div>
        <h2 className="font-display font-bold text-2xl text-text">Item not found</h2>
        <button onClick={() => navigate('/')} className="btn-primary px-6 py-2">Back to Home</button>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      {/* Back */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-text-muted hover:text-text transition-colors mb-6 group"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        <span className="font-body text-sm">Back to listings</span>
      </motion.button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Image gallery */}
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          {/* Main image */}
          <div
            className="relative rounded-2xl overflow-hidden mb-3 cursor-zoom-in"
            style={{ background: 'rgba(13,17,23,0.9)', border: '1px solid rgba(30,45,64,0.8)', aspectRatio: '4/3' }}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setZoomed(true)}
            onMouseLeave={() => setZoomed(false)}
          >
            {item.images?.length > 0 ? (
              <img
                src={item.images[currentImage]}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-200"
                style={zoomed ? {
                  transform: 'scale(1.8)',
                  transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                } : {}}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-text-dim gap-2">
                <Image size={40} />
                <span className="text-xs">No image provided</span>
              </div>
            )}
            {item.featured && (
              <div className="absolute top-3 left-3">
                <span className="badge text-amber-400 bg-amber-400/10 border border-amber-400/20">⭐ Featured</span>
              </div>
            )}
            {item.images?.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentImage((p) => (p > 0 ? p - 1 : item.images.length - 1))}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(8,11,20,0.8)', backdropFilter: 'blur(8px)' }}
                >
                  <ChevronLeft size={16} className="text-text" />
                </button>
                <button
                  onClick={() => setCurrentImage((p) => (p < item.images.length - 1 ? p + 1 : 0))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(8,11,20,0.8)', backdropFilter: 'blur(8px)' }}
                >
                  <ChevronRight size={16} className="text-text" />
                </button>
              </>
            )}
          </div>
          {/* Thumbnails */}
          {item.images?.length > 1 && (
            <div className="flex gap-2">
              {item.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentImage(i)}
                  className="w-16 h-16 rounded-xl overflow-hidden transition-all"
                  style={{ border: `2px solid ${i === currentImage ? 'rgba(59,130,246,0.6)' : 'rgba(30,45,64,0.6)'}` }}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex flex-col gap-4"
        >
          {/* Title + actions */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-text-dim font-body capitalize">{item.category}</span>
                <span className={cn('badge border text-xs', getConditionColor(item.condition))}>{item.condition}</span>
              </div>
              <h1 className="font-display font-bold text-2xl text-text leading-tight">{item.title}</h1>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleWishlist}
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
                style={{
                  background: wishlisted ? 'rgba(244,63,94,0.15)' : 'rgba(22,27,39,0.8)',
                  border: `1px solid ${wishlisted ? 'rgba(244,63,94,0.4)' : 'rgba(42,58,82,0.8)'}`,
                }}
              >
                <Heart size={18} className={wishlisted ? 'text-rose-400 fill-rose-400' : 'text-text-muted'} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success('Link copied!')
                }}
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
                style={{ background: 'rgba(22,27,39,0.8)', border: '1px solid rgba(42,58,82,0.8)' }}
              >
                <Share2 size={18} className="text-text-muted" />
              </motion.button>
            </div>
          </div>

          {/* Price & Mode Selector */}
          <div className="flex flex-col gap-4">
            <div className="flex p-1 rounded-xl bg-surface-2 border border-border w-fit">
              {item.availableForSale && (
                <button 
                  onClick={() => setMode('buy')}
                  className={cn('px-4 py-2 rounded-lg text-sm font-display font-semibold transition-all', 
                    mode === 'buy' ? 'bg-primary text-white shadow-glow-sm' : 'text-text-muted hover:text-text')}
                >
                  Buy
                </button>
              )}
              {item.availableForRent && (
                <button 
                  onClick={() => setMode('rent')}
                  className={cn('px-4 py-2 rounded-lg text-sm font-display font-semibold transition-all', 
                    mode === 'rent' ? 'bg-accent text-white shadow-glow-accent' : 'text-text-muted hover:text-text')}
                >
                  Rent
                </button>
              )}
            </div>

            <div className="flex items-center gap-4">
              <span className="font-display font-bold text-3xl text-text">
                {mode === 'buy' ? formatPrice(item.buyPrice) : formatPrice(calculateRentPrice())}
              </span>
              {mode === 'rent' && (
                <span className="text-text-muted text-sm font-body">for {rentDays} days</span>
              )}
              <div className="flex items-center gap-3 text-sm text-text-dim ml-auto">
                <span className="flex items-center gap-1"><Eye size={14} /> {item.viewCount || 0} views</span>
                <span className="flex items-center gap-1"><Heart size={14} /> {item.wishlistCount || 0} saved</span>
              </div>
            </div>

            {mode === 'rent' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }}
                className="flex flex-col gap-3 p-4 rounded-xl bg-surface-2 border border-border"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-display font-medium text-text">Duration (days)</span>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setRentDays(Math.max(1, rentDays - 1))}
                      className="w-8 h-8 rounded-lg bg-surface-3 border border-border flex items-center justify-center text-text hover:border-primary transition-colors"
                    >-</button>
                    <span className="w-8 text-center font-display font-bold text-text">{rentDays}</span>
                    <button 
                      onClick={() => setRentDays(rentDays + 1)}
                      className="w-8 h-8 rounded-lg bg-surface-3 border border-border flex items-center justify-center text-text hover:border-primary transition-colors"
                    >+</button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Daily', val: 'daily', price: item.rentPriceDaily },
                    { label: 'Weekly', val: 'weekly', price: item.rentPriceWeekly },
                    { label: 'Monthly', val: 'monthly', price: item.rentPriceMonthly },
                  ].map(t => (
                    t.price && (
                      <button 
                        key={t.val}
                        onClick={() => {
                          setRentType(t.val)
                          if (t.val === 'weekly' && rentDays < 7) setRentDays(7)
                          if (t.val === 'monthly' && rentDays < 30) setRentDays(30)
                        }}
                        className={cn('flex flex-col items-center py-2 rounded-lg border transition-all',
                          rentType === t.val ? 'border-primary bg-primary/10' : 'border-border bg-surface-3 hover:border-border-2')}
                      >
                        <span className="text-[10px] uppercase tracking-wider text-text-dim font-bold">{t.label}</span>
                        <span className="text-xs font-display font-bold text-text">{formatPrice(t.price)}</span>
                      </button>
                    )
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Description */}
          <div className="rounded-xl p-4" style={{ background: 'rgba(22,27,39,0.6)', border: '1px solid rgba(42,58,82,0.4)' }}>
            <h3 className="font-display font-semibold text-sm text-text mb-2">Description</h3>
            <p className="text-text-muted font-body text-sm leading-relaxed">{item.description}</p>
          </div>

          {/* Meta info */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl p-3 flex items-center gap-3" style={{ background: 'rgba(22,27,39,0.6)', border: '1px solid rgba(42,58,82,0.4)' }}>
              <MapPin size={16} className="text-primary-glow flex-shrink-0" />
              <div>
                <div className="text-[11px] text-text-dim font-body">Location</div>
                <div className="text-sm text-text font-body">{item.location}</div>
              </div>
            </div>
            <div className="rounded-xl p-3 flex items-center gap-3" style={{ background: 'rgba(22,27,39,0.6)', border: '1px solid rgba(42,58,82,0.4)' }}>
              <Calendar size={16} className="text-accent-2 flex-shrink-0" />
              <div>
                <div className="text-[11px] text-text-dim font-body">Posted</div>
                <div className="text-sm text-text font-body">{formatTimeAgo(item.createdAt)}</div>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {item.tags?.map((tag) => (
              <span key={tag} className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-body text-text-muted"
                style={{ background: 'rgba(22,27,39,0.8)', border: '1px solid rgba(42,58,82,0.4)' }}>
                <Tag size={10} /> {tag}
              </span>
            ))}
          </div>

          {/* Seller */}
          <div className="rounded-xl p-4" style={{ background: 'rgba(22,27,39,0.6)', border: '1px solid rgba(42,58,82,0.4)' }}>
            <h3 className="font-display font-semibold text-sm text-text mb-3">Seller</h3>
            <div className="flex items-center gap-3">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-display font-bold bg-gradient-to-br flex-shrink-0', getAvatarGradient(item.seller?.name || 'User'))}>
                {getInitials(item.seller?.name || 'U')}
              </div>
              <div className="flex-1">
                <div className="font-display font-semibold text-sm text-text">{item.seller?.name}</div>
                <div className="text-xs text-text-muted">{item.seller?.university}</div>
              </div>
              <div className="flex items-center gap-1">
                <Star size={14} className="text-amber-400 fill-amber-400" />
                <span className="text-sm font-display font-semibold text-text">{item.seller?.rating?.toFixed(1) || '0.0'}</span>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={mode === 'buy' ? handleBuy : handleRent}
                disabled={item.status === 'SOLD'}
                className={cn('flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-display font-semibold text-sm text-white', 
                  item.status === 'SOLD' ? 'opacity-50 cursor-not-allowed grayscale' : '')}
                style={{ 
                  background: mode === 'buy' ? 'linear-gradient(135deg,#3B82F6,#8B5CF6)' : 'linear-gradient(135deg,#8B5CF6,#D946EF)',
                  boxShadow: mode === 'buy' ? '0 0 20px rgba(59,130,246,0.3)' : '0 0 20px rgba(139,92,246,0.3)' 
                }}
              >
                {item.status === 'SOLD' ? 'Sold Out' : (mode === 'buy' ? 'Buy Now' : 'Rent Now')}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(`/chat/${item.seller?.id}?item=${item.id}`)}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-display font-semibold text-sm text-text transition-all"
                style={{ background: 'rgba(22,27,39,0.8)', border: '1px solid rgba(42,58,82,0.8)' }}
              >
                <MessageCircle size={16} /> Chat Seller
              </motion.button>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(`/chat/admin?issue=item_${item.id}`)}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl font-display font-medium text-xs text-text-muted hover:text-text transition-all"
              style={{ background: 'rgba(22,27,39,0.4)', border: '1px solid rgba(42,58,82,0.4)' }}
            >
              <Shield size={14} className="text-primary-glow" /> Contact Support (Admin)
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Reviews */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-10">
        <h2 className="font-display font-bold text-xl text-text mb-4">Seller Reviews</h2>
        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reviews.map((review, i) => (
              <motion.div key={review.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }}
                className="card p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-display font-bold bg-gradient-to-br flex-shrink-0', getAvatarGradient(review.reviewerName || 'User'))}>
                    {getInitials(review.reviewerName || 'U')}
                  </div>
                  <div>
                    <div className="font-display font-semibold text-sm text-text">{review.reviewerName}</div>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={11} className={s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-text-dim'} />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-text-muted text-sm font-body leading-relaxed">{review.comment}</p>
                <div className="text-xs text-text-dim mt-2">{formatTimeAgo(review.createdAt)}</div>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-text-dim text-sm italic py-4">No reviews yet for this seller.</p>
        )}
      </motion.div>

      {/* Related items */}
      {relatedItems.length > 0 && (
        <div>
          <h2 className="font-display font-bold text-xl text-text mb-4">Similar Listings</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedItems.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card cursor-pointer group"
                onClick={() => navigate(`/item/${item.id}`)}
              >
                <div className="h-32 overflow-hidden rounded-t-2xl">
                  <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-3">
                  <div className="font-display font-semibold text-sm text-text truncate mb-1">{item.title}</div>
                  <div className="font-display font-bold text-base text-text">{formatPrice(item.buyPrice)}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
