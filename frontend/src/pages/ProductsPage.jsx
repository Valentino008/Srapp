import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { categoriesAPI, productsAPI } from '../utils/api';
import ProductModal from '../components/ProductModal';

const ProductsPage = () => {
  const { t, i18n } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const lang = i18n.language;

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, searchQuery]);

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getAll(true);
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const params = { is_active: true };
      if (selectedCategory) params.category_id = selectedCategory;
      if (searchQuery) params.q = searchQuery;
      const response = await productsAPI.getAll(params);
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  const openProductModal = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-white" data-testid="products-page">
      {/* Page Header */}
      <div className="bg-[#2EC866] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-5xl font-bold" style={{ fontFamily: 'var(--font-header)' }}>
            {lang === 'id' ? 'KATALOG PRODUK' : 'PRODUCT CATALOGUE'}
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Sidebar */}
          <aside className="lg:w-80 flex-shrink-0">
            <div className="bg-gray-50 border border-gray-200 p-6 sticky top-24">
              {/* Search */}
              <div className="mb-8">
                <label className="block text-lg font-bold mb-3" style={{ fontFamily: 'var(--font-header)' }}>
                  {t('common.search')}
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder={t('common.searchPlaceholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 border-gray-300"
                    data-testid="product-search-input"
                  />
                </div>
              </div>

              {/* Categories */}
              <div>
                <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'var(--font-header)' }}>
                  {lang === 'id' ? 'KATEGORI' : 'CATEGORIES'}
                </h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`w-full text-left px-4 py-3 border-l-4 transition font-medium ${
                      selectedCategory === null
                        ? 'border-[#2EC866] bg-[#2EC866]/10 text-[#2EC866]'
                        : 'border-transparent text-gray-700 hover:border-gray-300 hover:bg-gray-100'
                    }`}
                    data-testid="category-all"
                  >
                    {lang === 'id' ? 'Semua Produk' : 'All Products'}
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`w-full text-left px-4 py-3 border-l-4 transition font-medium ${
                        selectedCategory === category.id
                          ? 'border-[#2EC866] bg-[#2EC866]/10 text-[#2EC866]'
                          : 'border-transparent text-gray-700 hover:border-gray-300 hover:bg-gray-100'
                      }`}
                      data-testid={`category-${category.slug}`}
                    >
                      {category[`name_${lang}`]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <main className="flex-1">
            {products.length === 0 ? (
              <div className="text-center py-12" data-testid="no-products">
                <p className="text-gray-500">
                  {lang === 'id' ? 'Tidak ada produk ditemukan' : 'No products found'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white border border-gray-200 overflow-hidden hover:shadow-xl transition cursor-pointer group"
                    onClick={() => openProductModal(product)}
                    data-testid={`product-card-${product.slug}`}
                  >
                    <div className="aspect-square bg-gray-50 overflow-hidden">
                      {product.images?.[0] && (
                        <img
                          src={product.images[0].url}
                          alt={product[`name_${lang}`]}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      )}
                    </div>
                    <div className="p-6 text-center">
                      <h3 className="text-xl font-bold mb-3" style={{ fontFamily: 'var(--font-header)' }}>
                        {product[`name_${lang}`]}
                      </h3>
                      <p className="text-gray-600 mb-4 line-clamp-2">{product[`summary_${lang}`]}</p>
                      {product.price_amount && (
                        <p className="text-xl font-bold text-[#2EC866] mb-4">
                          {new Intl.NumberFormat(lang === 'id' ? 'id-ID' : 'en-US', {
                            style: 'currency',
                            currency: product.price_currency || 'IDR'
                          }).format(product.price_amount)}
                        </p>
                      )}
                      <Button className="w-full bg-[#2EC866] hover:bg-[#177C22]">
                        LEARN MORE
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Product Modal */}
      <ProductModal
        product={selectedProduct}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};

export default ProductsPage;