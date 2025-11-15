import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import { AuthProvider } from './utils/authContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ArticlesPage from './pages/ArticlesPage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/admin/LoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import './App.css';

function App() {
  useEffect(() => {
    const savedLang = localStorage.getItem('language');
    if (!savedLang) {
      localStorage.setItem('language', 'id');
    }
  }, []);

  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Public Routes with Navbar/Footer */}
            <Route
              path="/*"
              element={
                <>
                  <Navbar />
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/products" element={<ProductsPage />} />
                    <Route path="/articles" element={<ArticlesPage />} />
                    <Route path="/articles/:slug" element={<ArticleDetailPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                  </Routes>
                  <Footer />
                </>
              }
            />

            {/* Admin Login (no layout) */}
            <Route path="/admin/login" element={<LoginPage />} />

            {/* Admin Routes with Admin Layout */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route
                path="categories"
                element={
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold mb-4">Categories Management</h2>
                    <p className="text-gray-600">Coming soon - Full CRUD interface</p>
                  </div>
                }
              />
              <Route
                path="products"
                element={
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold mb-4">Products Management</h2>
                    <p className="text-gray-600">Coming soon - Full CRUD interface</p>
                  </div>
                }
              />
              <Route
                path="articles"
                element={
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold mb-4">Articles Management</h2>
                    <p className="text-gray-600">Coming soon - Full CRUD interface</p>
                  </div>
                }
              />
              <Route
                path="page-content"
                element={
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold mb-4">Page Content Management</h2>
                    <p className="text-gray-600">Coming soon - Full CRUD interface</p>
                  </div>
                }
              />
            </Route>
          </Routes>

          <Toaster position="top-right" richColors />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
