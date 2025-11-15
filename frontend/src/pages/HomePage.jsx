import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ShieldCheck, Truck, Award, MapPin, Phone, Mail } from 'lucide-react';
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
      setFeaturedProducts(response.data.filter(p => p.is_featured).slice(0, 6));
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

  const contactInfo = content.contact_info || {};

  return (
    <div className="min-h-screen bg-white" data-testid="home-page">
      {/* Hero Section - Full width image with overlay */}
      <section className="relative h-[600px] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30 z-10"></div>
        <img
          src="https://images.unsplash.com/photo-1586864387789-628af9feed72?w=1920&h=600&fit=crop"
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-20 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-2xl">
              <h1
                className="text-5xl sm:text-6xl font-bold text-white mb-6"
                style={{ fontFamily: 'var(--font-header)' }}
                data-testid="hero-headline"
              >
                {content.hero_headline || 'SRAPP is ready to provide the right solution according to your needs'}
              </h1>
              <p className="text-xl text-white/90 mb-8" data-testid="hero-subtext">
                {content.hero_subtext || 'Professional quality paper products for all your printing needs'}
              </p>
              <Link to="/products">
                <Button size="lg" className="bg-[#2EC866] hover:bg-[#177C22] text-white px-8 py-6 text-lg" data-testid="hero-cta">
                  LEARN MORE
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About Us Section - Two column layout */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <img
                src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=600&h=400&fit=crop"
                alt="About Us"
                className="rounded-lg shadow-xl w-full"
              />
            </div>
            <div>
              <h2 className="text-4xl font-bold mb-6" style={{ fontFamily: 'var(--font-header)' }}>
                {lang === 'id' ? 'Tentang Kami' : 'ABOUT US'}
              </h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-semibold mb-3 text-[#2EC866]">
                    {lang === 'id' ? 'Siapa Kami' : 'WHO WE ARE'}
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {lang === 'id'
                      ? 'SRAPP adalah perusahaan terkemuka yang menyediakan solusi kertas foto berkualitas tinggi untuk berbagai kebutuhan cetak profesional.'
                      : 'SRAPP is a leading company providing high-quality photo paper solutions for various professional printing needs.'}
                  </p>
                </div>
                <div>
                  <h3 className="text-2xl font-semibold mb-3 text-[#2EC866]">
                    {lang === 'id' ? 'VISI KAMI' : 'OUR VISION'}
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {lang === 'id'
                      ? 'Menjadi pemimpin industri dalam solusi kertas foto inovatif yang memenuhi standar internasional.'
                      : 'To become an industry leader in innovative photo paper solutions that meet international standards.'}
                  </p>
                </div>
                <div>
                  <h3 className="text-2xl font-semibold mb-3 text-[#2EC866]">
                    {lang === 'id' ? 'MISI KAMI' : 'OUR MISSION'}
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {lang === 'id'
                      ? 'Memberikan produk berkualitas tinggi dengan harga terjangkau dan layanan pelanggan yang luar biasa.'
                      : 'Deliver high-quality products at affordable prices with exceptional customer service.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guarantee Section - 3 cards */}
      {content.guarantee_items && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-4xl font-bold text-center mb-12" style={{ fontFamily: 'var(--font-header)' }}>
              {lang === 'id' ? 'Kami Jamin' : 'WE GUARANTEE'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {content.guarantee_items.map((item, index) => {
                const Icon = guaranteeIcons[item.icon] || ShieldCheck;
                return (
                  <div
                    key={index}
                    className="bg-white p-8 rounded-lg shadow-md hover:shadow-xl transition text-center"
                    data-testid={`guarantee-item-${index}`}
                  >
                    <div className="w-16 h-16 bg-[#2EC866] rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'var(--font-header)' }}>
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

      {/* Product Catalogue */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4" style={{ fontFamily: 'var(--font-header)' }}>
              {lang === 'id' ? 'Katalog Produk' : 'PRODUCT CATALOGUE'}
            </h2>
            <p className="text-gray-600 text-lg">
              {lang === 'id' ? 'Jelajahi koleksi lengkap produk kami' : 'Explore our complete product collection'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-xl transition cursor-pointer"
                onClick={() => openProductModal(product)}
                data-testid={`featured-product-${product.slug}`}
              >
                <div className="aspect-square bg-gray-50 overflow-hidden">
                  {product.images?.[0] && (
                    <img
                      src={product.images[0].url}
                      alt={product[`name_${lang}`]}
                      className="w-full h-full object-cover hover:scale-105 transition duration-300"
                    />
                  )}
                </div>
                <div className="p-6 text-center">
                  <h3 className="text-xl font-bold mb-3" style={{ fontFamily: 'var(--font-header)' }}>
                    {product[`name_${lang}`]}
                  </h3>
                  <p className="text-gray-600 mb-4 line-clamp-2">{product[`summary_${lang}`]}</p>
                  <Button
                    className="w-full bg-[#2EC866] hover:bg-[#177C22]"
                    data-testid={`view-product-${product.slug}`}
                  >
                    LEARN MORE
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/products">
              <Button
                size="lg"
                className="bg-[#2EC866] hover:bg-[#177C22] px-8 py-6 text-lg"
                data-testid="view-all-products"
              >
                {lang === 'id' ? 'Lihat Semua Produk' : 'VIEW ALL PRODUCTS'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Contact & Location Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Information */}
            <div>
              <h2 className="text-4xl font-bold mb-8" style={{ fontFamily: 'var(--font-header)' }}>
                {lang === 'id' ? 'Hubungi Kami' : 'GET IN TOUCH'}
              </h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#2EC866] rounded-full flex items-center justify-center flex-shrink-0">
                    <Mail className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Email</h3>
                    <p className="text-gray-600">{contactInfo.email || 'info@srapp.com'}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#2EC866] rounded-full flex items-center justify-center flex-shrink-0">
                    <Phone className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{lang === 'id' ? 'Telepon' : 'Phone'}</h3>
                    <p className="text-gray-600">{contactInfo.phone || '+62 21 1234 5678'}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#2EC866] rounded-full flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{lang === 'id' ? 'Alamat' : 'Address'}</h3>
                    <p className="text-gray-600">{contactInfo.address || 'Jakarta, Indonesia'}</p>
                  </div>
                </div>
              </div>
              <div className="mt-8">
                <Link to="/contact">
                  <Button size="lg" className="bg-[#2EC866] hover:bg-[#177C22] w-full sm:w-auto">
                    {lang === 'id' ? 'Hubungi Penjualan' : 'CONTACT SALES'}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Map */}
            <div>
              <h2 className="text-4xl font-bold mb-8" style={{ fontFamily: 'var(--font-header)' }}>
                {lang === 'id' ? 'Temukan Kami' : 'FIND US'}
              </h2>
              <div className="bg-gray-200 rounded-lg h-96 flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <MapPin className="h-12 w-12 mx-auto mb-2" />
                  <p>{lang === 'id' ? 'Peta Lokasi' : 'Location Map'}</p>
                </div>
              </div>
            </div>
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