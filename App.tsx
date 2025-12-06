import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Pages
import { Login, Register } from './pages/Auth';
import { Overview } from './pages/Overview';
import { ChatbotList } from './pages/ChatbotList';
import { Settings } from './pages/Settings';
import { ChatbotDetail } from './pages/ChatbotDetail';
import { CreateChatbot } from './pages/CreateChatbot';
import { Layout } from './components/Layout';

const queryClient = new QueryClient();

// Protected Route Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (!isAuthenticated && !isLoading) {
    return <Navigate to="/login" replace />;
  }

  return <Layout>{children}</Layout>;
};

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* New Overview Dashboard */}
            <Route path="/" element={
                <ProtectedRoute>
                    <Overview />
                </ProtectedRoute>
            } />
            
            {/* List Chatbots */}
            <Route path="/chatbots" element={
                <ProtectedRoute>
                    <ChatbotList />
                </ProtectedRoute>
            } />
            
            {/* Create Chatbot */}
            <Route path="/chatbots/new" element={
                <ProtectedRoute>
                    <CreateChatbot />
                </ProtectedRoute>
            } />

            {/* Chatbot Detail (Config, KB, Playground, Evaluation) */}
            <Route path="/chatbots/:id" element={
                <ProtectedRoute>
                    <ChatbotDetail />
                </ProtectedRoute>
            } />

            {/* Tenant Settings */}
            <Route path="/settings" element={
                <ProtectedRoute>
                    <Settings />
                </ProtectedRoute>
            } />
            
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
};

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <HashRouter>
              <AppRoutes />
          </HashRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;