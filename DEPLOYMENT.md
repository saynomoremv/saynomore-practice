# Saynomore v4 - Deployment Guide

## Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Supabase account (practice and production instances)
- Vercel account (for deployment)
- GitHub account (for repository)

## Quick Start

### 1. Extract and Install Dependencies
```bash
# Extract the ZIP file
cd saynomore-v4

# Install dependencies
npm install
```

### 2. Configure Environment Variables

#### For Local Development (Practice Database):
```bash
cp .env.practice .env
```

#### For Production Deployment:
Use `.env.production` values in your Vercel environment variables.

### 3. Run Development Server
```bash
npm run dev
```
The app will be available at `http://localhost:3000`

### 4. Build for Production
```bash
npm run build
```

## Database Setup

### Migration Already Deployed
The `migration_v4_COMPLETE.sql` has already been deployed to your Supabase instances:
- **Practice**: https://jccpokfhwsjjexjpzcwp.supabase.co
- **Production**: https://wniffhelqkhfcucxjggl.supabase.co

### Database Structure
The schema includes:
- **products** - Product master data with GST tracking
- **variants** - Product variants (flavors, types)
- **skus** - Stock Keeping Units with pricing
- **godowns** - Warehouse/storage locations
- **inventory** - Stock levels by godown
- **customers** - Customer master with credit terms
- **competitors** - Competitor tracking
- **sales** - Sales transactions with payment tracking
- **sales_items** - Line items for sales
- **payments** - Payment records with receivables tracking
- **purchase_orders** - PO workflow management
- **purchase_order_items** - PO line items
- **stock_movements** - Inventory movement tracking
- **competitor_prices** - Competitive pricing intelligence
- **alerts** - Smart alerts engine

### Triggers and Functions
- Auto-update inventory on stock movements
- Single default godown enforcement
- GST calculation triggers
- Alert generation on low stock, overdue payments
- Aging report calculations

## GitHub Repository Setup

### 1. Create GitHub Repository
```bash
# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Saynomore v4"

# Add remote (replace with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/saynomore-v4.git

# Push to GitHub
git push -u origin main
```

### 2. Repository Settings
- Make repository private for security
- Enable branch protection on `main`
- Set up `.gitignore` to exclude `.env` files

## Vercel Deployment

### Method 1: Vercel CLI (Recommended)
```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel
```

### Method 2: Vercel Dashboard

1. **Import Project**
   - Go to https://vercel.com
   - Click "Add New" → "Project"
   - Import your GitHub repository

2. **Configure Build Settings**
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

3. **Environment Variables**
   Add these in Vercel dashboard (Settings → Environment Variables):
   ```
   VITE_SUPABASE_URL=https://wniffhelqkhfcucxjggl.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InduaWZmaGVscWtoZmN1Y3hqZ2dsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQwMTAzNjUsImV4cCI6MjA0OTU4NjM2NX0.eyJpc3M6InN1cGFiYXNlIiwicmVmIjoid25pZmZoZWxxMWhcmN1Y3hqZ2dsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQwMTAzNjUsImV4cCI6MjA0OTU4NjM2NX0
   ```

4. **Deploy**
   - Click "Deploy"
   - Vercel will automatically build and deploy your app

## Post-Deployment Configuration

### 1. Custom Domain (Optional)
- Go to Vercel project settings
- Add your custom domain (e.g., saynomore.mv)
- Configure DNS records as instructed

### 2. Production vs Practice Environments
Create two Vercel projects:
- **saynomore-practice** → Points to practice Supabase
- **saynomore-production** → Points to production Supabase

### 3. Enable Vercel Analytics (Optional)
```bash
npm install @vercel/analytics
```
Then add to `src/main.jsx`:
```javascript
import { inject } from '@vercel/analytics'
inject()
```

## Mobile App Configuration (Progressive Web App)

