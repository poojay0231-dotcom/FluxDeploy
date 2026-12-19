import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import HomePage from './pages/public/HomePage';
import ContactPage from './pages/public/ContactPage';
import { BlogPage, DocumentationPage, IntegrationsPage, PlatformPage, PricingPage, ResourcesPage, SolutionsPage } from './pages/public/ContentPages';
import { ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage } from './pages/public/AuthPages';
import AppShell from './layouts/AppShell';
import { ToastProvider } from './components/ToastProvider';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="full-state">Loading ReleasePilot...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/platform" element={<PlatformPage />} />
              <Route path="/solutions" element={<SolutionsPage />} />
              <Route path="/solutions/devops-teams" element={<SolutionsPage />} />
              <Route path="/solutions/platform-engineering" element={<SolutionsPage />} />
              <Route path="/solutions/software-development-teams" element={<SolutionsPage />} />
              <Route path="/solutions/enterprise" element={<SolutionsPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/integrations" element={<IntegrationsPage />} />
              <Route path="/customers" element={<SolutionsPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/documentation" element={<DocumentationPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="/*" element={<ProtectedRoute><AppShell /></ProtectedRoute>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
