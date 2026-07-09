#!/bin/bash
# Birthday App Setup Script
# Run: bash setup.sh
# This script creates all the files for the birthday celebration app

set -e

echo "🎂 Setting up Birthday Celebration App..."
echo ""

# Create folder structure
mkdir -p src/components src/hooks src/pages src/utils .github/workflows

echo "📁 Folder structure created"
echo ""
echo "⚠️  IMPORTANT: You still need to:"
echo "   1. Copy-paste each file content from the chat into the corresponding path"
echo "   2. Run: npm install"
echo "   3. Run: npm run build"
echo "   4. Push to GitHub and enable Pages in Settings"
echo ""
echo "Files to create:"
echo "  - index.html"
echo "  - package.json (via npm init + npm install)"
echo "  - tsconfig.json"
echo "  - vite.config.ts"
echo "  - .gitignore"
echo "  - README.md"
echo "  - .github/workflows/deploy.yml"
echo "  - src/main.tsx"
echo "  - src/App.tsx"
echo "  - src/index.css"
echo "  - src/pages/Landing.tsx"
echo "  - src/pages/Celebration.tsx"
echo "  - src/components/Cake3D.tsx"
echo "  - src/components/AudioPlayer.tsx"
echo "  - src/components/Balloons.tsx"
echo "  - src/components/Sparkles.tsx"
echo "  - src/hooks/useBlowDetection.ts"
echo "  - src/utils/cn.ts"
echo "  - src/utils/happyBirthday.ts"
echo ""
echo "✅ Setup script finished!"
