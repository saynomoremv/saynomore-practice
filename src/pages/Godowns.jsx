import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Edit, Star, Warehouse } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import PageHeader from '../components/layout/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'

const Godowns = () => {
  const navigate = useNavigate()
  const { godowns, loading, toggleDefaultGodown } = useApp()
  
  const handleToggleDefault = async (godown) => {
    try {
      await toggleDefaultGodown(godown.id)
    } catch (err) {
      alert(`Error setting default godown: ${err.message}`)
    }
  }
  
  return (
    <div className="page-container">
      <PageHeader 
        title="Godowns" 
        subtitle={`${godowns.length} locations`}
        backButton
        action={
          <button onClick={() => navigate('/godowns/new')} className="btn btn-primary btn-sm">
            <Plus className="w-4 h-4 mr-1" />
            Add
          </button>
        }
      />
      
      <div className="page-content">
        {loading ? (
          <LoadingSpinner text="Loading godowns..." />
        ) : godowns.length === 0 ? (
          <EmptyState
            icon={Warehouse}
            title="No godowns"
            description="Add warehouse locations to track inventory"
            action={
              <button onClick={() => navigate('/godowns/new')} className="btn btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                Add Godown
              </button>
            }
          />
        ) : (
          <div className="space-y-2">
            {godowns.map((godown) => (
              <div key={godown.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-gray-900">
                        {godown.name}
                      </h3>
                      {godown.is_default && (
                        <span className="badge badge-primary text-xs">
                          Default
                        </span>
                      )}
                    </div>
                    
                    {godown.location && (
                      <p className="text-xs text-gray-600">
                        {godown.location}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleDefault(godown)}
                      className={`p-2 rounded-lg transition-colors ${
                        godown.is_default 
                          ? 'text-yellow-500 hover:bg-yellow-50' 
                          : 'text-gray-400 hover:bg-gray-100'
                      }`}
                      title={godown.is_default ? 'Default godown' : 'Set as default'}
                    >
                      <Star className={`w-5 h-5 ${godown.is_default ? 'fill-current' : ''}`} />
                    </button>
                    
                    <button
                      onClick={() => navigate(`/godowns/${godown.id}/edit`)}
                      className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                      <Edit className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <div className="mt-6 card p-4 bg-blue-50 border-blue-200">
          <p className="text-xs text-blue-800">
            ⭐ <strong>Default Godown:</strong> Click the star to set a godown as default. 
            Only one godown can be default at a time. The default godown is pre-selected 
            when adding new inventory or stock movements.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Godowns
