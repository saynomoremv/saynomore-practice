import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../contexts/AppContext'
import { getContextualPlaceholders, handleError } from '../lib/utils'
import PageHeader from '../components/layout/PageHeader'
import Input from '../components/forms/Input'
import Textarea from '../components/forms/Textarea'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const VariantForm = () => {
  const navigate = useNavigate()
  const { productId, variantId } = useParams()
  const { getProductById, getVariantById, addVariant, updateVariant } = useApp()
  
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  })
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  
  useEffect(() => {
    loadData()
  }, [productId, variantId])
  
  const loadData = async () => {
    try {
      setLoading(true)
      
      const prod = getProductById(productId)
      if (!prod) {
        throw new Error('Product not found')
      }
      setProduct(prod)
      
      if (variantId) {
        const variant = getVariantById(variantId)
        if (variant) {
          setFormData({
            name: variant.name,
            description: variant.description || ''
          })
        }
      }
      
    } catch (err) {
      alert(handleError(err, 'loadData'))
      navigate('/products')
    } finally {
      setLoading(false)
    }
  }
  
  const validateForm = () => {
    const errors = {}
    
    if (!formData.name.trim()) {
      errors.name = 'Variant name is required'
    }
    
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    try {
      setSubmitting(true)
      
      const variantData = {
        product_id: productId,
        name: formData.name.trim(),
        description: formData.description.trim() || null
      }
      
      if (variantId) {
        await updateVariant(variantId, variantData)
      } else {
        await addVariant(variantData)
      }
      
      navigate('/products')
      
    } catch (err) {
      setFormErrors({ submit: handleError(err, 'handleSubmit') })
    } finally {
      setSubmitting(false)
    }
  }
  
  if (loading) {
    return (
      <div className="page-container">
        <PageHeader title="Loading..." backButton />
        <LoadingSpinner />
      </div>
    )
  }
  
  const placeholder = getContextualPlaceholders(
    product?.name, 
    product?.product_type, 
    'variant'
  )
  
  return (
    <div className="page-container">
      <PageHeader 
        title={variantId ? 'Edit Variant' : 'Add Variant'}
        subtitle={product?.name}
        backButton
        backTo="/products"
      />
      
      <div className="page-content">
        <form onSubmit={handleSubmit} className="card p-4">
          <Input
            label="Variant Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            placeholder={placeholder}
            helpText="e.g., flavor, scent, or variant type"
          />
          
          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Optional variant description"
          />
          
          {formErrors.submit && (
            <div className="alert alert-danger mb-4">
              {formErrors.submit}
            </div>
          )}
          
          <div className="flex gap-2 mt-6">
            <button
              type="button"
              onClick={() => navigate('/products')}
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
              {submitting ? 'Saving...' : variantId ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default VariantForm
