import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronRight, Package, Edit, Trash2 } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import { PRODUCT_TYPES } from '../lib/utils'
import PageHeader from '../components/layout/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import Input from '../components/forms/Input'
import Select from '../components/forms/Select'

const Products = () => {
  const navigate = useNavigate()
  const { 
    products, 
    variants, 
    skus, 
    loading,
    addProduct,
    updateProduct,
    removeProduct,
    getVariantsByProduct,
    getSKUsByVariant
  } = useApp()
  
  const [expandedProduct, setExpandedProduct] = useState(null)
  const [expandedVariant, setExpandedVariant] = useState(null)
  const [showProductModal, setShowProductModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    product_type: '',
    gst_percent: '',
    description: ''
  })
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  
  const handleOpenProductModal = (product = null) => {
    if (product) {
      setEditingProduct(product)
      setFormData({
        name: product.name,
        product_type: product.product_type,
        gst_percent: product.gst_percent || '',
        description: product.description || ''
      })
    } else {
      setEditingProduct(null)
      setFormData({
        name: '',
        product_type: '',
        gst_percent: '',
        description: ''
      })
    }
    setFormErrors({})
    setShowProductModal(true)
  }
  
  const validateForm = () => {
    const errors = {}
    
    if (!formData.name.trim()) {
      errors.name = 'Product name is required'
    }
    
    if (!formData.product_type) {
      errors.product_type = 'Product type is required'
    }
    
    if (formData.gst_percent && (
      isNaN(formData.gst_percent) || 
      parseFloat(formData.gst_percent) < 0 || 
      parseFloat(formData.gst_percent) > 100
    )) {
      errors.gst_percent = 'GST must be between 0 and 100'
    }
    
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    try {
      setSubmitting(true)
      
      const productData = {
        name: formData.name.trim(),
        product_type: formData.product_type,
        gst_percent: formData.gst_percent ? parseFloat(formData.gst_percent) : null,
        description: formData.description.trim() || null
      }
      
      if (editingProduct) {
        await updateProduct(editingProduct.id, productData)
      } else {
        await addProduct(productData)
      }
      
      setShowProductModal(false)
      setEditingProduct(null)
      
    } catch (err) {
      setFormErrors({ submit: err.message })
    } finally {
      setSubmitting(false)
    }
  }
  
  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete ${product.name}? This will delete all variants and SKUs.`)) {
      return
    }
    
    try {
      await removeProduct(product.id)
    } catch (err) {
      alert(`Error deleting product: ${err.message}`)
    }
  }
  
  if (loading) {
    return (
      <div className="page-container">
        <PageHeader title="Products" />
        <LoadingSpinner text="Loading products..." />
      </div>
    )
  }
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Products" 
        subtitle={`${products.length} products`}
        action={
          <button
            onClick={() => handleOpenProductModal()}
            className="btn btn-primary btn-sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Product
          </button>
        }
      />
      
      <div className="page-content">
        {products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products yet"
            description="Create your first product to get started"
            action={
              <button
                onClick={() => handleOpenProductModal()}
                className="btn btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </button>
            }
          />
        ) : (
          <div className="space-y-3">
            {products.map((product) => {
              const productVariants = getVariantsByProduct(product.id)
              const isExpanded = expandedProduct === product.id
              
              return (
                <div key={product.id} className="card overflow-hidden">
                  {/* Product Header */}
                  <div
                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                    onClick={() => setExpandedProduct(isExpanded ? null : product.id)}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <ChevronRight 
                        className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${
                          isExpanded ? 'rotate-90' : ''
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-gray-600 capitalize">
                            {product.product_type}
                          </span>
                          {product.gst_percent && (
                            <span className="text-xs text-gray-600">
                              GST: {product.gst_percent}%
                            </span>
                          )}
                          <span className="text-xs text-gray-600">
                            {productVariants.length} variants
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleOpenProductModal(product)
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <Edit className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteProduct(product)
                        }}
                        className="p-2 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Variants (when expanded) */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 bg-gray-50">
                      <div className="p-3 space-y-2">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-gray-700">Variants</span>
                          <button
                            onClick={() => navigate(`/products/${product.id}/variants/new`)}
                            className="btn btn-secondary btn-sm text-xs"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            Add Variant
                          </button>
                        </div>
                        
                        {productVariants.length === 0 ? (
                          <p className="text-xs text-gray-500 text-center py-4">
                            No variants yet. Add one to get started.
                          </p>
                        ) : (
                          productVariants.map((variant) => {
                            const variantSKUs = getSKUsByVariant(variant.id)
                            const isVariantExpanded = expandedVariant === variant.id
                            
                            return (
                              <div key={variant.id} className="bg-white rounded-lg border border-gray-200">
                                {/* Variant Header */}
                                <div
                                  className="p-3 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setExpandedVariant(isVariantExpanded ? null : variant.id)
                                  }}
                                >
                                  <div className="flex items-center gap-2 flex-1 min-w-0">
                                    <ChevronRight 
                                      className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${
                                        isVariantExpanded ? 'rotate-90' : ''
                                      }`}
                                    />
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-gray-900 truncate">
                                        {variant.name}
                                      </p>
                                      <p className="text-xs text-gray-600">
                                        {variantSKUs.length} SKUs
                                      </p>
                                    </div>
                                  </div>
                                  
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      navigate(`/products/${product.id}/variants/${variant.id}`)
                                    }}
                                    className="p-1.5 hover:bg-gray-100 rounded"
                                  >
                                    <Edit className="w-3.5 h-3.5 text-gray-600" />
                                  </button>
                                </div>
                                
                                {/* SKUs (when variant expanded) */}
                                {isVariantExpanded && (
                                  <div className="border-t border-gray-100 bg-gray-50 p-2">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-xs font-medium text-gray-700">SKUs</span>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          navigate(`/products/${product.id}/variants/${variant.id}/skus/new`)
                                        }}
                                        className="text-xs text-primary-600 font-medium"
                                      >
                                        + Add SKU
                                      </button>
                                    </div>
                                    
                                    {variantSKUs.length === 0 ? (
                                      <p className="text-xs text-gray-500 text-center py-2">
                                        No SKUs yet
                                      </p>
                                    ) : (
                                      <div className="space-y-1">
                                        {variantSKUs.map((sku) => (
                                          <div
                                            key={sku.id}
                                            className="bg-white p-2 rounded border border-gray-200 text-xs"
                                            onClick={(e) => {
                                              e.stopPropagation()
                                              navigate(`/products/${product.id}/variants/${variant.id}/skus/${sku.id}`)
                                            }}
                                          >
                                            <div className="flex items-center justify-between">
                                              <div>
                                                <p className="font-medium text-gray-900">
                                                  {product.product_type === 'diapers' 
                                                    ? `${sku.size} - ${sku.units_per_pack} pcs`
                                                    : `${sku.packaging_type} - ${sku.volume}ml`
                                                  }
                                                </p>
                                                <p className="text-gray-600">
                                                  {sku.sku_code}
                                                </p>
                                              </div>
                                              <ChevronRight className="w-4 h-4 text-gray-400" />
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
      
      {/* Add/Edit Product Modal */}
      <Modal
        isOpen={showProductModal}
        onClose={() => setShowProductModal(false)}
        title={editingProduct ? 'Edit Product' : 'Add Product'}
      >
        <form onSubmit={handleSubmit}>
          <Input
            label="Product Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            placeholder="e.g., Mamypoko Pants"
          />
          
          <Select
            label="Product Type"
            required
            value={formData.product_type}
            onChange={(e) => setFormData({ ...formData, product_type: e.target.value })}
            error={formErrors.product_type}
            options={[
              { value: PRODUCT_TYPES.DIAPERS, label: 'Diapers' },
              { value: PRODUCT_TYPES.DETERGENT, label: 'Detergent' }
            ]}
            disabled={!!editingProduct} // Can't change type after creation
          />
          
          <Input
            label="GST Percentage"
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={formData.gst_percent}
            onChange={(e) => setFormData({ ...formData, gst_percent: e.target.value })}
            error={formErrors.gst_percent}
            placeholder="0.00"
            helpText="Leave empty if no GST"
          />
          
          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Optional product description"
          />
          
          {formErrors.submit && (
            <div className="alert alert-danger mb-4">
              {formErrors.submit}
            </div>
          )}
          
          <div className="flex gap-2 mt-6">
            <button
              type="button"
              onClick={() => setShowProductModal(false)}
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
              {submitting ? 'Saving...' : editingProduct ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Products
