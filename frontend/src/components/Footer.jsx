import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { pageContentAPI } from '../utils/api';

const Footer = () => {
  const { t, i18n } = useTranslation();
  const [email, setEmail] = useState('');
  const [contactInfo, setContactInfo] = useState(null);

  useEffect(() => {
    fetchContactInfo();
  }, []);

  const fetchContactInfo = async () => {
    try {
      const response = await pageContentAPI.getOne('contact_info');
      setContactInfo(response.data);
    } catch (error) {
      console.error('Failed to fetch contact info:', error);
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    // Newsletter subscription logic
    alert(t('footer.subscribe'));
    setEmail('');
  };

  const currentYear = new Date().getFullYear();
  const lang = i18n.language;
  const info = contactInfo?.[`value_${lang}`] || {};

  return (
    <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-white" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-2xl font-bold text-[#2EC866] mb-4" style={{ fontFamily: 'var(--font-header)' }}>
              SRAPP
            </h3>
            <p className="text-gray-300 mb-4">
              {info.company || 'SRAPP Photo Products'}
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-300 hover:text-[#2EC866] transition">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-300 hover:text-[#2EC866] transition">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-300 hover:text-[#2EC866] transition">
                <Twitter className="h-5 w-5" />
              </a>
              {info.whatsapp && (
                <a href={info.whatsapp} className="text-gray-300 hover:text-[#2EC866] transition">
                  <MessageCircle className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4" style={{ fontFamily: 'var(--font-header)' }}>
              {t('footer.products')}
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/products" className="text-gray-300 hover:text-[#2EC866] transition">
                  {t('nav.products')}
                </Link>
              </li>
              <li>
                <Link to="/articles" className="text-gray-300 hover:text-[#2EC866] transition">
                  {t('nav.articles')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-300 hover:text-[#2EC866] transition">
                  {t('nav.contact')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-4" style={{ fontFamily: 'var(--font-header)' }}>
              {t('footer.contact')}
            </h4>
            <ul className="space-y-2">
              {info.address && (
                <li className="flex items-start space-x-2">
                  <MapPin className="h-5 w-5 text-[#2EC866] mt-0.5" />
                  <span className="text-gray-300">{info.address}</span>
                </li>
              )}
              {info.phone && (
                <li className="flex items-center space-x-2">
                  <Phone className="h-5 w-5 text-[#2EC866]" />
                  <span className="text-gray-300">{info.phone}</span>
                </li>
              )}
              {info.email && (
                <li className="flex items-center space-x-2">
                  <Mail className="h-5 w-5 text-[#2EC866]" />
                  <span className="text-gray-300">{info.email}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-lg font-semibold mb-4" style={{ fontFamily: 'var(--font-header)' }}>
              {t('footer.newsletter')}
            </h4>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <Input
                type="email"
                placeholder={t('footer.emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-gray-800 border-gray-700 text-white"
                data-testid="newsletter-input"
              />
              <Button type="submit" className="w-full" data-testid="newsletter-subscribe">
                {t('footer.subscribe')}
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-8 pt-8 text-center">
          <p className="text-gray-400">
            © {currentYear} SRAPP. {t('footer.allRightsReserved')}.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;