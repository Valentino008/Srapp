import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, FileText, FolderTree, TrendingUp } from 'lucide-react';
import { categoriesAPI, productsAPI, articlesAPI } from '../../utils/api';
import { Card } from '../../components/ui/card';

const Dashboard = () => {
  const [stats, setStats] = useState({
    categories: 0,
    products: 0,
    articles: 0,
    publishedArticles: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [categoriesRes, productsRes, articlesRes] = await Promise.all([
        categoriesAPI.getAll(),
        productsAPI.getAll({}),
        articlesAPI.getAll({})
      ]);

      setStats({
        categories: categoriesRes.data.length,
        products: productsRes.data.length,
        articles: articlesRes.data.length,
        publishedArticles: articlesRes.data.filter(a => a.status === 'published').length
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const statCards = [
    {
      title: 'Categories',
      value: stats.categories,
      icon: FolderTree,
      color: 'text-[#2EC866]',
      bg: 'bg-[#2EC866]/10',
      link: '/admin/categories'
    },
    {
      title: 'Products',
      value: stats.products,
      icon: Package,
      color: 'text-[#0A47A1]',
      bg: 'bg-[#0A47A1]/10',
      link: '/admin/products'
    },
    {
      title: 'Articles',
      value: stats.articles,
      icon: FileText,
      color: 'text-[#F6B400]',
      bg: 'bg-[#F6B400]/10',
      link: '/admin/articles'
    },
    {
      title: 'Published',
      value: stats.publishedArticles,
      icon: TrendingUp,
      color: 'text-[#177C22]',
      bg: 'bg-[#177C22]/10',
      link: '/admin/articles'
    }
  ];

  return (
    <div data-testid="admin-dashboard">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'var(--font-header)' }}>
          Dashboard
        </h1>
        <p className="text-gray-600">Welcome to SRAPP Admin Panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Link key={index} to={stat.link} data-testid={`stat-card-${stat.title.toLowerCase()}`}>
              <Card className="p-6 hover:shadow-lg transition cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 ${stat.bg} rounded-lg flex items-center justify-center`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-md">
        <h2 className="text-2xl font-bold mb-6" style={{ fontFamily: 'var(--font-header)' }}>
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/admin/products"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-[#2EC866] hover:bg-[#2EC866]/5 transition"
          >
            <Package className="h-6 w-6 text-[#2EC866] mb-2" />
            <h3 className="font-semibold mb-1">Manage Products</h3>
            <p className="text-sm text-gray-600">Add, edit, or delete products</p>
          </Link>
          <Link
            to="/admin/articles"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-[#0A47A1] hover:bg-[#0A47A1]/5 transition"
          >
            <FileText className="h-6 w-6 text-[#0A47A1] mb-2" />
            <h3 className="font-semibold mb-1">Manage Articles</h3>
            <p className="text-sm text-gray-600">Create and publish articles</p>
          </Link>
          <Link
            to="/admin/page-content"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-[#F6B400] hover:bg-[#F6B400]/5 transition"
          >
            <FolderTree className="h-6 w-6 text-[#F6B400] mb-2" />
            <h3 className="font-semibold mb-1">Edit Page Content</h3>
            <p className="text-sm text-gray-600">Update homepage and other pages</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;