import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Package, Warehouse, Users, Building2, Settings as SettingsIcon, Info } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'

const Settings = () => {
  const navigate = useNavigate()
  
  const sections = [
    {
      title: 'Master Data',
      items: [
        { icon: Package, label: 'Products & SKUs', path: '/products', description: 'Manage products, variants, and SKUs' },
        { icon: Warehouse, label: 'Godowns', path: '/godowns', description: 'Warehouse locations' },
        { icon: Users, label: 'Customers', path: '/customers', description: 'Customer database' },
        { icon: Building2, label: 'Competitors', path: '/competitors', description: 'Competitor tracking' }
      ]
    }
  ]
  
  return (
    <div className="page-container">
      <PageHeader title="Settings" backButton />
      
      <div className="page-content space-y-6">
        {sections.map((section) => (
          <div key={section.title}>
            <h2 className="text-sm font-semibold text-gray-700 mb-3">{section.title}</h2>
            <div className="space-y-2">
              {section.items.map((item) => (
                <div
                  key={item.path}
                  className="card p-4 cursor-pointer hover:shadow-ios-lg transition-shadow active:scale-98"
                  onClick={() => navigate(item.path)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-gray-900">{item.label}</h3>
                      <p className="text-xs text-gray-600">{item.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        
        {/* App Info */}
        <div className="card p-4">
          <div className="flex items-center gap-3 mb-3">
            <Info className="w-5 h-5 text-gray-600" />
            <h3 className="text-sm font-semibold text-gray-900">App Information</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Version</span>
              <span className="font-medium text-gray-900">4.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Environment</span>
              <span className="font-medium text-gray-900">
                {import.meta.env.VITE_SUPABASE_URL.includes('jccpokfhwsjjexjpzcwp') ? 'Practice' : 'Production'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Build Date</span>
              <span className="font-medium text-gray-900">March 2026</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
