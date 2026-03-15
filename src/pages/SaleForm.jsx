import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/layout/PageHeader'

const SaleForm = () => {
  const navigate = useNavigate()
  
  return (
    <div className="page-container">
      <PageHeader title="New Sale" backButton />
      <div className="page-content">
        <div className="card p-4">
          <p className="text-gray-600">Sale form coming soon...</p>
        </div>
      </div>
    </div>
  )
}

export default SaleForm
