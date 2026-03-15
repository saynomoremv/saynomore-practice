import React from 'react'
import { PackageOpen } from 'lucide-react'

const EmptyState = ({ 
  icon: Icon = PackageOpen, 
  title = 'No items found', 
  description = '',
  action 
}) => {
  return (
    <div className="empty-state">
      <Icon className="empty-state-icon" />
      <h3 className="empty-state-title">{title}</h3>
      {description && (
        <p className="empty-state-description">{description}</p>
      )}
      {action && (
        <div className="mt-6">
          {action}
        </div>
      )}
    </div>
  )
}

export default EmptyState
