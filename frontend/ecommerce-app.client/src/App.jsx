import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import MainLayout from './components/MainLayout'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ConfirmEmailPage from './pages/auth/ConfirmEmailPage'
import RegisterSuccessPage from './pages/auth/RegisterSuccessPage'
import ProfilePage from './pages/profile/ProfilePage'
import ProtectedRoute from './routes/ProtectedRoute';
import GuestRoute from './routes/GuestRoute';

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        path: '/',
        element: <Navigate to="/wall" replace />,
      },
      {
        path: '/login',
        element: (
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        ),
      },
      {
        path: '/register',
        element: (
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        ),
      },
      {
        path: '/confirm-email',
        element: <ConfirmEmailPage />,
      },
      {
        path: '/register-success',
        element: <RegisterSuccessPage />,
      },
      {
        path: '/wall',
        element: (
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-slate-100 mb-2">Wall</h1>
            <p className="text-slate-400 text-sm">WallPosts coming soon.</p>
          </div>
        )
      },
      {
        path: '/profile',
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      }
    ]
  },
  {
    path: '*',
    element: <Navigate to="/wall" replace />, 
  },
]);

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}