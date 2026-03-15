import { format, parseISO, differenceInDays, addDays } from 'date-fns'

// Date formatting
export const formatDate = (date, formatStr = 'dd MMM yyyy') => {
  if (!date) return ''
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return format(dateObj, formatStr)
}

export const formatDateTime = (date) => {
  return formatDate(date, 'dd MMM yyyy HH:mm')
}

export const formatCurrency = (amount, currency = 'MVR') => {
  if (amount === null || amount === undefined) return ''
  
  const formatted = new Intl.NumberFormat('en-MV', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
  
  return `${currency} ${formatted}`
}

export const formatNumber = (number, decimals = 0) => {
  if (number === null || number === undefined) return ''
  return new Intl.NumberFormat('en-MV', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(number)
}

export const formatPercent = (value, decimals = 1) => {
  if (value === null || value === undefined) return ''
  return `${formatNumber(value, decimals)}%`
}

// Validation
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export const validatePhone = (phone) => {
  // Maldives phone format: 7/9 digits
  const re = /^[0-9]{7,9}$/
  return re.test(phone.replace(/[\s-]/g, ''))
}

export const validatePositiveNumber = (value) => {
  const num = parseFloat(value)
  return !isNaN(num) && num > 0
}

export const validateNonNegativeNumber = (value) => {
  const num = parseFloat(value)
  return !isNaN(num) && num >= 0
}

export const validateFutureDate = (date) => {
  if (!date) return false
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return dateObj > new Date()
}

export const validateExchangeRate = (rate) => {
  const num = parseFloat(rate)
  return !isNaN(num) && num > 0 && num < 100 // Reasonable IDR to MVR range
}

// Business logic calculations
export const calculateGST = (amount, gstPercent) => {
  if (!gstPercent) return 0
  return (amount * gstPercent) / 100
}

export const calculateTotalWithGST = (amount, gstPercent) => {
  return amount + calculateGST(amount, gstPercent)
}

export const calculateGSTBreakdown = (totalWithGST, gstPercent) => {
  const baseAmount = totalWithGST / (1 + gstPercent / 100)
  const gstAmount = totalWithGST - baseAmount
  return { baseAmount, gstAmount }
}

export const calculateMargin = (sellingPrice, costPrice) => {
  if (!costPrice || costPrice === 0) return 0
  return ((sellingPrice - costPrice) / costPrice) * 100
}

export const calculateMarkup = (sellingPrice, costPrice) => {
  if (!costPrice || costPrice === 0) return 0
  return ((sellingPrice - costPrice) / costPrice) * 100
}

export const calculateDaysOverdue = (dueDate) => {
  if (!dueDate) return 0
  const dateObj = typeof dueDate === 'string' ? parseISO(dueDate) : dueDate
  const days = differenceInDays(new Date(), dateObj)
  return Math.max(0, days)
}

export const getAgingBucket = (dueDate) => {
  const daysOverdue = calculateDaysOverdue(dueDate)
  
  if (daysOverdue === 0) return 'current'
  if (daysOverdue <= 30) return '1-30'
  if (daysOverdue <= 60) return '31-60'
  if (daysOverdue <= 90) return '61-90'
  return '90+'
}

export const calculatePaymentDueDate = (saleDate, creditDays = 0) => {
  const dateObj = typeof saleDate === 'string' ? parseISO(saleDate) : saleDate
  return addDays(dateObj, creditDays)
}

// Product type helpers
export const PRODUCT_TYPES = {
  DIAPERS: 'diapers',
  DETERGENT: 'detergent'
}

export const DIAPER_SIZES = ['NB', 'S', 'M', 'L', 'XL', 'XXL']
export const PACKAGING_TYPES = ['Pouch', 'Bottle', 'Sachet', 'Box']

export const getProductTypeFields = (productType) => {
  if (productType === PRODUCT_TYPES.DIAPERS) {
    return {
      size: true,
      unitsPerPack: true,
      packsPerCarton: true,
      packagingType: false,
      volume: false,
      unitsPerCarton: false
    }
  } else if (productType === PRODUCT_TYPES.DETERGENT) {
    return {
      size: false,
      unitsPerPack: false,
      packsPerCarton: false,
      packagingType: true,
      volume: true,
      unitsPerCarton: true
    }
  }
  return {}
}

export const getContextualPlaceholders = (productName, productType, field) => {
  const lowerName = productName?.toLowerCase() || ''
  
  // Mamypoko diapers
  if (lowerName.includes('mamypoko') && productType === PRODUCT_TYPES.DIAPERS) {
    const placeholders = {
      variant: 'Xtra Kering',
      size: 'M',
      unitsPerPack: '52',
      packsPerCarton: '4'
    }
    return placeholders[field] || ''
  }
  
  // SoSoft detergent
  if (lowerName.includes('sosoft') && productType === PRODUCT_TYPES.DETERGENT) {
    const placeholders = {
      variant: 'Floral Berries',
      packagingType: 'Pouch',
      volume: '800',
      unitsPerCarton: '12'
    }
    return placeholders[field] || ''
  }
  
  // Generic placeholders
  const genericPlaceholders = {
    variant: 'Premium',
    size: 'L',
    unitsPerPack: '48',
    packsPerCarton: '4',
    packagingType: 'Pouch',
    volume: '1000',
    unitsPerCarton: '12'
  }
  
  return genericPlaceholders[field] || ''
}

// Alert severity helpers
export const ALERT_SEVERITY = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low'
}

export const ALERT_TYPES = {
  LOW_STOCK: 'low_stock',
  OVERDUE_ETA: 'overdue_eta',
  SLOW_MOVING: 'slow_moving',
  OVERDUE_PAYMENT: 'overdue_payment',
  NEGATIVE_INVENTORY: 'negative_inventory'
}

export const getSeverityColor = (severity) => {
  const colors = {
    critical: 'bg-red-100 text-red-800 border-red-300',
    high: 'bg-orange-100 text-orange-800 border-orange-300',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    low: 'bg-blue-100 text-blue-800 border-blue-300'
  }
  return colors[severity] || colors.medium
}

export const getSeverityIcon = (severity) => {
  const icons = {
    critical: '🔴',
    high: '🟠',
    medium: '🟡',
    low: '🔵'
  }
  return icons[severity] || icons.medium
}

// Status helpers
export const PAYMENT_STATUS = {
  PAID: 'paid',
  PARTIAL: 'partial',
  UNPAID: 'unpaid',
  OVERDUE: 'overdue'
}

export const PO_STATUS = {
  DRAFT: 'draft',
  CONFIRMED: 'confirmed',
  SHIPPED: 'shipped',
  IN_TRANSIT: 'in_transit',
  ARRIVED: 'arrived',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
}

export const getPaymentStatusColor = (status) => {
  const colors = {
    paid: 'bg-green-100 text-green-800',
    partial: 'bg-yellow-100 text-yellow-800',
    unpaid: 'bg-gray-100 text-gray-800',
    overdue: 'bg-red-100 text-red-800'
  }
  return colors[status] || colors.unpaid
}

export const getPOStatusColor = (status) => {
  const colors = {
    draft: 'bg-gray-100 text-gray-800',
    confirmed: 'bg-blue-100 text-blue-800',
    shipped: 'bg-purple-100 text-purple-800',
    in_transit: 'bg-indigo-100 text-indigo-800',
    arrived: 'bg-green-100 text-green-800',
    completed: 'bg-emerald-100 text-emerald-800',
    cancelled: 'bg-red-100 text-red-800'
  }
  return colors[status] || colors.draft
}

// Chart helpers
export const generateChartColors = (count) => {
  const baseColors = [
    '#0ea5e9', // primary-500
    '#22c55e', // success-500
    '#f59e0b', // warning-500
    '#ef4444', // danger-500
    '#8b5cf6', // purple-500
    '#ec4899', // pink-500
    '#14b8a6', // teal-500
    '#f97316', // orange-500
  ]
  
  if (count <= baseColors.length) {
    return baseColors.slice(0, count)
  }
  
  // Generate additional colors
  const colors = [...baseColors]
  while (colors.length < count) {
    const hue = (colors.length * 137.508) % 360 // Golden angle
    colors.push(`hsl(${hue}, 70%, 50%)`)
  }
  
  return colors
}

// Local storage helpers
export const storage = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch (error) {
      console.error('Error reading from localStorage:', error)
      return defaultValue
    }
  },
  
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error('Error writing to localStorage:', error)
    }
  },
  
  remove(key) {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('Error removing from localStorage:', error)
    }
  },
  
  clear() {
    try {
      localStorage.clear()
    } catch (error) {
      console.error('Error clearing localStorage:', error)
    }
  }
}

