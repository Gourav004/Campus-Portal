import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/layout/layout";
import { ProtectedRoute } from "./components/auth/protected-route";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import Applications from "./pages/Applications";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import { useAuthStore } from "./store/auth";

const queryClient = new QueryClient();

// Create an inner component that can safely use Router hooks
const AppRoutes = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      
      {/* Protected Routes */}
      <Route path="/" element={
        isAuthenticated ? (
          <Layout>
            <Navigate to="/dashboard" replace />
          </Layout>
        ) : (
          <Navigate to="/login" replace />
        )
      } />
            
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/jobs" element={
              <ProtectedRoute allowedRoles={['student', 'admin', 'recruiter']}>
                <Layout>
                  <Jobs />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/applications" element={
              <ProtectedRoute allowedRoles={['student', 'admin', 'recruiter']}>
                <Layout>
                  <Applications />
                </Layout>
              </ProtectedRoute>
            } />
            
            {/* Placeholder for other protected routes */}
            <Route path="/students" element={
              <ProtectedRoute allowedRoles={['admin', 'mentor', 'recruiter']}>
                <Layout>
                  <div className="p-6">
                    <h1 className="text-2xl font-bold">Students - Coming Soon</h1>
                  </div>
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/approvals" element={
              <ProtectedRoute allowedRoles={['mentor']}>
                <Layout>
                  <div className="p-6">
                    <h1 className="text-2xl font-bold">Approvals - Coming Soon</h1>
                  </div>
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/calendar" element={
              <ProtectedRoute>
                <Layout>
                  <div className="p-6">
                    <h1 className="text-2xl font-bold">Calendar - Coming Soon</h1>
                  </div>
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/companies" element={
              <ProtectedRoute allowedRoles={['admin', 'recruiter']}>
                <Layout>
                  <div className="p-6">
                    <h1 className="text-2xl font-bold">Companies - Coming Soon</h1>
                  </div>
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/analytics" element={
              <ProtectedRoute allowedRoles={['admin', 'mentor']}>
                <Layout>
                  <div className="p-6">
                    <h1 className="text-2xl font-bold">Analytics - Coming Soon</h1>
                  </div>
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/profile" element={
              <ProtectedRoute>
                <Layout>
                  <Profile />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/settings" element={
              <ProtectedRoute>
                <Layout>
                  <div className="p-6">
                    <h1 className="text-2xl font-bold">Settings - Coming Soon</h1>
                  </div>
                </Layout>
              </ProtectedRoute>
            } />
            
            {/* Catch-all route */}
            <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
