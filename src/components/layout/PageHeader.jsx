import React from 'react'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const PageHeader = ({ 
  title, 
  subtitle, 
  action, 
  backButton = false,
  backTo = null 
}) => {
  const navigate = useNavigate()
  
  const handleBack = () => {
    if (backTo) {
      navigate(backTo)
    } else {
      navigate(-1)
    }
  }
  
  return (
    <div className="page-header">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {backButton && (
            <button
              onClick={handleBack}
              className="flex-shrink-0 p-2 -ml-2 hover:bg-gray-100 rounded-lg active:scale-95 transition-transform"
            >
              <ChevronLeft className="w-6 h-6 text-gray-600" />
            </button>
          )}
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-gray-900 truncate">{title}</h1>
            {subtitle && (
              <p className="text-sm text-gray-600 truncate">{subtitle}</p>
            )}
          </div>
        </div>
        {action && (
          <div className="flex-shrink-0 ml-4">
            {action}
          </div>
        )}
      </div>
    </div>
  )
}

export default PageHeader