// Debounce helper
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Error handling
export const handleError = (error, context = '') => {
  console.error(`Error in ${context}:`, error)
  
  if (error.message) {
    return error.message
  }
  
  if (error.error_description) {
    return error.error_description
  }
  
  if (typeof error === 'string') {
    return error
  }
  
  return 'An unexpected error occurred. Please try again.'
}

// SKU generation
export const generateSKUCode = (product, variant, sku) => {
  const productCode = product.name.substring(0, 3).toUpperCase()
  const variantCode = variant.name.substring(0, 2).toUpperCase()
  
  if (product.product_type === PRODUCT_TYPES.DIAPERS) {
    return `${productCode}-${variantCode}-${sku.size}-${sku.units_per_pack}P`
  } else {
    return `${productCode}-${variantCode}-${sku.packaging_type?.substring(0, 3).toUpperCase()}-${sku.volume}ML`
  }
}

// Export helpers
export const downloadCSV = (data, filename) => {
  const csv = convertToCSV(data)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const convertToCSV = (data) => {
  if (!data || data.length === 0) return ''
  
  const headers = Object.keys(data[0])
  const csvRows = [headers.join(',')]
  
  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header]
      const escaped = ('' + value).replace(/"/g, '\\"')
      return `"${escaped}"`
    })
    csvRows.push(values.join(','))
  }
  
  return csvRows.join('\n')
}
