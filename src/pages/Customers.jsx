import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Edit, Phone, Mail } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import PageHeader from '../components/layout/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'

const Customers = () => {
  const navigate = useNavigate()
  const { customers, loading } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  
  const filteredCustomers = customers.filter(customer => {
    const searchLower = searchTerm.toLowerCase()
    const name = customer.name?.toLowerCase() || ''
    const phone = customer.phone?.toLowerCase() || ''
    const email = customer.email?.toLowerCase() || ''
    return name.includes(searchLower) || phone.includes(searchLower) || email.includes(searchLower)
  })
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Customers" 
        subtitle={`${filteredCustomers.length} customers`}
        backButton
        action={
          <button onClick={() => navigate('/customers/new')} className="btn btn-primary btn-sm">
            <Plus className="w-4 h-4 mr-1" />
            Add
          </button>
        }
      />
      
      <div className="page-content">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10"
          />
        </div>
        
        {loading ? (
          <LoadingSpinner text="Loading customers..." />
        ) : filteredCustomers.length === 0 ? (
          <EmptyState
            title="No customers found"
            description={searchTerm ? "Try adjusting your search" : "Start adding customers"}
            action={
              <button onClick={() => navigate('/customers/new')} className="btn btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                Add Customer
              </button>
            }
          />
        ) : (
          <div className="space-y-2">
            {filteredCustomers.map((customer) => (
              <div
                key={customer.id}
                className="card p-4"
                onClick={() => navigate(`/customers/${customer.id}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {customer.name}
                    </h3>
                    
                    {customer.phone && (
                      <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
                        <Phone className="w-3 h-3" />
                        <span>{customer.phone}</span>
                      </div>
                    )}
                    
                    {customer.email && (
                      <div className="flex items-center gap-1 text-xs text-gray-600 mt-0.5">
                        <Mail className="w-3 h-3" />
                        <span>{customer.email}</span>
                      </div>
                    )}
                    
                    {customer.credit_days > 0 && (
                      <div className="mt-2">
                        <span className="badge badge-primary text-xs">
                          {customer.credit_days} days credit
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate(`/customers/${customer.id}/edit`)
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <Edit className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Customers
