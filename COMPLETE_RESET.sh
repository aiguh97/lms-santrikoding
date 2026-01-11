#!/bin/bash

echo "=== COMPLETE RESET SANTRIKODING LMS ==="
echo ""

echo "1. Stop dev server (Ctrl+C jika masih running)"
echo ""

echo "2. Cleaning Next.js cache..."
rm -rf .next

echo "3. Cleaning node_modules..."
rm -rf node_modules

echo "4. Cleaning npm cache..."
npm cache clean --force

echo "5. Reinstalling dependencies..."
npm install

echo "6. Starting dev server..."
npm run dev

echo ""
echo "=== RESET COMPLETE ==="
echo "Now open localhost:3000/auth/login in INCOGNITO mode"
echo "Press Ctrl+Shift+Delete to open Chrome DevTools Storage"
echo "Clear all cookies and cache"
