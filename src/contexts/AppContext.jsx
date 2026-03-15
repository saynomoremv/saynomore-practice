import React, { createContext, useContext, useState, useEffect } from 'react'
import { db } from '../lib/supabase'
import { handleError } from '../lib/utils'

const AppContext = createContext()

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}

export const AppProvider = ({ children }) => {
  // Master data
  const [products, setProducts] = useState([])
  const [variants, setVariants] = useState([])
  const [skus, setSKUs] = useState([])
  const [godowns, setGodowns] = useState([])
  const [customers, setCustomers] = useState([])
  const [competitors, setCompetitors] = useState([])
  
  // Loading states
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Alerts
  const [alerts, setAlerts] = useState([])
  const [unreadAlertsCount, setUnreadAlertsCount] = useState(0)
  
  // Settings
  const [defaultGodown, setDefaultGodown] = useState(null)
  
  // Load initial data
  useEffect(() => {
    loadInitialData()
  }, [])
  
  // Load alerts periodically
  useEffect(() => {
    loadAlerts()
    const interval = setInterval(loadAlerts, 60000) // Refresh every minute
    return () => clearInterval(interval)
  }, [])
  
  const loadInitialData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const [
        productsData,
        variantsData,
        skusData,
        godownsData,
        customersData,
        competitorsData
      ] = await Promise.all([
        db.getProducts(),
        db.getVariants(),
        db.getSKUs(),
        db.getGodowns(),
        db.getCustomers(),
        db.getCompetitors()
      ])
      
      setProducts(productsData || [])
      setVariants(variantsData || [])
      setSKUs(skusData || [])
      setGodowns(godownsData || [])
      setCustomers(customersData || [])
      setCompetitors(competitorsData || [])
      
      // Set default godown
      const defaultGd = godownsData?.find(g => g.is_default)
      setDefaultGodown(defaultGd || godownsData?.[0] || null)
      
    } catch (err) {
      setError(handleError(err, 'loadInitialData'))
      console.error('Error loading initial data:', err)
    } finally {
      setLoading(false)
    }
  }
  
  const loadAlerts = async () => {
    try {
      const alertsData = await db.getAlerts({ isRead: false })
      setAlerts(alertsData || [])
      setUnreadAlertsCount(alertsData?.length || 0)
    } catch (err) {
      console.error('Error loading alerts:', err)
    }
  }
  
  // Products
  const addProduct = async (product) => {
    const newProduct = await db.createProduct(product)
    setProducts(prev => [...prev, newProduct])
    return newProduct
  }
  
  const updateProduct = async (id, updates) => {
    const updated = await db.updateProduct(id, updates)
    setProducts(prev => prev.map(p => p.id === id ? updated : p))
    return updated
  }
  
  const removeProduct = async (id) => {
    await db.deleteProduct(id)
    setProducts(prev => prev.filter(p => p.id !== id))
  }
  
  // Variants
  const addVariant = async (variant) => {
    const newVariant = await db.createVariant(variant)
    setVariants(prev => [...prev, newVariant])
    return newVariant
  }
  
  const updateVariant = async (id, updates) => {
    const updated = await db.updateVariant(id, updates)
    setVariants(prev => prev.map(v => v.id === id ? updated : v))
    return updated
  }
  
  const removeVariant = async (id) => {
    await db.deleteVariant(id)
    setVariants(prev => prev.filter(v => v.id !== id))
  }
  
  // SKUs
  const addSKU = async (sku) => {
    const newSKU = await db.createSKU(sku)
    setSKUs(prev => [...prev, newSKU])
    return newSKU
  }
  
  const updateSKU = async (id, updates) => {
    const updated = await db.updateSKU(id, updates)
    setSKUs(prev => prev.map(s => s.id === id ? updated : s))
    return updated
  }
  
  const removeSKU = async (id) => {
    await db.deleteSKU(id)
    setSKUs(prev => prev.filter(s => s.id !== id))
  }
  
  // Godowns
  const addGodown = async (godown) => {
    const newGodown = await db.createGodown(godown)
    setGodowns(prev => [...prev, newGodown])
    return newGodown
  }
  
  const updateGodown = async (id, updates) => {
    const updated = await db.updateGodown(id, updates)
    setGodowns(prev => prev.map(g => g.id === id ? updated : g))
    return updated
  }
  
  const toggleDefaultGodown = async (id) => {
    const updated = await db.setDefaultGodown(id)
    setGodowns(prev => prev.map(g => ({
      ...g,
      is_default: g.id === id
    })))
    setDefaultGodown(updated)
    return updated
  }
  
  const removeGodown = async (id) => {
    await db.deleteGodown(id)
    setGodowns(prev => prev.filter(g => g.id !== id))
    if (defaultGodown?.id === id) {
      setDefaultGodown(godowns.find(g => g.id !== id) || null)
    }
  }
  
  // Customers
  const addCustomer = async (customer) => {
    const newCustomer = await db.createCustomer(customer)
    setCustomers(prev => [...prev, newCustomer])
    return newCustomer
  }
  
  const updateCustomer = async (id, updates) => {
    const updated = await db.updateCustomer(id, updates)
    setCustomers(prev => prev.map(c => c.id === id ? updated : c))
    return updated
  }
  
  // Competitors
  const addCompetitor = async (competitor) => {
    const newCompetitor = await db.createCompetitor(competitor)
    setCompetitors(prev => [...prev, newCompetitor])
    return newCompetitor
  }
  
  const updateCompetitor = async (id, updates) => {
    const updated = await db.updateCompetitor(id, updates)
    setCompetitors(prev => prev.map(c => c.id === id ? updated : c))
    return updated
  }
  
  const removeCompetitor = async (id) => {
    await db.deleteCompetitor(id)
    setCompetitors(prev => prev.filter(c => c.id !== id))
  }
  
  // Alerts
  const markAlertAsRead = async (id) => {
    await db.markAlertRead(id)
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, is_read: true } : a))
    setUnreadAlertsCount(prev => Math.max(0, prev - 1))
  }
  
  const dismissAlert = async (id) => {
    await db.dismissAlert(id)
    setAlerts(prev => prev.filter(a => a.id !== id))
    const alert = alerts.find(a => a.id === id)
    if (alert && !alert.is_read) {
      setUnreadAlertsCount(prev => Math.max(0, prev - 1))
    }
  }
  
  const refreshAlerts = () => {
    loadAlerts()
  }
  
  // Helper getters
  const getProductById = (id) => products.find(p => p.id === id)
  const getVariantById = (id) => variants.find(v => v.id === id)
  const getSKUById = (id) => skus.find(s => s.id === id)
  const getGodownById = (id) => godowns.find(g => g.id === id)
  const getCustomerById = (id) => customers.find(c => c.id === id)
  const getCompetitorById = (id) => competitors.find(c => c.id === id)
  
  const getVariantsByProduct = (productId) => {
    return variants.filter(v => v.product_id === productId)
  }
  
  const getSKUsByVariant = (variantId) => {
    return skus.filter(s => s.variant_id === variantId)
  }
  
  const value = {
    // Data
    products,
    variants,
    skus,
    godowns,
    customers,
    competitors,
    alerts,
    unreadAlertsCount,
    defaultGodown,
    
    // States
    loading,
    error,
    
    // Products
    addProduct,
    updateProduct,
    removeProduct,
    getProductById,
    
    // Variants
    addVariant,
    updateVariant,
    removeVariant,
    getVariantById,
    getVariantsByProduct,
    
    // SKUs
    addSKU,
    updateSKU,
    removeSKU,
    getSKUById,
    getSKUsByVariant,
    
    // Godowns
    addGodown,
    updateGodown,
    toggleDefaultGodown,
    removeGodown,
    getGodownById,
    
    // Customers
    addCustomer,
    updateCustomer,
    getCustomerById,
    
    // Competitors
    addCompetitor,
    updateCompetitor,
    removeCompetitor,
    getCompetitorById,
    
    // Alerts
    markAlertAsRead,
    dismissAlert,
    refreshAlerts,
    
    // Refresh
    refresh: loadInitialData
  }
  
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
