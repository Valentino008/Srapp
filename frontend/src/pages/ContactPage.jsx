import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { pageContentAPI } from '../utils/api';
import { toast } from 'sonner';

const ContactPage = () => {
  const { t, i18n } = useTranslation();
  const [contactInfo, setContactInfo] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const lang = i18n.language;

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

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success(lang === 'id' ? 'Pesan terkirim!' : 'Message sent!');
    setFormData({ name: '', email: '', message: '' });
  };

  const info = contactInfo?.[`value_${lang}`] || {};

  return (
    <div className="min-h-screen bg-gray-50" data-testid="contact-page">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-[#2EC866] to-[#177C22] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-4" style={{ fontFamily: 'var(--font-header)' }}>
            {lang === 'id' ? 'Hubungi Kami' : 'Contact Us'}
          </h1>
          <p className="text-xl opacity-90">
            {lang === 'id'
              ? 'Kami siap membantu Anda dengan pertanyaan atau kebutuhan Anda'
              : 'We are ready to help you with your questions or needs'}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 -mt-20">
          {/* Get In Touch */}
          <div className="bg-white rounded-xl p-6 shadow-lg" data-testid="contact-card-email">
            <div className="w-12 h-12 bg-[#2EC866] rounded-full flex items-center justify-center mb-4">
              <Mail className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'var(--font-header)' }}>
              {lang === 'id' ? 'Email Kami' : 'Email Us'}
            </h3>
            <p className="text-gray-600 mb-2">
              {lang === 'id' ? 'Kirim email kapan saja' : 'Send us an email anytime'}
            </p>
            {info.email && (
              <a href={`mailto:${info.email}`} className="text-[#2EC866] font-medium hover:underline">
                {info.email}
              </a>
            )}
          </div>

          {/* Call Us */}
          <div className="bg-white rounded-xl p-6 shadow-lg" data-testid="contact-card-phone">
            <div className="w-12 h-12 bg-[#0A47A1] rounded-full flex items-center justify-center mb-4">
              <Phone className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'var(--font-header)' }}>
              {lang === 'id' ? 'Hubungi Kami' : 'Call Us'}
            </h3>
            <p className="text-gray-600 mb-2">
              {lang === 'id' ? 'Senin - Jumat, 9:00 - 17:00' : 'Mon - Fri, 9:00 AM - 5:00 PM'}
            </p>
            {info.phone && (
              <a href={`tel:${info.phone}`} className="text-[#0A47A1] font-medium hover:underline">
                {info.phone}
              </a>
            )}
          </div>

          {/* WhatsApp */}
          <div className="bg-white rounded-xl p-6 shadow-lg" data-testid="contact-card-whatsapp">
            <div className="w-12 h-12 bg-[#25D366] rounded-full flex items-center justify-center mb-4">
              <MessageCircle className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'var(--font-header)' }}>
              WhatsApp
            </h3>
            <p className="text-gray-600 mb-2">
              {lang === 'id' ? 'Chat langsung dengan kami' : 'Chat directly with us'}
            </p>
            {info.whatsapp && (
              <a
                href={info.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#25D366] font-medium hover:underline"
              >
                {lang === 'id' ? 'Mulai Chat' : 'Start Chat'}
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="bg-white rounded-xl p-8 shadow-md">
            <h2 className="text-3xl font-bold mb-6" style={{ fontFamily: 'var(--font-header)' }}>
              {lang === 'id' ? 'Kirim Pesan' : 'Send Message'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  {lang === 'id' ? 'Nama' : 'Name'}
                </label>
                <Input
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={lang === 'id' ? 'Nama Anda' : 'Your Name'}
                  data-testid="contact-form-name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <Input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder={lang === 'id' ? 'email@example.com' : 'email@example.com'}
                  data-testid="contact-form-email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  {lang === 'id' ? 'Pesan' : 'Message'}
                </label>
                <Textarea
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={lang === 'id' ? 'Tuliskan pesan Anda...' : 'Write your message...'}
                  rows={6}
                  data-testid="contact-form-message"
                />
              </div>
              <Button type="submit" className="w-full" size="lg" data-testid="contact-form-submit">
                {lang === 'id' ? 'Kirim Pesan' : 'Send Message'}
              </Button>
            </form>
          </div>

          {/* Map & Address */}
          <div>
            <div className="bg-white rounded-xl p-8 shadow-md mb-6">
              <h2 className="text-3xl font-bold mb-6" style={{ fontFamily: 'var(--font-header)' }}>
                {lang === 'id' ? 'Lokasi Kami' : 'Our Location'}
              </h2>
              <div className="flex items-start space-x-3 mb-4">
                <MapPin className="h-6 w-6 text-[#2EC866] mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">{info.company}</h3>
                  <p className="text-gray-600">{info.address}</p>
                </div>
              </div>
            </div>

            {/* Map Placeholder */}
            <div className="bg-gray-200 rounded-xl h-64 flex items-center justify-center" data-testid="map-container">
              <p className="text-gray-500">
                {lang === 'id' ? 'Peta lokasi akan ditampilkan di sini' : 'Map location will be displayed here'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;