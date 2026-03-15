import React, { useState, useEffect } from 'react'
import { Download, DollarSign } from 'lucide-react'
import { db } from '../lib/supabase'
import { formatCurrency, formatDate, calculateDaysOverdue, getAgingBucket, downloadCSV } from '../lib/utils'
import PageHeader from '../components/layout/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'

const AccountsReceivable = () => {
  const [data, setData] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    loadData()
  }, [])
  
  const loadData = async () => {
    try {
      setLoading(true)
      const result = await db.getAgingReport()
      setData(result || [])
      
      // Calculate summary
      const total = result?.reduce((sum, item) => sum + (item.outstanding_amount || 0), 0) || 0
      const current = result?.filter(item => getAgingBucket(item.due_date) === 'current')
        .reduce((sum, item) => sum + item.outstanding_amount, 0) || 0
      const bucket_1_30 = result?.filter(item => getAgingBucket(item.due_date) === '1-30')
        .reduce((sum, item) => sum + item.outstanding_amount, 0) || 0
      const bucket_31_60 = result?.filter(item => getAgingBucket(item.due_date) === '31-60')
        .reduce((sum, item) => sum + item.outstanding_amount, 0) || 0
      const bucket_61_90 = result?.filter(item => getAgingBucket(item.due_date) === '61-90')
        .reduce((sum, item) => sum + item.outstanding_amount, 0) || 0
      const bucket_90_plus = result?.filter(item => getAgingBucket(item.due_date) === '90+')
        .reduce((sum, item) => sum + item.outstanding_amount, 0) || 0
      
      setSummary({
        total,
        current,
        bucket_1_30,
        bucket_31_60,
        bucket_61_90,
        bucket_90_plus
      })
      
    } catch (err) {
      console.error('Error loading AR aging:', err)
    } finally {
      setLoading(false)
    }
  }
  
  const handleExport = () => {
    downloadCSV(data, `ar-aging-${new Date().toISOString().split('T')[0]}.csv`)
  }
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Accounts Receivable" 
        subtitle="Aging report"
        backButton
        action={
          <button onClick={handleExport} className="btn btn-secondary btn-sm">
            <Download className="w-4 h-4" />
          </button>
        }
      />
      
      <div className="page-content">
        {loading ? (
          <LoadingSpinner text="Loading AR aging..." />
        ) : (
          <>
            {/* Summary Cards */}
            {summary && (
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="card p-3">
                  <p className="text-xs text-gray-600 mb-1">Total Outstanding</p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(summary.total)}
                  </p>
                </div>
                
                <div className="card p-3">
                  <p className="text-xs text-gray-600 mb-1">Current</p>
                  <p className="text-lg font-bold text-green-600">
                    {formatCurrency(summary.current)}
                  </p>
                </div>
                
                <div className="card p-3">
                  <p className="text-xs text-gray-600 mb-1">1-30 Days</p>
                  <p className="text-lg font-bold text-yellow-600">
                    {formatCurrency(summary.bucket_1_30)}
                  </p>
                </div>
                
                <div className="card p-3">
                  <p className="text-xs text-gray-600 mb-1">90+ Days</p>
                  <p className="text-lg font-bold text-red-600">
                    {formatCurrency(summary.bucket_90_plus)}
                  </p>
                </div>
              </div>
            )}
            
            {/* Detailed List */}
            {data.length === 0 ? (
              <EmptyState
                icon={DollarSign}
                title="No outstanding receivables"
                description="All payments are up to date"
              />
            ) : (
              <div className="space-y-2">
                {data.map((item) => {
                  const daysOverdue = calculateDaysOverdue(item.due_date)
                  const agingBucket = getAgingBucket(item.due_date)
                  
                  const bucketColor = {
                    current: 'border-green-500 bg-green-50',
                    '1-30': 'border-yellow-500 bg-yellow-50',
                    '31-60': 'border-orange-500 bg-orange-50',
                    '61-90': 'border-red-500 bg-red-50',
                    '90+': 'border-red-600 bg-red-100'
                  }
                  
                  return (
                    <div
                      key={item.id}
                      className={`card p-4 border-l-4 ${bucketColor[agingBucket] || ''}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="text-sm font-semibold text-gray-900">
                            {item.customer_name}
                          </h3>
                          <p className="text-xs text-gray-600">
                            Invoice: {item.invoice_number}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-gray-900">
                            {formatCurrency(item.outstanding_amount)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs">
                        <div className="text-gray-600">
                          <span>Due: {formatDate(item.due_date)}</span>
                        </div>
                        <div className={`font-semibold ${
                          daysOverdue > 0 ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {daysOverdue > 0 ? `${daysOverdue} days overdue` : 'Current'}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default AccountsReceivable
