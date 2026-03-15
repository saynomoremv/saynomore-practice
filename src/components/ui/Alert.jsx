import React from 'react'
import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react'

const Alert = ({ 
  type = 'info', // 'info', 'success', 'warning', 'danger'
  title,
  message, 
  onDismiss 
}) => {
  const config = {
    info: {
      icon: Info,
      className: 'alert-info'
    },
    success: {
      icon: CheckCircle,
      className: 'alert-success'
    },
    warning: {
      icon: AlertCircle,
      className: 'alert-warning'
    },
    danger: {
      icon: XCircle,
      className: 'alert-danger'
    }
  }
  
  const { icon: Icon, className } = config[type]
  
  return (
    <div className={`alert ${className}`}>
      <div className="flex gap-3">
        <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          {title && (
            <h4 className="font-semibold mb-1">{title}</h4>
          )}
          {message && (
            <p className="text-sm">{message}</p>
          )}
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-shrink-0 p-1 hover:bg-black/5 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  )
}

export default Alert
