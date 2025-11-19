# MedVault Web Application

A comprehensive medical records management system built with React, designed to help users securely organize, store, and manage their health documents.

## 🚀 Features

### Authentication & Security
- **Secure User Registration** - Multi-step signup with email verification
- **JWT-based Authentication** - Token-based auth with refresh token support
- **OAuth Integration** - Google Sign-in support
- **Password Management** - Secure password reset functionality
- **Protected Routes** - Role-based access control

### Medical Records Management
- **Document Upload** - Support for PDF, images, and medical documents
- **Smart Categorization** - Automatic categorization by document type
- **Folder Organization** - Custom folders for different medical categories
- **Advanced Search** - Search across all documents and metadata
- **File Sharing** - Secure document sharing with healthcare providers
- **Storage Management** - Real-time storage usage tracking

### User Experience
- **Modern UI/UX** - Clean, intuitive interface with Ant Design components
- **Responsive Design** - Works seamlessly on desktop and mobile devices
- **Dark Mode Support** - Toggle between light and dark themes
- **Real-time Updates** - Live updates using React Query
- **Offline Support** - Cache important data for offline access

### Health Categories
- Medical History
- Allergies & Chronic Conditions
- Prescriptions & Medications
- Lab Reports & Test Results
- X-rays & Medical Imaging
- Doctor's Notes & Consultations
- Bills & Insurance Documents

## 🛠 Tech Stack

### Frontend
- **React 19** - Latest React with concurrent features
- **Vite** - Fast build tool and dev server
- **React Router DOM** - Client-side routing
- **Ant Design** - UI component library
- **React Query** - Server state management
- **Axios** - HTTP client with interceptors
- **Day.js** - Date manipulation library
- **JWT Decode** - JWT token handling

### State Management
- **React Context API** - Global state management
- **React Query** - Server state and caching
- **Local Storage** - Persistent client-side storage

## 📦 Installation

### Prerequisites
- Node.js (version 18 or higher)
- npm or yarn package manager

### Setup
1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd medValutWeb
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   VITE_API_BASE_URL=http://localhost:8000
   VITE_APP_TYPE=web
   VITE_BUILD_NUMBER=1
   VITE_GOOGLE_CLIENT_ID=your-google-client-id
   VITE_STRIPE_PUBLISHABLE_KEY=your-stripe-key
   ```

4. **Backend Setup (Required)**
   Your FastAPI backend must be running on `http://localhost:8000` with proper CORS configuration. See `FASTAPI_CORS_FIX.md` for complete setup instructions.

5. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

6. **Verify backend connection**
   ```bash
   npm run health  # Check if backend is running
   ```

7. **Open your browser**
   Navigate to `http://localhost:3000`

## 🗂 Project Structure

```
medValutWeb/
├── public/                 # Static assets
├── src/
│   ├── api/               # API services and configurations
│   │   ├── axios.js       # Axios instance with interceptors
│   │   ├── auth.js        # Authentication API calls
│   │   ├── documents.js   # Document management APIs
│   │   └── subscription.js # Payment and subscription APIs
│   ├── components/        # Reusable components
│   │   ├── auth/          # Authentication components
│   │   ├── common/        # Shared components
│   │   └── layout/        # Layout components
│   ├── contexts/          # React Context providers
│   │   └── AuthContext.jsx # Authentication state management
│   ├── hooks/             # Custom React hooks
│   ├── pages/             # Page components
│   │   ├── auth/          # Authentication pages
│   │   ├── Dashboard.jsx  # Main dashboard
│   │   ├── Login.jsx      # Login page
│   │   └── Pricing.jsx    # Pricing page
│   ├── routes/            # Route configurations
│   ├── styles/            # Global styles and themes
│   ├── utils/             # Utility functions
│   ├── App.jsx            # Root component
│   └── main.jsx           # Application entry point
├── .env.example           # Environment variables template
├── package.json           # Dependencies and scripts
└── vite.config.js         # Vite configuration
```

