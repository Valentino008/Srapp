import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { articlesAPI } from '../utils/api';
import { Button } from '../components/ui/button';

const ArticlesPage = () => {
  const { t, i18n } = useTranslation();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const lang = i18n.language;

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const response = await articlesAPI.getAll({ status: 'published' });
      setArticles(response.data);
    } catch (error) {
      console.error('Failed to fetch articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" data-testid="articles-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4" style={{ fontFamily: 'var(--font-header)' }}>
            {lang === 'id' ? 'Artikel & Berita' : 'Articles & News'}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {lang === 'id'
              ? 'Temukan tips, panduan, dan berita terbaru seputar produk kami'
              : 'Find tips, guides, and latest news about our products'}
          </p>
        </div>

        {/* Articles Grid */}
        {articles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">
              {lang === 'id' ? 'Belum ada artikel' : 'No articles yet'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <article
                key={article.id}
                className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition group"
                data-testid={`article-card-${article.slug}`}
              >
                {/* Cover Image */}
                {article.cover_url && (
                  <div className="aspect-video bg-gray-100 overflow-hidden">
                    <img
                      src={article.cover_url}
                      alt={article[`title_${lang}`]}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                    />
                  </div>
                )}

                {/* Content */}
                <div className="p-6">
                  {/* Meta */}
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                    {article.published_at && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(article.published_at)}</span>
                      </div>
                    )}
                    {article.author && (
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        <span>{article.author}</span>
                      </div>
                    )}
                  </div>

                  {/* Category Badge */}
                  {article.category && (
                    <span className="inline-block px-3 py-1 bg-[#2EC866]/10 text-[#2EC866] text-sm font-medium rounded-full mb-3">
                      {article.category}
                    </span>
                  )}

                  {/* Title */}
                  <h2 className="text-2xl font-bold mb-3 line-clamp-2" style={{ fontFamily: 'var(--font-header)' }}>
                    {article[`title_${lang}`]}
                  </h2>

                  {/* Excerpt */}
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {article[`excerpt_${lang}`]}
                  </p>

                  {/* Read More */}
                  <Link to={`/articles/${article.slug}`}>
                    <Button variant="ghost" className="group p-0 h-auto" data-testid={`read-article-${article.slug}`}>
                      {t('common.readMore')}
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition" />
                    </Button>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ArticlesPage;