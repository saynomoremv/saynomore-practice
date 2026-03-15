# Saynomore v4 - FMCG Import Business Management System

Production-grade business management application for FMCG (Fast-Moving Consumer Goods) import operations in the Maldives, built with React, Supabase, and iOS-optimized mobile UX.

## Features

### ✅ Phase 1 (Complete)
- **Product Hierarchy Management**: Product → Variant → SKU with product-type-aware forms
- **Product Type Support**: 
  - Diapers (size, units per pack, packs per carton)
  - Detergent (packaging type, volume, units per carton)
- **Context-Aware Placeholders**: Mamypoko shows "Xtra Kering", SoSoft shows "Floral Berries"
- **Inventory Tracking**: Multi-godown inventory with low stock alerts
- **Godown Management**: Star/unstar toggle for default godown (database-enforced single default)
- **Competitors CRUD**: Add/Edit/Delete competitors before logging prices
- **Sales Tracking**: Invoice generation with payment status
- **Customer Management**: Credit terms, contact info, payment history

### ✅ Phase 2 (Complete)
- **GST/Tax Infrastructure**: GST percentage tracking on products, GST in sales
- **Mobile Bottom Navigation**: iOS-optimized bottom nav for iPhone
- **Purchase Orders System**: Full PO workflow (draft → confirmed → shipped → arrived → completed)
- **Accounts Receivable**: Payment tracking with aging buckets (Current/30/60/90/90+)
- **Smart Alerts Engine**: Low stock, overdue ETA, slow moving, overdue payments
- **Business Intelligence Reports**:
  1. Profit & Loss Statement
  2. Inventory Valuation
  3. Sales Analysis
  4. Accounts Receivable Aging
  5. Slow Moving Stock
  6. Customer Analysis
  7. Margin Analysis
- **Validation Hardening**: No negative inventory, no future sales dates, exchange rate validation

## Technology Stack

- **Frontend**: React 18, Vite
- **Styling**: Tailwind CSS (iOS-optimized)
- **Database**: Supabase (PostgreSQL)
- **Routing**: React Router v6
- **Charts**: Recharts
- **Icons**: Lucide React
- **Deployment**: Vercel

## Project Structure

```
saynomore-v4/
├── src/
│   ├── components/
│   │   ├── forms/           # Reusable form inputs
│   │   ├── layout/          # Layout components (BottomNav, PageHeader)
│   │   └── ui/              # UI components (Modal, Alert, etc.)
│   ├── contexts/            # React Context (AppContext)
│   ├── lib/
│   │   ├── supabase.js      # Database client
│   │   └── utils.js         # Utility functions
│   ├── pages/               # Page components
│   ├── App.jsx              # Main app with routing
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── .env.production          # Production Supabase config
├── .env.practice            # Practice Supabase config
├── DEPLOYMENT.md            # Deployment guide
└── package.json             # Dependencies
```

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
# For local development (practice database)
cp .env.practice .env

# For production
cp .env.production .env
```

### 3. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000`

### 4. Build for Production
```bash
npm run build
```

## Database Schema

### Core Tables
- `products` - Product master with GST
- `variants` - Product variants
- `skus` - Stock keeping units with pricing
- `godowns` - Warehouse locations
- `inventory` - Stock levels by godown
- `customers` - Customer master
- `competitors` - Competitor tracking
- `sales` - Sales transactions
- `sales_items` - Sale line items
- `payments` - Payment records
- `purchase_orders` - Purchase order workflow
- `purchase_order_items` - PO line items
- `stock_movements` - Inventory movement log
- `competitor_prices` - Competitive pricing data
- `alerts` - Smart alerts

## Key Features Explained

### Product-Type-Aware Forms
Forms adapt based on product type:
- **Diapers**: Shows size (NB/S/M/L/XL/XXL), units per pack, packs per carton
- **Detergent**: Shows packaging type (Pouch/Bottle/Sachet/Box), volume (ml), units per carton

### Context-Aware Placeholders
Placeholders adapt based on product name:
- Mamypoko products: Variant placeholder shows "Xtra Kering"
- SoSoft products: Variant placeholder shows "Floral Berries"

### Godown Star Toggle
Only one godown can be default at a time. Database trigger enforces this rule. Star/unstar toggle updates the default.

### Accounts Receivable Aging
Automatic aging buckets:
- **Current**: Not overdue
- **1-30 days**: 1-30 days overdue
- **31-60 days**: 31-60 days overdue  
- **61-90 days**: 61-90 days overdue
- **90+ days**: More than 90 days overdue

### Smart Alerts
Automatic alert generation for:
- Low stock (quantity ≤ reorder level)
- Overdue ETA (PO expected arrival date passed)
- Slow moving stock (no movement in 90+ days)
- Overdue payments (payment due date passed)
- Negative inventory (quantity < 0)

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy to Vercel

1. Push to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin YOUR_REPO_URL
git push -u origin main
```

2. Import to Vercel:
- Go to https://vercel.com
- Import your GitHub repo
- Add environment variables from `.env.production`
- Deploy

## Environment Variables

### Production
```
VITE_SUPABASE_URL=https://wniffhelqkhfcucxjggl.supabase.co
VITE_SUPABASE_ANON_KEY=your_production_anon_key
```

### Practice
```
VITE_SUPABASE_URL=https://jccpokfhwsjjexjpzcwp.supabase.co
VITE_SUPABASE_ANON_KEY=your_practice_anon_key
```

## Mobile Optimization

- iOS-safe area handling
- Bottom navigation for thumb-friendly access
- Touch-optimized tap targets (minimum 44x44px)
- No zoom on input focus (font-size: 16px)
- Smooth scrolling and transitions
- Optimized for iPhone screen sizes

## Business Rules

### Validation
- ✅ No negative inventory quantities
- ✅ No future sale dates
- ✅ Exchange rates must be positive and < 100
- ✅ Selling price ≥ cost price (warning)
- ✅ Email and phone format validation

### Financial Controls
- GST calculated and tracked separately
- Payment status auto-updates based on payment records
- Accounts receivable aging calculated daily
- Margin analysis on all SKUs

## Contributing

This is a production system for a specific business. Contact Ali Riza for any modifications.

## License

Proprietary - All rights reserved

## Support

For technical support or questions, contact Ali Riza.

---

**Version**: 4.0.0  
**Last Updated**: March 2026  
**Built for**: Import management operations in the Maldives
