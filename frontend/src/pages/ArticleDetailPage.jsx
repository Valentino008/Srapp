import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, User, ArrowLeft, Tag } from 'lucide-react';
import { articlesAPI } from '../utils/api';
import { Button } from '../components/ui/button';

const ArticleDetailPage = () => {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const lang = i18n.language;

  useEffect(() => {
    fetchArticle();
  }, [slug]);

  const fetchArticle = async () => {
    try {
      const response = await articlesAPI.getOne(slug);
      setArticle(response.data);
    } catch (error) {
      console.error('Failed to fetch article:', error);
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

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">
            {lang === 'id' ? 'Artikel tidak ditemukan' : 'Article not found'}
          </p>
          <Link to="/articles">
            <Button>{t('common.back')}</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" data-testid="article-detail-page">
      {/* Hero Image */}
      {article.cover_url && (
        <div className="w-full h-96 bg-gray-900 overflow-hidden">
          <img
            src={article.cover_url}
            alt={article[`title_${lang}`]}
            className="w-full h-full object-cover opacity-80"
            data-testid="article-cover"
          />
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back Button */}
        <Link to="/articles">
          <Button variant="ghost" className="mb-6" data-testid="back-to-articles">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('common.back')}
          </Button>
        </Link>

        {/* Article Content */}
        <article className="bg-white rounded-xl p-8 sm:p-12 shadow-md">
          {/* Category */}
          {article.category && (
            <span className="inline-block px-3 py-1 bg-[#2EC866]/10 text-[#2EC866] text-sm font-medium rounded-full mb-4">
              {article.category}
            </span>
          )}

          {/* Title */}
          <h1
            className="text-4xl sm:text-5xl font-bold mb-6"
            style={{ fontFamily: 'var(--font-header)' }}
            data-testid="article-title"
          >
            {article[`title_${lang}`]}
          </h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-6 text-gray-600 mb-8 pb-8 border-b border-gray-200">
            {article.published_at && (
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                <span>{formatDate(article.published_at)}</span>
              </div>
            )}
            {article.author && (
              <div className="flex items-center gap-2">
                <User className="h-5 w-5" />
                <span>{article.author}</span>
              </div>
            )}
          </div>

          {/* Body */}
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: article[`body_${lang}`] }}
            data-testid="article-body"
          />

          {/* Tags */}
          {article.tags?.length > 0 && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="flex items-center gap-2 flex-wrap">
                <Tag className="h-5 w-5 text-gray-500" />
                {article.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                    data-testid={`article-tag-${tag}`}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
};

export default ArticleDetailPage;