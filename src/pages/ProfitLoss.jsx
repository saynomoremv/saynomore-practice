import React, { useState, useEffect } from 'react'
import { Download, Calendar } from 'lucide-react'
import { db } from '../lib/supabase'
import { formatCurrency, formatDate, downloadCSV, handleError } from '../lib/utils'
import PageHeader from '../components/layout/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { startOfMonth, endOfMonth, format } from 'date-fns'

const ProfitLoss = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'))
  
  useEffect(() => {
    loadData()
  }, [startDate, endDate])
  
  const loadData = async () => {
    try {
      setLoading(true)
      const result = await db.getProfitLossStatement(startDate, endDate)
      setData(result)
    } catch (err) {
      console.error('Error loading P&L:', err)
    } finally {
      setLoading(false)
    }
  }
  
  const handleExport = () => {
    if (!data) return
    
    const exportData = [
      { category: 'Revenue', amount: data.total_revenue },
      { category: 'Cost of Goods Sold', amount: data.total_cogs },
      { category: 'Gross Profit', amount: data.gross_profit },
      { category: 'Gross Margin %', amount: data.gross_margin_percent },
      { category: 'Operating Expenses', amount: data.operating_expenses || 0 },
      { category: 'Net Profit', amount: data.net_profit }
    ]
    
    downloadCSV(exportData, `profit-loss-${startDate}-to-${endDate}.csv`)
  }
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Profit & Loss" 
        subtitle={`${formatDate(startDate)} - ${formatDate(endDate)}`}
        backButton
        backTo="/reports"
        action={
          <button onClick={handleExport} className="btn btn-secondary btn-sm">
            <Download className="w-4 h-4" />
          </button>
        }
      />
      
      <div className="page-content">
        {/* Date Range Selector */}
        <div className="card p-4 mb-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Date Range
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">From</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="label">To</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input"
              />
            </div>
          </div>
        </div>
        
        {loading ? (
          <LoadingSpinner text="Generating P&L..." />
        ) : !data ? (
          <div className="card p-8 text-center">
            <p className="text-gray-600">No data available for selected period</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Revenue */}
            <div className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-900">Revenue</h3>
                <span className="text-lg font-bold text-green-600">
                  {formatCurrency(data.total_revenue || 0)}
                </span>
              </div>
              <div className="text-xs text-gray-600">
                Total sales for the period
              </div>
            </div>
            
            {/* Cost of Goods Sold */}
            <div className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-900">Cost of Goods Sold</h3>
                <span className="text-lg font-bold text-red-600">
                  {formatCurrency(data.total_cogs || 0)}
                </span>
              </div>
              <div className="text-xs text-gray-600">
                Direct costs of products sold
              </div>
            </div>
            
            {/* Gross Profit */}
            <div className="card p-4 bg-blue-50 border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-900">Gross Profit</h3>
                <span className="text-lg font-bold text-blue-600">
                  {formatCurrency(data.gross_profit || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Gross Margin</span>
                <span className="font-semibold text-blue-600">
                  {(data.gross_margin_percent || 0).toFixed(1)}%
                </span>
              </div>
            </div>
            
            {/* Net Profit */}
            <div className="card p-4 bg-green-50 border-green-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-900">Net Profit</h3>
                <span className="text-xl font-bold text-green-600">
                  {formatCurrency(data.net_profit || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Net Margin</span>
                <span className="font-semibold text-green-600">
                  {(data.net_margin_percent || 0).toFixed(1)}%
                </span>
              </div>
            </div>
            
            {/* Breakdown */}
            <div className="card p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">Total Sales</span>
                  <span className="font-medium">{data.total_sales_count || 0} transactions</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">Average Order Value</span>
                  <span className="font-medium">
                    {formatCurrency((data.total_revenue || 0) / (data.total_sales_count || 1))}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-gray-600">Units Sold</span>
                  <span className="font-medium">{data.total_units_sold || 0}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProfitLoss
