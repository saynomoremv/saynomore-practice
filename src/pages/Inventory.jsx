import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { 
  Plus, 
  Search, 
  Filter, 
  Package, 
  Edit, 
  Trash2,
  AlertTriangle 
} from 'lucide-react'
import { db } from '../lib/supabase'
import { formatNumber, formatCurrency, handleError } from '../lib/utils'
import { useApp } from '../contexts/AppContext'
import PageHeader from '../components/layout/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'

const Inventory = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { godowns, defaultGodown } = useApp()
  
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGodown, setSelectedGodown] = useState(defaultGodown?.id || '')
  const [filterLowStock, setFilterLowStock] = useState(searchParams.get('filter') === 'low-stock')
  const [showFilters, setShowFilters] = useState(false)
  
  useEffect(() => {
    loadInventory()
  }, [selectedGodown])
  
  const loadInventory = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await db.getInventory(selectedGodown || null)
      setInventory(data || [])
      
    } catch (err) {
      setError(handleError(err, 'loadInventory'))
    } finally {
      setLoading(false)
    }
  }
  
  const filteredInventory = inventory.filter(item => {
    // Search filter
    const searchLower = searchTerm.toLowerCase()
    const productName = item.skus?.variants?.products?.name?.toLowerCase() || ''
    const variantName = item.skus?.variants?.name?.toLowerCase() || ''
    const size = item.skus?.size?.toLowerCase() || ''
    const packaging = item.skus?.packaging_type?.toLowerCase() || ''
    
    const matchesSearch = !searchTerm || 
      productName.includes(searchLower) ||
      variantName.includes(searchLower) ||
      size.includes(searchLower) ||
      packaging.includes(searchLower)
    
    // Low stock filter
    const isLowStock = item.quantity <= item.reorder_level
    const matchesLowStock = !filterLowStock || isLowStock
    
    return matchesSearch && matchesLowStock
  })
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Inventory" 
        subtitle={`${filteredInventory.length} items`}
        action={
          <button
            onClick={() => navigate('/inventory/add')}
            className="btn btn-primary btn-sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Stock
          </button>
        }
      />
      
      <div className="page-content">
        {/* Search and Filters */}
        <div className="mb-4 space-y-3">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          
          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn btn-secondary btn-sm flex-shrink-0"
            >
              <Filter className="w-4 h-4 mr-1" />
              Filters
            </button>
            
            <button
              onClick={() => setFilterLowStock(!filterLowStock)}
              className={`btn btn-sm flex-shrink-0 ${
                filterLowStock ? 'btn-danger' : 'btn-secondary'
              }`}
            >
              <AlertTriangle className="w-4 h-4 mr-1" />
              Low Stock
            </button>
            
            {/* Godown Filter */}
            {godowns.length > 1 && (
              <select
                value={selectedGodown}
                onChange={(e) => setSelectedGodown(e.target.value)}
                className="select text-sm py-1.5 flex-shrink-0"
              >
                <option value="">All Godowns</option>
                {godowns.map(g => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
        
        {/* Inventory List */}
        {loading ? (
          <LoadingSpinner text="Loading inventory..." />
        ) : error ? (
          <EmptyState
            icon={AlertTriangle}
            title="Error loading inventory"
            description={error}
            action={
              <button onClick={loadInventory} className="btn btn-primary">
                Try Again
              </button>
            }
          />
        ) : filteredInventory.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No inventory found"
            description={searchTerm ? "Try adjusting your search" : "Start adding products to inventory"}
            action={
              <button
                onClick={() => navigate('/inventory/add')}
                className="btn btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Stock
              </button>
            }
          />
        ) : (
          <div className="space-y-2">
            {filteredInventory.map((item) => {
              const sku = item.skus
              const variant = sku?.variants
              const product = variant?.products
              const isLowStock = item.quantity <= item.reorder_level
              
              return (
                <div
                  key={item.id}
                  className={`card p-4 ${isLowStock ? 'border-l-4 border-red-500' : ''}`}
                  onClick={() => navigate(`/inventory/${item.id}`)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {product?.name || 'Unknown Product'}
                      </h3>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {variant?.name || ''} 
                        {product?.product_type === 'diapers' && sku?.size && ` - ${sku.size}`}
                        {product?.product_type === 'detergent' && sku?.packaging_type && ` - ${sku.packaging_type}`}
                        {sku?.volume && ` ${sku.volume}ml`}
                      </p>
                      
                      <div className="flex items-center gap-3 mt-2">
                        <div>
                          <p className="text-xs text-gray-500">Stock</p>
                          <p className={`text-sm font-semibold ${
                            isLowStock ? 'text-red-600' : 'text-gray-900'
                          }`}>
                            {formatNumber(item.quantity)} units
                          </p>
                        </div>
                        
                        <div>
                          <p className="text-xs text-gray-500">Value</p>
                          <p className="text-sm font-semibold text-gray-900">
                            {formatCurrency(item.quantity * (sku?.cost_price || 0))}
                          </p>
                        </div>
                        
                        {item.godowns && (
                          <div>
                            <p className="text-xs text-gray-500">Location</p>
                            <p className="text-sm font-medium text-gray-700">
                              {item.godowns.name}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      {isLowStock && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-red-600">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Below reorder level ({formatNumber(item.reorder_level)})</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-shrink-0 ml-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/inventory/${item.id}/edit`)
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      
      {/* Filters Modal */}
      <Modal
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        title="Filter Inventory"
      >
        <div className="space-y-4">
          <div>
            <label className="label">Godown</label>
            <select
              value={selectedGodown}
              onChange={(e) => setSelectedGodown(e.target.value)}
              className="select"
            >
              <option value="">All Godowns</option>
              {godowns.map(g => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="lowStockFilter"
              checked={filterLowStock}
              onChange={(e) => setFilterLowStock(e.target.checked)}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="lowStockFilter" className="text-sm text-gray-700">
              Show only low stock items
            </label>
          </div>
        </div>
        
        <div className="mt-6 flex gap-2">
          <button
            onClick={() => {
              setSelectedGodown('')
              setFilterLowStock(false)
              setShowFilters(false)
            }}
            className="btn btn-secondary flex-1"
          >
            Reset
          </button>
          <button
            onClick={() => setShowFilters(false)}
            className="btn btn-primary flex-1"
          >
            Apply
          </button>
        </div>
      </Modal>
    </div>
  )
}

export default Inventory
