import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { db } from '../lib/supabase'
import { formatCurrency, formatDate, getPaymentStatusColor } from '../lib/utils'
import PageHeader from '../components/layout/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'

const Sales = () => {
  const navigate = useNavigate()
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  
  useEffect(() => {
    loadSales()
  }, [])
  
  const loadSales = async () => {
    try {
      setLoading(true)
      const data = await db.getSales()
      setSales(data || [])
    } catch (err) {
      console.error('Error loading sales:', err)
    } finally {
      setLoading(false)
    }
  }
  
  const filteredSales = sales.filter(sale => {
    const searchLower = searchTerm.toLowerCase()
    const customerName = sale.customers?.name?.toLowerCase() || ''
    const invoiceNumber = sale.invoice_number?.toLowerCase() || ''
    return customerName.includes(searchLower) || invoiceNumber.includes(searchLower)
  })
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Sales" 
        subtitle={`${filteredSales.length} transactions`}
        action={
          <button onClick={() => navigate('/sales/new')} className="btn btn-primary btn-sm">
            <Plus className="w-4 h-4 mr-1" />
            New Sale
          </button>
        }
      />
      
      <div className="page-content">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search sales..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10"
          />
        </div>
        
        {loading ? (
          <LoadingSpinner text="Loading sales..." />
        ) : filteredSales.length === 0 ? (
          <EmptyState
            title="No sales found"
            description="Start recording sales to see them here"
            action={
              <button onClick={() => navigate('/sales/new')} className="btn btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                Record Sale
              </button>
            }
          />
        ) : (
          <div className="space-y-2">
            {filteredSales.map((sale) => (
              <div
                key={sale.id}
                className="card p-4"
                onClick={() => navigate(`/sales/${sale.id}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {sale.customers?.name || 'Walk-in Customer'}
                    </h3>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {sale.invoice_number} • {formatDate(sale.sale_date)}
                    </p>
                    <p className="text-sm font-semibold text-gray-900 mt-2">
                      {formatCurrency(sale.total_amount)}
                    </p>
                  </div>
                  <span className={`badge ${getPaymentStatusColor(sale.payment_status)}`}>
                    {sale.payment_status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Sales
