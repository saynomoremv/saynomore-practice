import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import PageHeader from '../components/layout/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'

const Competitors = () => {
  const navigate = useNavigate()
  const { competitors, loading, removeCompetitor } = useApp()
  
  const handleDelete = async (competitor) => {
    if (!window.confirm(`Delete ${competitor.name}?`)) return
    
    try {
      await removeCompetitor(competitor.id)
    } catch (err) {
      alert(`Error deleting competitor: ${err.message}`)
    }
  }
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Competitors" 
        subtitle={`${competitors.length} competitors`}
        backButton
        action={
          <button onClick={() => navigate('/competitors/new')} className="btn btn-primary btn-sm">
            <Plus className="w-4 h-4 mr-1" />
            Add
          </button>
        }
      />
      
      <div className="page-content">
        {loading ? (
          <LoadingSpinner text="Loading competitors..." />
        ) : competitors.length === 0 ? (
          <EmptyState
            title="No competitors"
            description="Add competitors to track their prices"
            action={
              <button onClick={() => navigate('/competitors/new')} className="btn btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                Add Competitor
              </button>
            }
          />
        ) : (
          <div className="space-y-2">
            {competitors.map((competitor) => (
              <div key={competitor.id} className="card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {competitor.name}
                    </h3>
                    {competitor.location && (
                      <p className="text-xs text-gray-600 mt-0.5">
                        {competitor.location}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/competitors/${competitor.id}/edit`)}
                      className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                      <Edit className="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(competitor)}
                      className="p-2 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <div className="mt-6 card p-4 bg-blue-50 border-blue-200">
          <p className="text-xs text-blue-800">
            💡 <strong>Tip:</strong> Add competitors before logging competitor prices. 
            This ensures price tracking is organized and consistent.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Competitors
