import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../contexts/AppContext'
import { validateEmail, validatePhone, handleError } from '../lib/utils'
import PageHeader from '../components/layout/PageHeader'
import Input from '../components/forms/Input'
import Textarea from '../components/forms/Textarea'

const CustomerForm = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { getCustomerById, addCustomer, updateCustomer } = useApp()
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    credit_days: '0'
  })
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  
  useEffect(() => {
    if (id) {
      const customer = getCustomerById(id)
      if (customer) {
        setFormData({
          name: customer.name,
          phone: customer.phone || '',
          email: customer.email || '',
          address: customer.address || '',
          credit_days: customer.credit_days?.toString() || '0'
        })
      }
    }
  }, [id])
  
  const validateForm = () => {
    const errors = {}
    
    if (!formData.name.trim()) {
      errors.name = 'Customer name is required'
    }
    
    if (formData.email && !validateEmail(formData.email)) {
      errors.email = 'Invalid email address'
    }
    
    if (formData.phone && !validatePhone(formData.phone)) {
      errors.phone = 'Invalid phone number'
    }
    
    if (formData.credit_days && (isNaN(formData.credit_days) || parseInt(formData.credit_days) < 0)) {
      errors.credit_days = 'Credit days must be a positive number'
    }
    
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    try {
      setSubmitting(true)
      
      const customerData = {
        name: formData.name.trim(),
        phone: formData.phone.trim() || null,
        email: formData.email.trim() || null,
        address: formData.address.trim() || null,
        credit_days: parseInt(formData.credit_days) || 0
      }
      
      if (id) {
        await updateCustomer(id, customerData)
      } else {
        await addCustomer(customerData)
      }
      
      navigate('/customers')
      
    } catch (err) {
      setFormErrors({ submit: handleError(err, 'handleSubmit') })
    } finally {
      setSubmitting(false)
    }
  }
  
  return (
    <div className="page-container">
      <PageHeader 
        title={id ? 'Edit Customer' : 'Add Customer'}
        backButton
        backTo="/customers"
      />
      
      <div className="page-content">
        <form onSubmit={handleSubmit} className="card p-4">
          <Input
            label="Customer Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            placeholder="e.g., ABC Retail Store"
          />
          
          <Input
            label="Phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            error={formErrors.phone}
            placeholder="7654321"
          />
          
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={formErrors.email}
            placeholder="customer@example.com"
          />
          
          <Textarea
            label="Address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            placeholder="Full address"
            rows={3}
          />
          
          <Input
            label="Credit Days"
            type="number"
            min="0"
            value={formData.credit_days}
            onChange={(e) => setFormData({ ...formData, credit_days: e.target.value })}
            error={formErrors.credit_days}
            helpText="Number of days for payment credit (0 = cash only)"
          />
          
          {formErrors.submit && (
            <div className="alert alert-danger mb-4">
              {formErrors.submit}
            </div>
          )}
          
          <div className="flex gap-2 mt-6">
            <button
              type="button"
              onClick={() => navigate('/customers')}
              className="btn btn-secondary flex-1"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary flex-1"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : id ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CustomerForm
