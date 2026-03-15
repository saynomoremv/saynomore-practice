import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'x-application-name': 'saynomore-v4'
    }
  }
})

// Database helper functions
export const db = {
  // Products
  async getProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('name')
    if (error) throw error
    return data
  },

  async getProductById(id) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async createProduct(product) {
    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateProduct(id, updates) {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deleteProduct(id) {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // Variants
  async getVariants(productId = null) {
    let query = supabase
      .from('variants')
      .select('*, products(*)')
      .order('name')
    
    if (productId) {
      query = query.eq('product_id', productId)
    }
    
    const { data, error } = await query
    if (error) throw error
    return data
  },

  async createVariant(variant) {
    const { data, error } = await supabase
      .from('variants')
      .insert(variant)
      .select('*, products(*)')
      .single()
    if (error) throw error
    return data
  },

  async updateVariant(id, updates) {
    const { data, error } = await supabase
      .from('variants')
      .update(updates)
      .eq('id', id)
      .select('*, products(*)')
      .single()
    if (error) throw error
    return data
  },

  async deleteVariant(id) {
    const { error } = await supabase
      .from('variants')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // SKUs
  async getSKUs(variantId = null) {
    let query = supabase
      .from('skus')
      .select('*, variants(*, products(*))')
      .order('created_at', { ascending: false })
    
    if (variantId) {
      query = query.eq('variant_id', variantId)
    }
    
    const { data, error } = await query
    if (error) throw error
    return data
  },

  async createSKU(sku) {
    const { data, error } = await supabase
      .from('skus')
      .insert(sku)
      .select('*, variants(*, products(*))')
      .single()
    if (error) throw error
    return data
  },

  async updateSKU(id, updates) {
    const { data, error } = await supabase
      .from('skus')
      .update(updates)
      .eq('id', id)
      .select('*, variants(*, products(*))')
      .single()
    if (error) throw error
    return data
  },

  async deleteSKU(id) {
    const { error } = await supabase
      .from('skus')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // Godowns
  async getGodowns() {
    const { data, error } = await supabase
      .from('godowns')
      .select('*')
      .order('name')
    if (error) throw error
    return data
  },

  async createGodown(godown) {
    const { data, error } = await supabase
      .from('godowns')
      .insert(godown)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateGodown(id, updates) {
    const { data, error } = await supabase
      .from('godowns')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async setDefaultGodown(id) {
    // First unset all defaults
    await supabase
      .from('godowns')
      .update({ is_default: false })
      .neq('id', id)
    
    // Then set the new default
    const { data, error } = await supabase
      .from('godowns')
      .update({ is_default: true })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deleteGodown(id) {
    const { error } = await supabase
      .from('godowns')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // Competitors
  async getCompetitors() {
    const { data, error } = await supabase
      .from('competitors')
      .select('*')
      .order('name')
    if (error) throw error
    return data
  },

  async createCompetitor(competitor) {
    const { data, error } = await supabase
      .from('competitors')
      .insert(competitor)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateCompetitor(id, updates) {
    const { data, error } = await supabase
      .from('competitors')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deleteCompetitor(id) {
    const { error } = await supabase
      .from('competitors')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // Inventory
  async getInventory(godownId = null) {
    let query = supabase
      .from('inventory')
      .select('*, skus(*, variants(*, products(*))), godowns(*)')
      .order('updated_at', { ascending: false })
    
    if (godownId) {
      query = query.eq('godown_id', godownId)
    }
    
    const { data, error } = await query
    if (error) throw error
    return data
  },

  async updateInventory(skuId, godownId, quantity) {
    // This will be handled by triggers for stock movements
    // Direct inventory updates should go through stock_movements
    const { data, error } = await supabase
      .rpc('update_inventory', {
        p_sku_id: skuId,
        p_godown_id: godownId,
        p_quantity: quantity
      })
    if (error) throw error
    return data
  },

  // Stock Movements
  async getStockMovements(filters = {}) {
    let query = supabase
      .from('stock_movements')
      .select('*, skus(*, variants(*, products(*))), godowns(*)')
      .order('movement_date', { ascending: false })
    
    if (filters.skuId) query = query.eq('sku_id', filters.skuId)
    if (filters.godownId) query = query.eq('godown_id', filters.godownId)
    if (filters.type) query = query.eq('movement_type', filters.type)
    if (filters.startDate) query = query.gte('movement_date', filters.startDate)
    if (filters.endDate) query = query.lte('movement_date', filters.endDate)
    
    const { data, error } = await query
    if (error) throw error
    return data
  },

  async createStockMovement(movement) {
    const { data, error } = await supabase
      .from('stock_movements')
      .insert(movement)
      .select('*, skus(*, variants(*, products(*))), godowns(*)')
      .single()
    if (error) throw error
    return data
  },

  // Purchase Orders
  async getPurchaseOrders(filters = {}) {
    let query = supabase
      .from('purchase_orders')
      .select('*, purchase_order_items(*, skus(*, variants(*, products(*))))')
      .order('created_at', { ascending: false })
    
    if (filters.status) query = query.eq('status', filters.status)
    if (filters.startDate) query = query.gte('order_date', filters.startDate)
    if (filters.endDate) query = query.lte('order_date', filters.endDate)
    
    const { data, error } = await query
    if (error) throw error
    return data
  },

  async createPurchaseOrder(po) {
    const { data, error } = await supabase
      .from('purchase_orders')
      .insert(po)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updatePurchaseOrder(id, updates) {
    const { data, error } = await supabase
      .from('purchase_orders')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async addPurchaseOrderItem(item) {
    const { data, error } = await supabase
      .from('purchase_order_items')
      .insert(item)
      .select('*, skus(*, variants(*, products(*)))')
      .single()
    if (error) throw error
    return data
  },

  async updatePurchaseOrderItem(id, updates) {
    const { data, error } = await supabase
      .from('purchase_order_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deletePurchaseOrderItem(id) {
    const { error } = await supabase
      .from('purchase_order_items')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // Sales
  async getSales(filters = {}) {
    let query = supabase
      .from('sales')
      .select('*, customers(*), sales_items(*, skus(*, variants(*, products(*))))')
      .order('sale_date', { ascending: false })
    
    if (filters.customerId) query = query.eq('customer_id', filters.customerId)
    if (filters.startDate) query = query.gte('sale_date', filters.startDate)
    if (filters.endDate) query = query.lte('sale_date', filters.endDate)
    if (filters.paymentStatus) query = query.eq('payment_status', filters.paymentStatus)
    
    const { data, error } = await query
    if (error) throw error
    return data
  },

  async createSale(sale) {
    const { data, error } = await supabase
      .from('sales')
      .insert(sale)
      .select('*, customers(*)')
      .single()
    if (error) throw error
    return data
  },

  async updateSale(id, updates) {
    const { data, error } = await supabase
      .from('sales')
      .update(updates)
      .eq('id', id)
      .select('*, customers(*)')
      .single()
    if (error) throw error
    return data
  },

  async addSaleItem(item) {
    const { data, error } = await supabase
      .from('sales_items')
      .insert(item)
      .select('*, skus(*, variants(*, products(*)))')
      .single()
    if (error) throw error
    return data
  },

  // Customers
  async getCustomers() {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('name')
    if (error) throw error
    return data
  },

  async createCustomer(customer) {
    const { data, error } = await supabase
      .from('customers')
      .insert(customer)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateCustomer(id, updates) {
    const { data, error } = await supabase
      .from('customers')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  // Payments
  async getPayments(filters = {}) {
    let query = supabase
      .from('payments')
      .select('*, sales(*, customers(*)), customers(*)')
      .order('payment_date', { ascending: false })
    
    if (filters.customerId) query = query.eq('customer_id', filters.customerId)
    if (filters.saleId) query = query.eq('sale_id', filters.saleId)
    if (filters.startDate) query = query.gte('payment_date', filters.startDate)
    if (filters.endDate) query = query.lte('payment_date', filters.endDate)
    
    const { data, error } = await query
    if (error) throw error
    return data
  },

  async createPayment(payment) {
    const { data, error } = await supabase
      .from('payments')
      .insert(payment)
      .select('*, sales(*, customers(*)), customers(*)')
      .single()
    if (error) throw error
    return data
  },

  // Competitor Prices
  async getCompetitorPrices(filters = {}) {
    let query = supabase
      .from('competitor_prices')
      .select('*, skus(*, variants(*, products(*))), competitors(*)')
      .order('price_date', { ascending: false })
    
    if (filters.skuId) query = query.eq('sku_id', filters.skuId)
    if (filters.competitorId) query = query.eq('competitor_id', filters.competitorId)
    if (filters.startDate) query = query.gte('price_date', filters.startDate)
    if (filters.endDate) query = query.lte('price_date', filters.endDate)
    
    const { data, error } = await query
    if (error) throw error
    return data
  },

  async createCompetitorPrice(price) {
    const { data, error } = await supabase
      .from('competitor_prices')
      .insert(price)
      .select('*, skus(*, variants(*, products(*))), competitors(*)')
      .single()
    if (error) throw error
    return data
  },

  // Alerts
  async getAlerts(filters = {}) {
    let query = supabase
      .from('alerts')
      .select('*, skus(*, variants(*, products(*)))')
      .order('created_at', { ascending: false })
    
    if (filters.type) query = query.eq('alert_type', filters.type)
    if (filters.isRead !== undefined) query = query.eq('is_read', filters.isRead)
    if (filters.severity) query = query.eq('severity', filters.severity)
    
    const { data, error } = await query
    if (error) throw error
    return data
  },

  async markAlertRead(id) {
    const { data, error } = await supabase
      .from('alerts')
      .update({ is_read: true })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async dismissAlert(id) {
    const { error } = await supabase
      .from('alerts')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // Dashboard Analytics
  async getDashboardStats() {
    const { data, error } = await supabase
      .rpc('get_dashboard_stats')
    if (error) throw error
    return data
  },

  // Reports
  async getInventoryReport() {
    const { data, error } = await supabase
      .rpc('get_inventory_report')
    if (error) throw error
    return data
  },

  async getSalesReport(startDate, endDate) {
    const { data, error } = await supabase
      .rpc('get_sales_report', {
        p_start_date: startDate,
        p_end_date: endDate
      })
    if (error) throw error
    return data
  },

  async getProfitLossStatement(startDate, endDate) {
    const { data, error } = await supabase
      .rpc('get_profit_loss_statement', {
        p_start_date: startDate,
        p_end_date: endDate
      })
    if (error) throw error
    return data
  },

  async getAgingReport() {
    const { data, error } = await supabase
      .rpc('get_aging_report')
    if (error) throw error
    return data
  },

  async getSlowMovingStock(days = 90) {
    const { data, error } = await supabase
      .rpc('get_slow_moving_stock', {
        p_days: days
      })
    if (error) throw error
    return data
  }
}
