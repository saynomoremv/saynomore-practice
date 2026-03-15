import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

const StatCard = ({ 
  label, 
  value, 
  change, 
  changeType, // 'positive' or 'negative'
  icon: Icon,
  onClick 
}) => {
  return (
    <div 
      className={`stat-card ${onClick ? 'cursor-pointer hover:shadow-ios-lg transition-shadow' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-2">
        <span className="stat-label">{label}</span>
        {Icon && (
          <Icon className="w-5 h-5 text-gray-400" />
        )}
      </div>
      
      <div className="stat-value">{value}</div>
      
      {change && (
        <div className={`stat-change ${changeType}`}>
          <div className="flex items-center gap-1">
            {changeType === 'positive' ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            <span>{change}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default StatCard
