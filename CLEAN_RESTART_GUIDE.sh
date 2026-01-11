#!/bin/bash

# Stop the dev server first (Ctrl+C in terminal)

# Go to frontend directory
cd frontend

# Remove all cache and build files
rm -rf .next
rm -rf node_modules
rm -rf .turbo

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
npm install

# Start fresh dev server
npm run dev