### 1. Add to Home Screen (iOS)
Users can add Saynomore to their iPhone home screen:
1. Open in Safari
2. Tap Share button
3. Tap "Add to Home Screen"

### 2. Service Worker (Optional)
For offline functionality, add Vite PWA plugin:
```bash
npm install vite-plugin-pwa -D
```

## Monitoring and Maintenance

### 1. Error Tracking
Consider adding Sentry for error monitoring:
```bash
npm install @sentry/react
```

### 2. Database Backups
- Enable daily backups in Supabase dashboard
- Download weekly backups for critical data

### 3. Performance Monitoring
- Use Vercel Analytics
- Monitor Supabase query performance
- Set up uptime monitoring (UptimeRobot, etc.)

## Security Checklist

- [x] Environment variables not committed to Git
- [x] Supabase Row Level Security (RLS) enabled
- [x] HTTPS enforced (automatic on Vercel)
- [x] API keys using anon key (safe for client-side)
- [x] Input validation on all forms
- [x] No sensitive data in localStorage

## Troubleshooting

### Build Fails
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Supabase Connection Issues
- Verify environment variables are correct
- Check Supabase project is not paused
- Verify anon key has correct permissions

### Mobile Layout Issues
- Clear browser cache
- Check viewport meta tag in index.html
- Test in iOS Safari (not Chrome on iOS)

## Support and Updates

### Getting Help
1. Check error logs in Vercel dashboard
2. Review Supabase logs for database errors
3. Use browser DevTools for frontend debugging

### Updating the App
```bash
# Pull latest changes
git pull origin main

# Install any new dependencies
npm install

# Deploy to Vercel (if using CLI)
vercel --prod
```

## Production Checklist

Before going live:
- [ ] All environment variables configured
- [ ] Database migration deployed
- [ ] Custom domain configured (if applicable)
- [ ] Error tracking enabled
- [ ] Backups scheduled
- [ ] User acceptance testing completed
- [ ] Mobile testing on actual iPhone
- [ ] Load testing for expected traffic
- [ ] Security audit completed

## File Structure

```
saynomore-v4/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable UI components
│   │   ├── forms/       # Form inputs
│   │   ├── layout/      # Layout components
│   │   └── ui/          # UI elements
│   ├── contexts/        # React contexts
│   ├── hooks/           # Custom hooks
│   ├── lib/             # Utilities and Supabase client
│   ├── pages/           # Page components
│   ├── App.jsx          # Main app component
│   ├── main.jsx         # Entry point
│   └── index.css        # Global styles
├── .env.production      # Production environment
├── .env.practice        # Practice environment
├── index.html           # HTML template
├── package.json         # Dependencies
├── vite.config.js       # Vite configuration
└── tailwind.config.js   # Tailwind configuration
```

## Performance Optimization

### Code Splitting
Already implemented via Vite's automatic code splitting.

### Image Optimization
- Use WebP format for product images
- Compress images before upload
- Consider using Vercel Image Optimization

### Caching Strategy
- Static assets: 1 year cache
- API responses: Consider implementing React Query

## Scaling Considerations

### When to Scale
- > 1000 SKUs: Consider database indexing optimization
- > 100 concurrent users: Upgrade Supabase plan
- > 10,000 daily transactions: Consider read replicas

### Database Optimization
```sql
-- Add indexes for frequently queried fields
CREATE INDEX idx_inventory_sku ON inventory(sku_id);
CREATE INDEX idx_sales_date ON sales(sale_date DESC);
CREATE INDEX idx_payments_customer ON payments(customer_id);
```

## Legal and Compliance

### Data Privacy
- Customer data stored in Supabase (EU/US regions available)
- No third-party analytics tracking without consent
- GDPR compliant (if needed)

### Financial Data
- All financial calculations auditable
- GST tracking compliant with Maldives regulations
- Payment records immutable once created

---

**Need Help?** Contact Ali Riza for technical support.

**Last Updated:** March 2026
**Version:** 4.0.0
