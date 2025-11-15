import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      nav: {
        home: 'Home',
        products: 'Products',
        articles: 'Articles',
        contact: 'Contact',
        admin: 'Admin Panel',
        login: 'Login',
        logout: 'Logout'
      },
      common: {
        search: 'Search',
        searchPlaceholder: 'Search...',
        loading: 'Loading...',
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        create: 'Create',
        back: 'Back',
        close: 'Close',
        viewDetails: 'View Details',
        readMore: 'Read More',
        contactSales: 'Contact Sales'
      },
      footer: {
        company: 'Company',
        products: 'Products',
        resources: 'Resources',
        contact: 'Contact',
        allRightsReserved: 'All rights reserved',
        newsletter: 'Subscribe to our newsletter',
        emailPlaceholder: 'Enter your email',
        subscribe: 'Subscribe'
      }
    }
  },
  id: {
    translation: {
      nav: {
        home: 'Beranda',
        products: 'Produk',
        articles: 'Artikel',
        contact: 'Kontak',
        admin: 'Panel Admin',
        login: 'Masuk',
        logout: 'Keluar'
      },
      common: {
        search: 'Cari',
        searchPlaceholder: 'Cari...',
        loading: 'Memuat...',
        save: 'Simpan',
        cancel: 'Batal',
        delete: 'Hapus',
        edit: 'Ubah',
        create: 'Buat',
        back: 'Kembali',
        close: 'Tutup',
        viewDetails: 'Lihat Detail',
        readMore: 'Baca Selengkapnya',
        contactSales: 'Hubungi Penjualan'
      },
      footer: {
        company: 'Perusahaan',
        products: 'Produk',
        resources: 'Sumber Daya',
        contact: 'Kontak',
        allRightsReserved: 'Semua hak dilindungi',
        newsletter: 'Berlangganan newsletter kami',
        emailPlaceholder: 'Masukkan email Anda',
        subscribe: 'Berlangganan'
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'id',
    defaultNS: 'translation',
    interpolation: {
      escapeValue: false
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage']
    }
  });

export default i18n;