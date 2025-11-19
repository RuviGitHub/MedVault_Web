import { Navigate, useLocation } from 'react-router-dom'
import { Spin } from 'antd'
import { useAuth } from '../../contexts/AuthContext'

const ProtectedRoute = ({ children, requiredRole = null, requiredPermission = null }) => {
  const { isAuthenticated, loading, user, hasRole, hasPermission } = useAuth()
  const location = useLocation()

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          background: '#f5f7fa'
        }}
      >
        <Spin size="large" />
      </div>
    )
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Check role-based access
  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          background: '#f5f7fa',
          textAlign: 'center'
        }}
      >
        <h2 style={{ color: '#ff4d4f', marginBottom: 16 }}>Access Denied</h2>
        <p style={{ color: '#666', marginBottom: 24 }}>
          You don't have the required role ({requiredRole}) to access this page.
        </p>
        <Navigate to="/dashboard" replace />
      </div>
    )
  }

  // Check permission-based access
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          background: '#f5f7fa',
          textAlign: 'center'
        }}
      >
        <h2 style={{ color: '#ff4d4f', marginBottom: 16 }}>Access Denied</h2>
        <p style={{ color: '#666', marginBottom: 24 }}>
          You don't have the required permission to access this page.
        </p>
        <Navigate to="/dashboard" replace />
      </div>
    )
  }

  // User is authenticated and has required permissions
  return children
}

export default ProtectedRoute
