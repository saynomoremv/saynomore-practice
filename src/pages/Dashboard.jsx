import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Package, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp,
  Users,
  AlertTriangle,
  Clock,
  ArrowRight
} from 'lucide-react'
import { db } from '../lib/supabase'
import { formatCurrency, formatNumber, handleError } from '../lib/utils'
import PageHeader from '../components/layout/PageHeader'
import StatCard from '../components/ui/StatCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import { useApp } from '../contexts/AppContext'

const Dashboard = () => {
  const navigate = useNavigate()
  const { alerts } = useApp()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [recentSales, setRecentSales] = useState([])
  const [lowStockItems, setLowStockItems] = useState([])
  
  useEffect(() => {
    loadDashboardData()
  }, [])
  
  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Load dashboard stats
      const statsData = await db.getDashboardStats()
      setStats(statsData)
      
      // Load recent sales
      const salesData = await db.getSales({ 
        limit: 5 
      })
      setRecentSales(salesData || [])
      
      // Load low stock items
      const inventoryData = await db.getInventory()
      const lowStock = (inventoryData || [])
        .filter(item => item.quantity <= item.reorder_level)
        .slice(0, 5)
      setLowStockItems(lowStock)
      
    } catch (err) {
      setError(handleError(err, 'loadDashboardData'))
    } finally {
      setLoading(false)
    }
  }
  
  if (loading) {
    return (
      <div className="page-container">
        <PageHeader title="Dashboard" />
        <LoadingSpinner text="Loading dashboard..." />
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="page-container">
        <PageHeader title="Dashboard" />
        <div className="page-content">
          <EmptyState
            icon={AlertTriangle}
            title="Error loading dashboard"
            description={error}
            action={
              <button onClick={loadDashboardData} className="btn btn-primary">
                Try Again
              </button>
            }
          />
        </div>
      </div>
    )
  }
  
  const criticalAlerts = alerts.filter(a => a.severity === 'critical').slice(0, 3)
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Dashboard" 
        subtitle="Business overview"
      />
      
      <div className="page-content space-y-6">
        {/* Key Metrics */}
        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Key Metrics</h2>
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              label="Total Inventory Value"
              value={formatCurrency(stats?.total_inventory_value || 0)}
              icon={Package}
              onClick={() => navigate('/inventory')}
            />
            <StatCard
              label="Monthly Sales"
              value={formatCurrency(stats?.monthly_sales || 0)}
              change="+12.5%"
              changeType="positive"
              icon={ShoppingCart}
              onClick={() => navigate('/sales')}
            />
            <StatCard
              label="Outstanding AR"
              value={formatCurrency(stats?.outstanding_ar || 0)}
              icon={DollarSign}
              onClick={() => navigate('/accounts-receivable')}
            />
            <StatCard
              label="Active Customers"
              value={formatNumber(stats?.active_customers || 0)}
              icon={Users}
              onClick={() => navigate('/customers')}
            />
          </div>
        </section>
        
        {/* Critical Alerts */}
        {criticalAlerts.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-700">Critical Alerts</h2>
              <button
                onClick={() => navigate('/alerts')}
                className="text-sm text-primary-600 font-medium flex items-center gap-1"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {criticalAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="card-compact p-3 border-l-4 border-red-500"
                  onClick={() => navigate('/alerts')}
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {alert.title}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {alert.message}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        
        {/* Low Stock Items */}
        {lowStockItems.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-700">Low Stock Alert</h2>
              <button
                onClick={() => navigate('/inventory?filter=low-stock')}
                className="text-sm text-primary-600 font-medium flex items-center gap-1"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="card space-y-3 p-3">
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {item.skus?.variants?.products?.name || 'Unknown'}
                    </p>
                    <p className="text-xs text-gray-600">
                      {item.skus?.variants?.name || ''} - {item.skus?.size || item.skus?.packaging_type || ''}
                    </p>
                  </div>
                  <div className="flex-shrink-0 text-right ml-4">
                    <p className="text-sm font-semibold text-red-600">
                      {formatNumber(item.quantity)} units
                    </p>
                    <p className="text-xs text-gray-500">
                      Min: {formatNumber(item.reorder_level)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        
        {/* Recent Sales */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700">Recent Sales</h2>
            <button
              onClick={() => navigate('/sales')}
              className="text-sm text-primary-600 font-medium flex items-center gap-1"
            >
              View All
              <ArrowRight className="w-4 h-4" />
              </button>
          </div>
          {recentSales.length > 0 ? (
            <div className="card space-y-3 p-3">
              {recentSales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                  onClick={() => navigate(`/sales/${sale.id}`)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {sale.customers?.name || 'Walk-in Customer'}
                    </p>
                    <p className="text-xs text-gray-600">
                      {new Date(sale.sale_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex-shrink-0 text-right ml-4">
                    <p className="text-sm font-semibold text-gray-900">
                      {formatCurrency(sale.total_amount)}
                    </p>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      sale.payment_status === 'paid' ? 'bg-green-100 text-green-800' :
                      sale.payment_status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {sale.payment_status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-8">
              <EmptyState
                icon={ShoppingCart}
                title="No recent sales"
                description="Start recording sales to see them here"
                action={
                  <button
                    onClick={() => navigate('/sales/new')}
                    className="btn btn-primary btn-sm"
                  >
                    Record Sale
                  </button>
                }
              />
            </div>
          )}
        </section>
        
        {/* Quick Actions */}
        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/sales/new')}
              className="card p-4 text-left hover:shadow-ios-lg transition-shadow active:scale-95"
            >
              <ShoppingCart className="w-6 h-6 text-primary-600 mb-2" />
              <p className="text-sm font-medium text-gray-900">New Sale</p>
              <p className="text-xs text-gray-600 mt-1">Record a sale</p>
            </button>
            
            <button
              onClick={() => navigate('/purchase-orders/new')}
              className="card p-4 text-left hover:shadow-ios-lg transition-shadow active:scale-95"
            >
              <Package className="w-6 h-6 text-primary-600 mb-2" />
              <p className="text-sm font-medium text-gray-900">New PO</p>
              <p className="text-xs text-gray-600 mt-1">Create purchase order</p>
            </button>
            
            <button
              onClick={() => navigate('/inventory')}
              className="card p-4 text-left hover:shadow-ios-lg transition-shadow active:scale-95"
            >
              <TrendingUp className="w-6 h-6 text-primary-600 mb-2" />
              <p className="text-sm font-medium text-gray-900">Stock Check</p>
              <p className="text-xs text-gray-600 mt-1">View inventory</p>
            </button>
            
            <button
              onClick={() => navigate('/reports')}
              className="card p-4 text-left hover:shadow-ios-lg transition-shadow active:scale-95"
            >
              <Clock className="w-6 h-6 text-primary-600 mb-2" />
              <p className="text-sm font-medium text-gray-900">Reports</p>
              <p className="text-xs text-gray-600 mt-1">Business insights</p>
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
