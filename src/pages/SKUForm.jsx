import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../contexts/AppContext'
import { 
  PRODUCT_TYPES, 
  DIAPER_SIZES, 
  PACKAGING_TYPES,
  getProductTypeFields,
  getContextualPlaceholders,
  generateSKUCode,
  handleError
} from '../lib/utils'
import PageHeader from '../components/layout/PageHeader'
import Input from '../components/forms/Input'
import Select from '../components/forms/Select'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const SKUForm = () => {
  const navigate = useNavigate()
  const { productId, variantId, skuId } = useParams()
  const { 
    getProductById, 
    getVariantById, 
    getSKUById,
    addSKU, 
    updateSKU 
  } = useApp()
  
  const [product, setProduct] = useState(null)
  const [variant, setVariant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    // Common fields
    sku_code: '',
    cost_price: '',
    selling_price: '',
    
    // Diaper-specific
    size: '',
    units_per_pack: '',
    packs_per_carton: '',
    
    // Detergent-specific
    packaging_type: '',
    volume: '',
    units_per_carton: ''
  })
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  
  useEffect(() => {
    loadData()
  }, [productId, variantId, skuId])
  
  const loadData = async () => {
    try {
      setLoading(true)
      
      const prod = getProductById(productId)
      if (!prod) throw new Error('Product not found')
      setProduct(prod)
      
      const vari = getVariantById(variantId)
      if (!vari) throw new Error('Variant not found')
      setVariant(vari)
      
      if (skuId) {
        const sku = getSKUById(skuId)
        if (sku) {
          setFormData({
            sku_code: sku.sku_code || '',
            cost_price: sku.cost_price || '',
            selling_price: sku.selling_price || '',
            size: sku.size || '',
            units_per_pack: sku.units_per_pack || '',
            packs_per_carton: sku.packs_per_carton || '',
            packaging_type: sku.packaging_type || '',
            volume: sku.volume || '',
            units_per_carton: sku.units_per_carton || ''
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
    const fields = getProductTypeFields(product?.product_type)
    
    if (!formData.cost_price || parseFloat(formData.cost_price) <= 0) {
      errors.cost_price = 'Cost price must be greater than 0'
    }
    
    if (!formData.selling_price || parseFloat(formData.selling_price) <= 0) {
      errors.selling_price = 'Selling price must be greater than 0'
    }
    
    if (formData.cost_price && formData.selling_price && 
        parseFloat(formData.selling_price) < parseFloat(formData.cost_price)) {
      errors.selling_price = 'Selling price should be greater than cost price'
    }
    
    if (product?.product_type === PRODUCT_TYPES.DIAPERS) {
      if (!formData.size) {
        errors.size = 'Size is required'
      }
      if (!formData.units_per_pack || parseInt(formData.units_per_pack) <= 0) {
        errors.units_per_pack = 'Units per pack must be greater than 0'
      }
      if (!formData.packs_per_carton || parseInt(formData.packs_per_carton) <= 0) {
        errors.packs_per_carton = 'Packs per carton must be greater than 0'
      }
    } else if (product?.product_type === PRODUCT_TYPES.DETERGENT) {
      if (!formData.packaging_type) {
        errors.packaging_type = 'Packaging type is required'
      }
      if (!formData.volume || parseInt(formData.volume) <= 0) {
        errors.volume = 'Volume must be greater than 0'
      }
      if (!formData.units_per_carton || parseInt(formData.units_per_carton) <= 0) {
        errors.units_per_carton = 'Units per carton must be greater than 0'
      }
    }
    
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    try {
      setSubmitting(true)
      
      const skuData = {
        variant_id: variantId,
        cost_price: parseFloat(formData.cost_price),
        selling_price: parseFloat(formData.selling_price)
      }
      
      if (product.product_type === PRODUCT_TYPES.DIAPERS) {
        skuData.size = formData.size
        skuData.units_per_pack = parseInt(formData.units_per_pack)
        skuData.packs_per_carton = parseInt(formData.packs_per_carton)
      } else {
        skuData.packaging_type = formData.packaging_type
        skuData.volume = parseInt(formData.volume)
        skuData.units_per_carton = parseInt(formData.units_per_carton)
      }
      
      // Generate SKU code if not editing
      if (!skuId) {
        skuData.sku_code = generateSKUCode(product, variant, skuData)
      } else if (formData.sku_code) {
        skuData.sku_code = formData.sku_code
      }
      
      if (skuId) {
        await updateSKU(skuId, skuData)
      } else {
        await addSKU(skuData)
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
  
  const isDiapers = product?.product_type === PRODUCT_TYPES.DIAPERS
  const isDetergent = product?.product_type === PRODUCT_TYPES.DETERGENT
  
  return (
    <div className="page-container">
      <PageHeader 
        title={skuId ? 'Edit SKU' : 'Add SKU'}
        subtitle={`${product?.name} - ${variant?.name}`}
        backButton
        backTo="/products"
      />
      
      <div className="page-content">
        <form onSubmit={handleSubmit} className="card p-4">
          {/* Product Type Specific Fields */}
          {isDiapers && (
            <>
              <Select
                label="Size"
                required
                value={formData.size}
                onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                error={formErrors.size}
                options={DIAPER_SIZES.map(size => ({ value: size, label: size }))}
              />
              
              <Input
                label="Units per Pack"
                type="number"
                required
                value={formData.units_per_pack}
                onChange={(e) => setFormData({ ...formData, units_per_pack: e.target.value })}
                error={formErrors.units_per_pack}
                placeholder={getContextualPlaceholders(product.name, product.product_type, 'unitsPerPack')}
                helpText="Number of diapers in one pack"
              />
              
              <Input
                label="Packs per Carton"
                type="number"
                required
                value={formData.packs_per_carton}
                onChange={(e) => setFormData({ ...formData, packs_per_carton: e.target.value })}
                error={formErrors.packs_per_carton}
                placeholder={getContextualPlaceholders(product.name, product.product_type, 'packsPerCarton')}
                helpText="Number of packs in one carton"
              />
            </>
          )}
          
          {isDetergent && (
            <>
              <Select
                label="Packaging Type"
                required
                value={formData.packaging_type}
                onChange={(e) => setFormData({ ...formData, packaging_type: e.target.value })}
                error={formErrors.packaging_type}
                options={PACKAGING_TYPES.map(type => ({ value: type, label: type }))}
              />
              
              <Input
                label="Volume (ml)"
                type="number"
                required
                value={formData.volume}
                onChange={(e) => setFormData({ ...formData, volume: e.target.value })}
                error={formErrors.volume}
                placeholder={getContextualPlaceholders(product.name, product.product_type, 'volume')}
                helpText="Volume in milliliters"
              />
              
              <Input
                label="Units per Carton"
                type="number"
                required
                value={formData.units_per_carton}
                onChange={(e) => setFormData({ ...formData, units_per_carton: e.target.value })}
                error={formErrors.units_per_carton}
                placeholder={getContextualPlaceholders(product.name, product.product_type, 'unitsPerCarton')}
                helpText="Number of units in one carton"
              />
            </>
          )}
          
          {/* Pricing Fields */}
          <div className="border-t border-gray-200 pt-4 mt-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Pricing</h3>
            
            <Input
              label="Cost Price (MVR)"
              type="number"
              step="0.01"
              required
              value={formData.cost_price}
              onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
              error={formErrors.cost_price}
              placeholder="0.00"
              helpText="Your cost per unit (including import costs)"
            />
            
            <Input
              label="Selling Price (MVR)"
              type="number"
              step="0.01"
              required
              value={formData.selling_price}
              onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })}
              error={formErrors.selling_price}
              placeholder="0.00"
              helpText="Retail price per unit"
            />
            
            {formData.cost_price && formData.selling_price && (
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Margin:</span>
                  <span className="font-semibold text-gray-900">
                    {(((parseFloat(formData.selling_price) - parseFloat(formData.cost_price)) / parseFloat(formData.cost_price)) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            )}
          </div>
          
          {skuId && (
            <Input
              label="SKU Code"
              value={formData.sku_code}
              onChange={(e) => setFormData({ ...formData, sku_code: e.target.value })}
              helpText="Auto-generated on creation"
              disabled
            />
          )}
          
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
              {submitting ? 'Saving...' : skuId ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SKUForm
