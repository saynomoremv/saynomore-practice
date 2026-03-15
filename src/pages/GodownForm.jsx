import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../contexts/AppContext'
import { handleError } from '../lib/utils'
import PageHeader from '../components/layout/PageHeader'
import Input from '../components/forms/Input'

const GodownForm = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { getGodownById, addGodown, updateGodown } = useApp()
  
  const [formData, setFormData] = useState({
    name: '',
    location: ''
  })
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  
  useEffect(() => {
    if (id) {
      const godown = getGodownById(id)
      if (godown) {
        setFormData({
          name: godown.name,
          location: godown.location || ''
        })
      }
    }
  }, [id])
  
  const validateForm = () => {
    const errors = {}
    
    if (!formData.name.trim()) {
      errors.name = 'Godown name is required'
    }
    
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    try {
      setSubmitting(true)
      
      const godownData = {
        name: formData.name.trim(),
        location: formData.location.trim() || null
      }
      
      if (id) {
        await updateGodown(id, godownData)
      } else {
        await addGodown(godownData)
      }
      
      navigate('/godowns')
      
    } catch (err) {
      setFormErrors({ submit: handleError(err, 'handleSubmit') })
    } finally {
      setSubmitting(false)
    }
  }
  
  return (
    <div className="page-container">
      <PageHeader 
        title={id ? 'Edit Godown' : 'Add Godown'}
        backButton
        backTo="/godowns"
      />
      
      <div className="page-content">
        <form onSubmit={handleSubmit} className="card p-4">
          <Input
            label="Godown Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            placeholder="e.g., Main Warehouse"
          />
          
          <Input
            label="Location"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="e.g., Malé Industrial Area"
          />
          
          {formErrors.submit && (
            <div className="alert alert-danger mb-4">
              {formErrors.submit}
            </div>
          )}
          
          <div className="flex gap-2 mt-6">
            <button
              type="button"
              onClick={() => navigate('/godowns')}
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

export default GodownForm
