import React from 'react';
import { Link, Outlet, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../../utils/authContext';
import {
  LayoutDashboard,
  Package,
  FileText,
  FolderTree,
  Settings,
  Home
} from 'lucide-react';

const AdminLayout = () => {
  const location = useLocation();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { path: '/admin/categories', label: 'Categories', icon: FolderTree },
    { path: '/admin/products', label: 'Products', icon: Package },
    { path: '/admin/articles', label: 'Articles', icon: FileText },
    { path: '/admin/page-content', label: 'Page Content', icon: Settings },
  ];

  const isActive = (path, exact = false) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="admin-layout">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 z-10">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200">
            <Link to="/" className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-[#2EC866]" style={{ fontFamily: 'var(--font-header)' }}>
                SRAPP
              </h1>
            </Link>
            <p className="text-sm text-gray-500 mt-1">Admin Panel</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                    isActive(item.path, item.exact)
                      ? 'bg-[#2EC866] text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  data-testid={`admin-nav-${item.path.split('/').pop()}`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Info */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-[#2EC866] rounded-full flex items-center justify-center text-white font-semibold">
                {user.email[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user.email}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
            </div>
            <Link to="/">
              <button className="flex items-center justify-center space-x-2 w-full px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition">
                <Home className="h-4 w-4" />
                <span>Back to Website</span>
              </button>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;