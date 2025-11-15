import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';

const ProductModal = ({ product, isOpen, onClose }) => {
  const { i18n, t } = useTranslation();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const lang = i18n.language;

  if (!product) return null;

  const images = product.images || [];
  const specs = product.specs || [];

  const nextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const formatPrice = (amount, currency) => {
    if (!amount) return null;
    return new Intl.NumberFormat(lang === 'id' ? 'id-ID' : 'en-US', {
      style: 'currency',
      currency: currency || 'IDR'
    }).format(amount);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] p-0" data-testid="product-modal">
        <div className="grid md:grid-cols-2 gap-6 p-6">
          {/* Left: Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden group">
              {images.length > 0 ? (
                <>
                  <img
                    src={images[selectedImageIndex]?.url}
                    alt={images[selectedImageIndex]?.[`alt_${lang}`] || product[`name_${lang}`]}
                    className="w-full h-full object-cover"
                    data-testid="modal-main-image"
                  />
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                        data-testid="prev-image-button"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                        data-testid="next-image-button"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No image available
                </div>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((img, index) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                      index === selectedImageIndex
                        ? 'border-[#2EC866]'
                        : 'border-gray-200 hover:border-gray-400'
                    }`}
                    data-testid={`thumbnail-${index}`}
                  >
                    <img
                      src={img.url}
                      alt={img[`alt_${lang}`]}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Details */}
          <ScrollArea className="h-[calc(90vh-3rem)] pr-4">
            <div className="space-y-6">
              {/* Title & Summary */}
              <div>
                <h2 className="text-3xl font-bold mb-2" style={{ fontFamily: 'var(--font-header)' }} data-testid="modal-product-name">
                  {product[`name_${lang}`]}
                </h2>
                {product[`summary_${lang}`] && (
                  <p className="text-gray-600" data-testid="modal-product-summary">
                    {product[`summary_${lang}`]}
                  </p>
                )}
              </div>

              {/* Price */}
              {product.price_amount && (
                <div className="text-2xl font-bold text-[#2EC866]" data-testid="modal-product-price">
                  {formatPrice(product.price_amount, product.price_currency)}
                </div>
              )}

              {/* Description */}
              {product[`description_${lang}`] && (
                <div>
                  <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-header)' }}>
                    {lang === 'id' ? 'Deskripsi' : 'Description'}
                  </h3>
                  <p className="text-gray-700" data-testid="modal-product-description">
                    {product[`description_${lang}`]}
                  </p>
                </div>
              )}

              {/* Specifications */}
              {specs.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3" style={{ fontFamily: 'var(--font-header)' }}>
                    {lang === 'id' ? 'Spesifikasi' : 'Specifications'}
                  </h3>
                  <div className="space-y-2" data-testid="modal-product-specs">
                    {specs.map((spec) => (
                      <div key={spec.id} className="flex justify-between py-2 border-b border-gray-200">
                        <span className="font-medium text-gray-700">{spec[`key_${lang}`]}</span>
                        <span className="text-gray-600">{spec[`value_${lang}`]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CTA Button */}
              <Button className="w-full" size="lg" data-testid="modal-contact-sales">
                {t('common.contactSales')}
              </Button>
            </div>
          </ScrollArea>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-full bg-white/90 hover:bg-white transition"
          data-testid="modal-close-button"
        >
          <X className="h-5 w-5" />
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default ProductModal;