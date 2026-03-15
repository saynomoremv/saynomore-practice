import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/layout/PageHeader'
import Input from '../components/forms/Input'
import Select from '../components/forms/Select'

const PurchaseOrderForm = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    supplier_name: '',
    order_date: new Date().toISOString().split('T')[0],
    expected_arrival_date: '',
    total_amount: ''
  })
  
  return (
    <div className="page-container">
      <PageHeader title="New Purchase Order" backButton backTo="/purchase-orders" />
      
      <div className="page-content">
        <form className="card p-4">
          <Input
            label="Supplier Name"
            required
            value={formData.supplier_name}
            onChange={(e) => setFormData({ ...formData, supplier_name: e.target.value })}
            placeholder="e.g., PT Indonesia Exports"
          />
          
          <Input
            label="Order Date"
            type="date"
            required
            value={formData.order_date}
            onChange={(e) => setFormData({ ...formData, order_date: e.target.value })}
          />
          
          <Input
            label="Expected Arrival"
            type="date"
            value={formData.expected_arrival_date}
            onChange={(e) => setFormData({ ...formData, expected_arrival_date: e.target.value })}
          />
          
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              💡 Full PO workflow coming soon: Add line items, track shipment status, 
              auto-update inventory on arrival, and link to stock movements.
            </p>
          </div>
          
          <div className="flex gap-2 mt-6">
            <button
              type="button"
              onClick={() => navigate('/purchase-orders')}
              className="btn btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary flex-1"
              disabled
            >
              Create (Coming Soon)
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PurchaseOrderForm
