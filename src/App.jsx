import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './contexts/AppContext'
import BottomNav from './components/layout/BottomNav'

// Pages
import Dashboard from './pages/Dashboard'
import Inventory from './pages/Inventory'
import Products from './pages/Products'
import VariantForm from './pages/VariantForm'
import SKUForm from './pages/SKUForm'
import Sales from './pages/Sales'
import SaleForm from './pages/SaleForm'
import PurchaseOrders from './pages/PurchaseOrders'
import PurchaseOrderForm from './pages/PurchaseOrderForm'
import Customers from './pages/Customers'
import CustomerForm from './pages/CustomerForm'
import Competitors from './pages/Competitors'
import CompetitorForm from './pages/CompetitorForm'
import Godowns from './pages/Godowns'
import GodownForm from './pages/GodownForm'
import Reports from './pages/Reports'
import ProfitLoss from './pages/ProfitLoss'
import AccountsReceivable from './pages/AccountsReceivable'
import Alerts from './pages/Alerts'
import Settings from './pages/Settings'

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Dashboard */}
            <Route path="/" element={<Dashboard />} />
            
            {/* Inventory */}
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/inventory/add" element={<div>Add Stock Movement</div>} />
            <Route path="/inventory/:id" element={<div>Inventory Detail</div>} />
            <Route path="/inventory/:id/edit" element={<div>Edit Inventory</div>} />
            
            {/* Products, Variants, SKUs */}
            <Route path="/products" element={<Products />} />
            <Route path="/products/:productId/variants/new" element={<VariantForm />} />
            <Route path="/products/:productId/variants/:variantId" element={<VariantForm />} />
            <Route path="/products/:productId/variants/:variantId/skus/new" element={<SKUForm />} />
            <Route path="/products/:productId/variants/:variantId/skus/:skuId" element={<SKUForm />} />
            
            {/* Sales */}
            <Route path="/sales" element={<Sales />} />
            <Route path="/sales/new" element={<SaleForm />} />
            <Route path="/sales/:id" element={<div>Sale Detail</div>} />
            <Route path="/sales/:id/edit" element={<SaleForm />} />
            
            {/* Purchase Orders */}
            <Route path="/purchase-orders" element={<PurchaseOrders />} />
            <Route path="/purchase-orders/new" element={<PurchaseOrderForm />} />
            <Route path="/purchase-orders/:id" element={<div>PO Detail</div>} />
            <Route path="/purchase-orders/:id/edit" element={<PurchaseOrderForm />} />
            
            {/* Customers */}
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/new" element={<CustomerForm />} />
            <Route path="/customers/:id" element={<div>Customer Detail</div>} />
            <Route path="/customers/:id/edit" element={<CustomerForm />} />
            
            {/* Competitors */}
            <Route path="/competitors" element={<Competitors />} />
            <Route path="/competitors/new" element={<CompetitorForm />} />
            <Route path="/competitors/:id/edit" element={<CompetitorForm />} />
            
            {/* Godowns */}
            <Route path="/godowns" element={<Godowns />} />
            <Route path="/godowns/new" element={<GodownForm />} />
            <Route path="/godowns/:id/edit" element={<GodownForm />} />
            
            {/* Reports */}
            <Route path="/reports" element={<Reports />} />
            <Route path="/reports/profit-loss" element={<ProfitLoss />} />
            <Route path="/reports/inventory" element={<div>Inventory Report</div>} />
            <Route path="/reports/sales" element={<div>Sales Report</div>} />
            <Route path="/reports/aging" element={<div>Aging Report</div>} />
            <Route path="/reports/slow-moving" element={<div>Slow Moving Report</div>} />
            
            {/* Accounts Receivable */}
            <Route path="/accounts-receivable" element={<AccountsReceivable />} />
            
            {/* Alerts */}
            <Route path="/alerts" element={<Alerts />} />
            
            {/* Settings */}
            <Route path="/settings" element={<Settings />} />
            
            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          <BottomNav />
        </div>
      </AppProvider>
    </BrowserRouter>
  )
}

export default App