## 🔧 API Integration

### Base URL Configuration
The application communicates with a REST API. Configure the base URL in your `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

### Available API Endpoints

#### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/verify-email` - Email verification
- `POST /auth/forgot-password` - Password reset request
- `POST /auth/reset-password` - Password reset
- `POST /auth/logout` - User logout
- `POST /auth/refresh` - Refresh JWT token
- `GET /auth/profile` - Get user profile

#### Documents
- `GET /documents` - Get user documents
- `POST /documents/upload` - Upload document
- `GET /documents/:id` - Get specific document
- `PUT /documents/:id` - Update document metadata
- `DELETE /documents/:id` - Delete document
- `GET /documents/:id/download` - Download document
- `POST /documents/:id/share` - Share document

#### Folders
- `GET /folders` - Get user folders
- `POST /folders` - Create folder
- `PUT /folders/:id` - Update folder
- `DELETE /folders/:id` - Delete folder

#### Subscription
- `GET /subscription/plans` - Get available plans
- `POST /subscription/subscribe` - Subscribe to plan
- `GET /subscription/current` - Get current subscription

## 🔐 Authentication Flow

### Registration Process
1. **Signup** - User provides name, email, and password
2. **Email Verification** - 6-digit code sent to email
3. **Account Activation** - Account activated after verification
4. **Plan Selection** - Optional pricing plan selection
5. **Dashboard Access** - Full access to medical records

### Login Process
1. **Credentials** - Email and password authentication
2. **JWT Token** - Secure token generation and storage
3. **Auto-refresh** - Automatic token refresh on expiry
4. **Persistent Session** - Remember me functionality

### Security Features
- **Password Encryption** - Bcrypt hashing
- **JWT Security** - Signed and encrypted tokens
- **CSRF Protection** - Cross-site request forgery protection
- **Rate Limiting** - API rate limiting
- **Input Validation** - Client and server-side validation

## 💳 Payment Integration

### Stripe Integration
The application supports subscription-based pricing with Stripe:

```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
```

### Available Plans
- **Free Plan** - Basic features with limited storage
- **Standard Plan** - Enhanced features and storage
- **Premium Plan** - Full features with unlimited storage

## 🎨 UI/UX Features

### Design System
- **Consistent Colors** - Primary brand color: #667eea
- **Typography** - System fonts with proper hierarchy
- **Spacing** - 8px grid system
- **Border Radius** - Consistent 8px radius
- **Shadows** - Subtle elevation effects

### Responsive Design
- **Mobile First** - Optimized for mobile devices
- **Breakpoints** - Standard responsive breakpoints
- **Touch Friendly** - Large touch targets
- **Performance** - Optimized for all devices

### Accessibility
- **WCAG Compliance** - Web Content Accessibility Guidelines
- **Keyboard Navigation** - Full keyboard support
- **Screen Readers** - ARIA labels and descriptions
- **Color Contrast** - High contrast ratios

## 🔧 Backend Integration

### FastAPI Backend Requirements
The frontend is specifically designed to work with your FastAPI backend using these exact endpoints:

#### Authentication Endpoints
- `POST /auth/register` - User registration with email/phone
- `POST /auth/login` - User login with JWT tokens
- `POST /auth/request-otp` - Request OTP for verification/password reset
- `POST /auth/verify-otp` - Verify OTP codes
- `GET /auth/me` - Get current user information
- `POST /auth/logout` - User logout
- `POST /auth/refresh` - Refresh JWT tokens

#### User Management Endpoints
- `GET /user/profile` - Get user profile
- `PUT /user/profile` - Update user profile
- `PUT /user/health` - Update health information
- `PUT /user/password` - Change password

#### Master Data Endpoints
- `GET /master-data` - Get all master data (auto-fetched on login)
- `GET /master-data/{type}` - Get specific master data type

#### Required Request Headers
Every API request includes these headers:
- `app_type`: "web" (from `VITE_APP_TYPE`)
- `build_number`: "1" (from `VITE_BUILD_NUMBER`)
- `Authorization`: "Bearer <token>" (for authenticated requests)

