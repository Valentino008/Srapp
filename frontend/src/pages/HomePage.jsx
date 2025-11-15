import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ShieldCheck, Truck, Award } from 'lucide-react';
import { Button } from '../components/ui/button';
import { pageContentAPI, productsAPI } from '../utils/api';
import ProductModal from '../components/ProductModal';

const HomePage = () => {
  const { t, i18n } = useTranslation();
  const [content, setContent] = useState({});
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const lang = i18n.language;

  useEffect(() => {
    fetchContent();
    fetchFeaturedProducts();
  }, []);

  const fetchContent = async () => {
    try {
      const response = await pageContentAPI.getAll();
      const contentMap = {};
      response.data.forEach(item => {
        contentMap[item.key] = item[`value_${lang}`];
      });
      setContent(contentMap);
    } catch (error) {
      console.error('Failed to fetch content:', error);
    }
  };

  const fetchFeaturedProducts = async () => {
    try {
      const response = await productsAPI.getAll({ is_active: true });
      setFeaturedProducts(response.data.filter(p => p.is_featured).slice(0, 3));
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  const openProductModal = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const guaranteeIcons = {
    'shield-check': ShieldCheck,
    'truck': Truck,
    'award': Award
  };

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#2EC866]/10 via-white to-[#0A47A1]/5 py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-6">
            <h1
              className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900"
              style={{ fontFamily: 'var(--font-header)' }}
              data-testid="hero-headline"
            >
              {content.hero_headline || (lang === 'id' ? 'Solusi Kertas Foto Premium' : 'Premium Photo Paper Solutions')}
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto" data-testid="hero-subtext">
              {content.hero_subtext || (lang === 'id' ? 'Produk kertas berkualitas profesional untuk semua kebutuhan cetak Anda' : 'Professional quality paper products for all your printing needs')}
            </p>
            <div className="flex justify-center gap-4">
              <Link to="/products">
                <Button size="lg" className="group" data-testid="hero-cta">
                  {content.hero_cta || t('nav.products')}
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Guarantee Section */}
      {content.guarantee_items && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {content.guarantee_items.map((item, index) => {
                const Icon = guaranteeIcons[item.icon] || ShieldCheck;
                return (
                  <div
                    key={index}
                    className="flex flex-col items-center text-center p-6 rounded-xl bg-gradient-to-br from-[#2EC866]/5 to-white border border-[#2EC866]/20 hover:shadow-lg transition"
                    data-testid={`guarantee-item-${index}`}
                  >
                    <div className="w-16 h-16 bg-[#2EC866] rounded-full flex items-center justify-center mb-4">
                      <Icon className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'var(--font-header)' }}>
                      {item.title}
                    </h3>
                    <p className="text-gray-600">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4" style={{ fontFamily: 'var(--font-header)' }}>
              {lang === 'id' ? 'Produk Unggulan' : 'Featured Products'}
            </h2>
            <p className="text-gray-600">
              {lang === 'id' ? 'Jelajahi produk terbaik kami' : 'Explore our best products'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition group"
                data-testid={`featured-product-${product.slug}`}
              >
                <div className="aspect-square bg-gray-100 overflow-hidden">
                  {product.images?.[0] && (
                    <img
                      src={product.images[0].url}
                      alt={product[`name_${lang}`]}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                    />
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'var(--font-header)' }}>
                    {product[`name_${lang}`]}
                  </h3>
                  <p className="text-gray-600 mb-4 line-clamp-2">{product[`summary_${lang}`]}</p>
                  <Button
                    onClick={() => openProductModal(product)}
                    className="w-full"
                    data-testid={`view-product-${product.slug}`}
                  >
                    {t('common.viewDetails')}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/products">
              <Button variant="outline" size="lg" data-testid="view-all-products">
                {lang === 'id' ? 'Lihat Semua Produk' : 'View All Products'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Product Modal */}
      <ProductModal
        product={selectedProduct}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};

export default HomePage;