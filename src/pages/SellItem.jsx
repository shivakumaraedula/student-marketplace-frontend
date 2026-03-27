import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, X, Plus, Image, DollarSign, Tag, MapPin, FileText, ArrowRight, CheckCircle } from 'lucide-react'
import { categories } from '../lib/mockData'
import { cn } from '../lib/utils'
import toast from 'react-hot-toast'
import { itemsAPI } from '../lib/api'

export default function SellItem() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [images, setImages] = useState([])
  const [dragOver, setDragOver] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    title: '', 
    buyPrice: '', 
    rentPriceDaily: '', 
    rentPriceWeekly: '', 
    rentPriceMonthly: '',
    category: '', 
    condition: '', 
    description: '', 
    location: '', 
    tags: '',
    availableForSale: true,
    availableForRent: false,
  })

  const handleFiles = (files) => {
    const newImages = Array.from(files).slice(0, 6 - images.length).map((file) => ({
      id: Date.now() + Math.random(),
      url: URL.createObjectURL(file), // Local blob URL
      file: file,
      name: file.name,
    }))
    setImages((prev) => [...prev, ...newImages])
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFiles(e.dataTransfer.files)
  }

  const removeImage = (id) => setImages((prev) => prev.filter((img) => img.id !== id))

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result)
      reader.onerror = (error) => reject(error)
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) { toast.error('Please enter a title'); return }
    if (!form.category) { toast.error('Please select a category'); return }
    if (!form.buyPrice || isNaN(parseFloat(form.buyPrice))) { toast.error('Please enter a valid buy price'); return }
    
    setSubmitting(true)
    try {
      // Convert images to Base64 if any uploaded
      const base64Images = images.length > 0
        ? await Promise.all(images.map(img => fileToBase64(img.file)))
        : []

      // Normalize condition value
      const conditionMap = {
        'New': 'NEW', 'Like New': 'LIKE_NEW', 'Good': 'GOOD',
        'Fair': 'FAIR', 'Poor': 'POOR'
      }
      const conditionVal = conditionMap[form.condition] || (form.condition ? form.condition.toUpperCase().replace(/\s+/g, '_') : 'GOOD')

      const payload = {
        title: form.title,
        description: form.description,
        buyPrice: parseFloat(form.buyPrice),
        rentPriceDaily: form.availableForRent && form.rentPriceDaily ? parseFloat(form.rentPriceDaily) : null,
        rentPriceWeekly: form.availableForRent && form.rentPriceWeekly ? parseFloat(form.rentPriceWeekly) : null,
        rentPriceMonthly: form.availableForRent && form.rentPriceMonthly ? parseFloat(form.rentPriceMonthly) : null,
        availableForSale: form.availableForSale,
        availableForRent: form.availableForRent,
        category: form.category,
        condition: conditionVal,
        location: form.location,
        images: base64Images,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(t => t) : [],
      }

      const res = await itemsAPI.create(payload)
      setSubmitted(true)
      toast.success('Item listed successfully! 🎉')
      setTimeout(() => navigate(`/item/${res.data.id}`), 1500)
    } catch (err) {
      console.error('Failed to list item:', err)
      const msg = err.response?.data?.message || err.response?.data || 'Failed to list item'
      toast.error(typeof msg === 'string' ? msg : 'Failed to list item')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
            className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ background: 'rgba(16,185,129,0.15)', border: '2px solid rgba(16,185,129,0.4)' }}
          >
            <CheckCircle size={40} className="text-emerald-400" />
          </motion.div>
          <h2 className="font-display font-bold text-2xl text-text mb-2">Item Listed!</h2>
          <p className="text-text-muted font-body">Your item is now live on the marketplace.</p>
          <p className="text-text-dim text-sm mt-2">Redirecting to dashboard...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-[900px] mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="font-display font-bold text-2xl text-text mb-1">List an Item</h1>
        <p className="text-text-muted font-body text-sm">Fill in the details to post your item on the marketplace.</p>
      </motion.div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left - Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="card p-5 sticky top-6">
              <h2 className="font-display font-semibold text-sm text-text mb-4 flex items-center gap-2">
                <Image size={16} className="text-primary-glow" /> Photos
                <span className="text-text-dim font-body font-normal">({images.length}/6)</span>
              </h2>

              {/* Upload zone */}
              {images.length < 6 && (
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`upload-zone p-8 flex flex-col items-center justify-center cursor-pointer mb-4 text-center ${dragOver ? 'drag-over' : ''}`}
                >
                  <motion.div
                    animate={dragOver ? { scale: 1.1 } : { scale: 1 }}
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                    style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}
                  >
                    <Upload size={22} className="text-primary-glow" />
                  </motion.div>
                  <p className="text-sm font-display font-semibold text-text mb-1">
                    {dragOver ? 'Drop images here' : 'Upload Images'}
                  </p>
                  <p className="text-xs text-text-muted font-body">Drag & drop or click to select</p>
                  <p className="text-xs text-text-dim mt-1">PNG, JPG up to 10MB</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleFiles(e.target.files)}
                    className="hidden"
                  />
                </div>
              )}

              {/* Image previews */}
              <AnimatePresence>
                <div className="grid grid-cols-3 gap-2">
                  {images.map((img, i) => (
                    <motion.div
                      key={img.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="relative aspect-square rounded-xl overflow-hidden group"
                      style={{ border: i === 0 ? '2px solid rgba(59,130,246,0.5)' : '1px solid rgba(42,58,82,0.6)' }}
                    >
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                      {i === 0 && (
                        <div className="absolute bottom-1 left-1">
                          <span className="text-[9px] font-display font-bold px-1.5 py-0.5 rounded text-white" style={{ background: 'rgba(59,130,246,0.9)' }}>
                            Cover
                          </span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(img.id)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ background: 'rgba(244,63,94,0.9)' }}
                      >
                        <X size={10} className="text-white" />
                      </button>
                    </motion.div>
                  ))}
                  {images.length < 6 && images.length > 0 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl flex items-center justify-center transition-all"
                      style={{ background: 'rgba(22,27,39,0.6)', border: '2px dashed rgba(42,58,82,0.6)' }}
                    >
                      <Plus size={20} className="text-text-muted" />
                    </button>
                  )}
                </div>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Right - Form fields */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="lg:col-span-3 space-y-5"
          >
            {/* Title */}
            <div className="card p-5">
              <h2 className="font-display font-semibold text-sm text-text mb-4 flex items-center gap-2">
                <FileText size={16} className="text-accent-2" /> Item Details
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Title *</label>
                  <input
                    type="text"
                    placeholder="What are you selling?"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                    maxLength={100}
                    className="input-field"
                  />
                  <div className="text-xs text-text-dim mt-1 text-right">{form.title.length}/100</div>
                </div>

                <div>
                  <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Description *</label>
                  <textarea
                    placeholder="Describe your item in detail..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    required
                    rows={4}
                    maxLength={500}
                    className="input-field resize-none"
                  />
                  <div className="text-xs text-text-dim mt-1 text-right">{form.description.length}/500</div>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <h2 className="font-display font-semibold text-sm text-text mb-4 flex items-center gap-2">
                <DollarSign size={16} className="text-emerald-400" /> Pricing & Mode
              </h2>
              
              <div className="flex gap-4 mb-6">
                <button 
                  type="button"
                  onClick={() => setForm({ ...form, availableForSale: !form.availableForSale })}
                  className={cn('flex-1 py-3 rounded-xl border font-display font-semibold text-xs transition-all',
                    form.availableForSale ? 'border-primary bg-primary/10 text-primary-glow' : 'border-border bg-surface-3 text-text-dim')}
                >
                  Available for Sale
                </button>
                <button 
                  type="button"
                  onClick={() => setForm({ ...form, availableForRent: !form.availableForRent })}
                  className={cn('flex-1 py-3 rounded-xl border font-display font-semibold text-xs transition-all',
                    form.availableForRent ? 'border-accent bg-accent/10 text-accent-2' : 'border-border bg-surface-3 text-text-dim')}
                >
                  Available for Rent
                </button>
              </div>

              <div className="space-y-4">
                {form.availableForSale && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                    <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Buy Price (INR) *</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim font-bold text-sm">₹</span>
                      <input
                        type="number"
                        placeholder="0.00"
                        value={form.buyPrice}
                        onChange={(e) => setForm({ ...form, buyPrice: e.target.value })}
                        required={form.availableForSale}
                        min="0"
                        step="0.01"
                        className="input-field pl-9"
                      />
                    </div>
                  </motion.div>
                )}

                {form.availableForRent && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Daily</label>
                      <input
                        type="number"
                        placeholder="0.00"
                        value={form.rentPriceDaily}
                        onChange={(e) => setForm({ ...form, rentPriceDaily: e.target.value })}
                        required={form.availableForRent}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Weekly</label>
                      <input
                        type="number"
                        placeholder="0.00"
                        value={form.rentPriceWeekly}
                        onChange={(e) => setForm({ ...form, rentPriceWeekly: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Monthly</label>
                      <input
                        type="number"
                        placeholder="0.00"
                        value={form.rentPriceMonthly}
                        onChange={(e) => setForm({ ...form, rentPriceMonthly: e.target.value })}
                        className="input-field"
                      />
                    </div>
                  </motion.div>
                )}

                <div>
                  <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Condition *</label>
                  <select
                    value={form.condition}
                    onChange={(e) => setForm({ ...form, condition: e.target.value })}
                    required
                    className="input-field cursor-pointer"
                  >
                    <option value="">Select condition</option>
                    {['Like New', 'Excellent', 'Good', 'Fair', 'Poor'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Category *</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {categories.filter((c) => c.id !== 'all').map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setForm({ ...form, category: cat.id })}
                      className="flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-display font-semibold transition-all"
                      style={{
                        background: form.category === cat.id ? 'rgba(59,130,246,0.15)' : 'rgba(22,27,39,0.6)',
                        border: `1px solid ${form.category === cat.id ? 'rgba(59,130,246,0.4)' : 'rgba(42,58,82,0.4)'}`,
                        color: form.category === cat.id ? '#60A5FA' : '#7A8BA0',
                      }}
                    >
                      <span className="text-lg">{cat.icon}</span>
                      <span className="truncate w-full text-center">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Location + Tags */}
            <div className="card p-5">
              <h2 className="font-display font-semibold text-sm text-text mb-4 flex items-center gap-2">
                <MapPin size={16} className="text-cyan" /> Location & Tags
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Pickup Location *</label>
                  <div className="relative">
                    <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim" />
                    <input
                      type="text"
                      placeholder="e.g. Campus Library, Dorm Block A"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      required
                      className="input-field pl-9"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-display font-semibold text-text-muted uppercase tracking-wider mb-2">Tags</label>
                  <div className="relative">
                    <Tag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-dim" />
                    <input
                      type="text"
                      placeholder="e.g. apple, laptop, macbook (comma separated)"
                      value={form.tags}
                      onChange={(e) => setForm({ ...form, tags: e.target.value })}
                      className="input-field pl-9"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={{ scale: submitting ? 1 : 1.01 }}
              whileTap={{ scale: submitting ? 1 : 0.99 }}
              className="w-full py-4 rounded-xl font-display font-bold text-base text-white flex items-center justify-center gap-2"
              style={{
                background: submitting ? 'rgba(59,130,246,0.4)' : 'linear-gradient(135deg,#3B82F6,#8B5CF6)',
                boxShadow: submitting ? 'none' : '0 0 30px rgba(59,130,246,0.3)',
              }}
            >
              {submitting ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                  Publishing...
                </>
              ) : (
                <>Post Item <ArrowRight size={18} /></>
              )}
            </motion.button>
          </motion.div>
        </div>
      </form>
    </div>
  )
}
