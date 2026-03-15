import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Package } from 'lucide-react'
import { db } from '../lib/supabase'
import { formatCurrency, formatDate, getPOStatusColor, handleError } from '../lib/utils'
import PageHeader from '../components/layout/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'

const PurchaseOrders = () => {
  const navigate = useNavigate()
  const [pos, setPOs] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  
  useEffect(() => {
    loadPOs()
  }, [])
  
  const loadPOs = async () => {
    try {
      setLoading(true)
      const data = await db.getPurchaseOrders()
      setPOs(data || [])
    } catch (err) {
      console.error('Error loading POs:', err)
    } finally {
      setLoading(false)
    }
  }
  
  const filteredPOs = pos.filter(po => {
    const searchLower = searchTerm.toLowerCase()
    const poNumber = po.po_number?.toLowerCase() || ''
    const supplier = po.supplier_name?.toLowerCase() || ''
    
    const matchesSearch = !searchTerm || poNumber.includes(searchLower) || supplier.includes(searchLower)
    const matchesStatus = statusFilter === 'all' || po.status === statusFilter
    
    return matchesSearch && matchesStatus
  })
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Purchase Orders" 
        subtitle={`${filteredPOs.length} orders`}
        backButton
        action={
          <button onClick={() => navigate('/purchase-orders/new')} className="btn btn-primary btn-sm">
            <Plus className="w-4 h-4 mr-1" />
            New PO
          </button>
        }
      />
      
      <div className="page-content">
        <div className="mb-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search POs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
            {['all', 'draft', 'confirmed', 'shipped', 'in_transit', 'arrived', 'completed'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`btn btn-sm flex-shrink-0 capitalize ${
                  statusFilter === status ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                {status === 'all' ? 'All' : status.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
        
        {loading ? (
          <LoadingSpinner text="Loading purchase orders..." />
        ) : filteredPOs.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No purchase orders found"
            description={searchTerm || statusFilter !== 'all' ? "Try adjusting your filters" : "Start creating purchase orders"}
            action={
              <button onClick={() => navigate('/purchase-orders/new')} className="btn btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                New Purchase Order
              </button>
            }
          />
        ) : (
          <div className="space-y-2">
            {filteredPOs.map((po) => (
              <div
                key={po.id}
                className="card p-4"
                onClick={() => navigate(`/purchase-orders/${po.id}`)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {po.po_number}
                    </h3>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {po.supplier_name}
                    </p>
                  </div>
                  <span className={`badge ${getPOStatusColor(po.status)}`}>
                    {po.status.replace('_', ' ')}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="text-xs text-gray-600">Order Date</p>
                    <p className="font-medium text-gray-900">{formatDate(po.order_date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-600">Total</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(po.total_amount)}</p>
                  </div>
                </div>
                
                {po.expected_arrival_date && (
                  <div className="mt-2 text-xs text-gray-600">
                    ETA: {formatDate(po.expected_arrival_date)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default PurchaseOrders
