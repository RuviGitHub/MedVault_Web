#!/bin/bash

# MedVault Frontend Setup Script
# This script helps you get started with the MedVault React application

echo "🏥 MedVault Setup Script"
echo "========================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ and try again.${NC}"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js version 18 or higher is required. Current version: $(node --version)${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node --version) detected${NC}"

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not available. Please install npm and try again.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ npm $(npm --version) detected${NC}"

# Install dependencies
echo -e "${BLUE}📦 Installing dependencies...${NC}"
npm install

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install dependencies${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Dependencies installed successfully${NC}"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo -e "${BLUE}⚙️ Creating .env file...${NC}"
    cp .env.local .env
    echo -e "${GREEN}✅ .env file created${NC}"
    echo -e "${YELLOW}ℹ️  You can edit .env to configure your API endpoint${NC}"
else
    echo -e "${YELLOW}⚠️  .env file already exists, skipping creation${NC}"
fi

# Check if backend is running
echo -e "${BLUE}🔍 Checking backend connection...${NC}"
BACKEND_URL="http://localhost:8000/api/health"

if curl -s "$BACKEND_URL" > /dev/null; then
    echo -e "${GREEN}✅ Backend is running and accessible${NC}"
else
    echo -e "${YELLOW}⚠️  Backend is not running on http://localhost:8000${NC}"
    echo -e "${YELLOW}   Make sure your FastAPI backend is started before using the app${NC}"
    echo -e "${YELLOW}   See FASTAPI_CORS_FIX.md for backend setup instructions${NC}"
fi

echo ""
echo -e "${GREEN}🎉 Setup completed successfully!${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "1. Start your FastAPI backend on http://localhost:8000 (if not already running)"
echo "2. Run: ${GREEN}npm run dev${NC} to start the development server"
echo "3. Open: ${GREEN}http://localhost:3000${NC} in your browser"
echo ""
echo -e "${BLUE}Useful commands:${NC}"
echo "  ${GREEN}npm run dev${NC}     - Start development server"
echo "  ${GREEN}npm run build${NC}   - Build for production"
echo "  ${GREEN}npm run preview${NC} - Preview production build"
echo ""
echo -e "${BLUE}Need help?${NC}"
echo "  - Check README.md for detailed instructions"
echo "  - See FASTAPI_CORS_FIX.md for backend CORS issues"
echo "  - API Documentation: https://documenter.getpostman.com/view/49488394/2sB3Wnv1Ve"
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"
