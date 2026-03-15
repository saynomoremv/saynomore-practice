import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle, X, Filter } from 'lucide-react'
import { db } from '../lib/supabase'
import { useApp } from '../contexts/AppContext'
import { formatDate, getSeverityColor, getSeverityIcon, handleError } from '../lib/utils'
import PageHeader from '../components/layout/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'

const Alerts = () => {
  const navigate = useNavigate()
  const { alerts, markAlertAsRead, dismissAlert, refreshAlerts } = useApp()
  const [filter, setFilter] = useState('all') // all, unread, critical
  const [loading, setLoading] = useState(false)
  
  useEffect(() => {
    refreshAlerts()
  }, [])
  
  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'unread') return !alert.is_read
    if (filter === 'critical') return alert.severity === 'critical'
    return true
  })
  
  const handleMarkRead = async (alertId) => {
    try {
      await markAlertAsRead(alertId)
    } catch (err) {
      console.error('Error marking alert as read:', err)
    }
  }
  
  const handleDismiss = async (alertId) => {
    try {
      await dismissAlert(alertId)
    } catch (err) {
      console.error('Error dismissing alert:', err)
    }
  }
  
  const handleAlertClick = (alert) => {
    // Mark as read
    if (!alert.is_read) {
      handleMarkRead(alert.id)
    }
    
    // Navigate based on alert type
    switch (alert.alert_type) {
      case 'low_stock':
        navigate('/inventory')
        break
      case 'overdue_eta':
        navigate('/purchase-orders')
        break
      case 'slow_moving':
        navigate('/reports/slow-moving')
        break
      case 'overdue_payment':
        navigate('/accounts-receivable')
        break
      default:
        break
    }
  }
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Alerts" 
        subtitle={`${filteredAlerts.length} alerts`}
      />
      
      <div className="page-content">
        {/* Filters */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto scrollbar-hide pb-2">
          <button
            onClick={() => setFilter('all')}
            className={`btn btn-sm flex-shrink-0 ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`btn btn-sm flex-shrink-0 ${filter === 'unread' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Unread
          </button>
          <button
            onClick={() => setFilter('critical')}
            className={`btn btn-sm flex-shrink-0 ${filter === 'critical' ? 'btn-danger' : 'btn-secondary'}`}
          >
            Critical
          </button>
        </div>
        
        {loading ? (
          <LoadingSpinner text="Loading alerts..." />
        ) : filteredAlerts.length === 0 ? (
          <EmptyState
            icon={CheckCircle}
            title={filter === 'all' ? 'No alerts' : `No ${filter} alerts`}
            description={filter === 'all' ? 'You\'re all caught up!' : 'Try adjusting your filter'}
          />
        ) : (
          <div className="space-y-2">
            {filteredAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`card p-4 ${!alert.is_read ? 'border-l-4 border-primary-500' : ''} ${getSeverityColor(alert.severity)}`}
                onClick={() => handleAlertClick(alert)}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl flex-shrink-0">
                    {getSeverityIcon(alert.severity)}
                  </span>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-gray-900">
                        {alert.title}
                      </h3>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDismiss(alert.id)
                        }}
                        className="p-1 hover:bg-black/5 rounded flex-shrink-0"
                      >
                        <X className="w-4 h-4 text-gray-500" />
                      </button>
                    </div>
                    
                    <p className="text-xs text-gray-700 mb-2">
                      {alert.message}
                    </p>
                    
                    <div className="flex items-center gap-3 text-xs text-gray-600">
                      <span>{formatDate(alert.created_at)}</span>
                      <span className="capitalize">{alert.severity}</span>
                      {!alert.is_read && (
                        <span className="text-primary-600 font-medium">New</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Alert Types Info */}
        <div className="mt-6 card p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Alert Types</h3>
          <div className="space-y-2 text-xs text-gray-600">
            <div className="flex items-start gap-2">
              <span>🔴</span>
              <div>
                <strong>Critical:</strong> Requires immediate attention (negative inventory, system errors)
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span>🟠</span>
              <div>
                <strong>High:</strong> Important but not urgent (low stock, overdue ETAs)
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span>🟡</span>
              <div>
                <strong>Medium:</strong> Worth reviewing (slow moving stock, payment due soon)
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span>🔵</span>
              <div>
                <strong>Low:</strong> Informational (stock received, payment confirmed)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Alerts
