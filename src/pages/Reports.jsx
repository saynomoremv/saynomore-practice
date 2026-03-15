import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  FileText, 
  TrendingUp, 
  Package, 
  DollarSign, 
  Clock, 
  Users,
  AlertTriangle,
  ChevronRight 
} from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'

const Reports = () => {
  const navigate = useNavigate()
  
  const reports = [
    {
      id: 'profit-loss',
      title: 'Profit & Loss Statement',
      description: 'Comprehensive P&L with revenue, COGS, and margins',
      icon: DollarSign,
      color: 'bg-green-100 text-green-600',
      path: '/reports/profit-loss'
    },
    {
      id: 'inventory-valuation',
      title: 'Inventory Valuation',
      description: 'Stock value by product, variant, and godown',
      icon: Package,
      color: 'bg-blue-100 text-blue-600',
      path: '/reports/inventory'
    },
    {
      id: 'sales-analysis',
      title: 'Sales Analysis',
      description: 'Sales trends by product, customer, and period',
      icon: TrendingUp,
      color: 'bg-purple-100 text-purple-600',
      path: '/reports/sales'
    },
    {
      id: 'aging-report',
      title: 'Accounts Receivable Aging',
      description: 'Outstanding payments by aging bucket (30/60/90/90+)',
      icon: Clock,
      color: 'bg-orange-100 text-orange-600',
      path: '/reports/aging'
    },
    {
      id: 'slow-moving',
      title: 'Slow Moving Stock',
      description: 'Products with no movement in 90+ days',
      icon: AlertTriangle,
      color: 'bg-red-100 text-red-600',
      path: '/reports/slow-moving'
    },
    {
      id: 'customer-analysis',
      title: 'Customer Analysis',
      description: 'Top customers by revenue and purchase frequency',
      icon: Users,
      color: 'bg-indigo-100 text-indigo-600',
      path: '/reports/customer-analysis'
    },
    {
      id: 'margin-analysis',
      title: 'Margin Analysis',
      description: 'Gross margins by product and SKU',
      icon: FileText,
      color: 'bg-teal-100 text-teal-600',
      path: '/reports/margin-analysis'
    }
  ]
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Business Reports" 
        subtitle="Intelligence and analytics"
      />
      
      <div className="page-content">
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="card p-4 cursor-pointer hover:shadow-ios-lg transition-shadow active:scale-98"
              onClick={() => navigate(report.path)}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${report.color} flex items-center justify-center flex-shrink-0`}>
                  <report.icon className="w-6 h-6" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {report.title}
                  </h3>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {report.description}
                  </p>
                </div>
                
                <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>
        
        {/* Quick Filters */}
        <div className="mt-6 card p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Common Date Ranges</h3>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn btn-secondary btn-sm">This Month</button>
            <button className="btn btn-secondary btn-sm">Last Month</button>
            <button className="btn btn-secondary btn-sm">This Quarter</button>
            <button className="btn btn-secondary btn-sm">This Year</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Reports
