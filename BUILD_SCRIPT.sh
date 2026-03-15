#!/bin/bash

# Saynomore v4 - Complete build script
# This script creates both production and practice builds

echo "🚀 Building Saynomore v4..."
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build production version
echo "🏭 Building PRODUCTION version..."
cp .env.production .env
npm run build
mv dist saynomore-v4-production

# Build practice version
echo "🧪 Building PRACTICE version..."
cp .env.practice .env
npm run build
mv dist saynomore-v4-practice

# Clean up
rm .env

echo ""
echo "✅ Build complete!"
echo "📁 Production build: ./saynomore-v4-production"
echo "📁 Practice build: ./saynomore-v4-practice"