### CORS Configuration Fix
If you're getting CORS errors, see `FASTAPI_CORS_FIX.md` for the complete solution. The key fix:

```env
# ❌ Wrong (with quotes and brackets)
CORS_ORIGINS=["http://localhost:3000","http://localhost:8000"]

# ✅ Correct (comma-separated)
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### Master Data Integration
The frontend automatically fetches master data (genders, blood types, exercise levels, etc.) in the background after login and caches it for 24 hours. This data is used throughout forms and dropdowns.

## 🚀 Deployment

### Build for Production
```bash
npm run build
# or
yarn build
```

### Environment Variables
Ensure all production environment variables are set:
- API endpoints
- Authentication keys
- Payment gateway keys
- Analytics IDs

### Deployment Platforms
The application can be deployed to:
- **Vercel** - Recommended for React apps (remember to set environment variables)
- **Netlify** - Simple static hosting
- **AWS S3 + CloudFront** - Scalable solution
- **Docker** - Containerized deployment

**Important:** Make sure your production backend has proper CORS configuration for your deployed frontend domain.

## 🧪 Testing & Development

### Quick Setup Script
```bash
npm run setup  # Automated setup with environment check
```

### Development Commands
```bash
npm run dev         # Start development server
npm run health      # Check backend connectivity
npm run build       # Build for production
npm run preview     # Preview production build
npm run lint        # Check code quality
```

### API Integration Testing
The app includes built-in API health checks and error handling:
- Automatic token refresh on expiry
- Network error recovery with user-friendly messages
- Master data caching and background updates
- Graceful degradation when backend is unavailable

### Test Coverage
- Authentication flow (register → verify OTP → login)
- Master data fetching and caching
- Form validations with backend integration
- Error handling and user feedback

## 📱 Progressive Web App (PWA)

The application includes PWA features:
- **Service Worker** - Offline functionality
- **App Manifest** - Install on device
- **Push Notifications** - Important updates
- **Background Sync** - Sync when online

## 🔧 Development

### Development Server
```bash
npm run dev
```

### Code Formatting
```bash
npm run lint
npm run format
```

### Pre-commit Hooks
- ESLint for code quality
- Prettier for formatting
- Type checking
- Test validation

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Coding Standards
- Use functional components with hooks
- Follow ESLint and Prettier configurations
- Write meaningful commit messages
- Include tests for new features
- Update documentation

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, email support@medvault.com or join our Slack channel.

### Documentation
- [API Documentation](https://documenter.getpostman.com/view/49488394/2sB3Wnv1Ve)
- [FastAPI CORS Fix Guide](./FASTAPI_CORS_FIX.md)
- [Component Library](./docs/components.md)
- [Deployment Guide](./docs/deployment.md)

## 🚧 Roadmap

### Backend Integration Status
- [x] FastAPI authentication endpoints
- [x] OTP-based verification system  
- [x] JWT token management with refresh
- [x] Master data API integration
- [x] User profile and health data management
- [x] CORS configuration guide
- [x] Request headers (app_type, build_number)
- [ ] File upload endpoints for documents
- [ ] Document management APIs
- [ ] Subscription/payment endpoints
- [ ] Real-time notifications

### Frontend Features
- [x] Complete authentication flow with OTP
- [x] Master data integration and caching
- [x] Multi-step forms with validation
- [x] Responsive design with mobile support
- [x] Error handling and user feedback
- [ ] Document upload and management UI
- [ ] Advanced search and filtering
- [ ] Mobile application (React Native)
- [ ] AI-powered health insights
- [ ] Multi-language support
- [ ] Family account management
- [ ] Healthcare provider portal

### Performance Improvements
- [ ] Code splitting optimization
- [ ] Image optimization
- [ ] Bundle size reduction
- [ ] Lazy loading implementation

---

**MedVault** - Secure Medical Records Management