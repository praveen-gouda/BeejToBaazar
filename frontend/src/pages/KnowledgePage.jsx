import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Search, 
  Clock, 
  User, 
  X, 
  ChevronRight,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Inbox
} from 'lucide-react';
import { getKnowledgeArticles } from '../api/client';

const DEFAULT_CATEGORIES = [
  'All',
  'Crop Cultivation',
  'Government Schemes',
  'Organic Farming',
  'Irrigation & Tech'
];

export default function KnowledgePage() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [activeArticle, setActiveArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchArticles();
  }, [selectedCategory]);

  useEffect(() => {
    if (activeArticle) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setActiveArticle(null);
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [activeArticle]);

  async function fetchArticles() {
    setLoading(true);
    setError(null);
    try {
      const res = await getKnowledgeArticles({
        category: selectedCategory,
        search: search.trim()
      });

      if (res && res.success) {
        setArticles(Array.isArray(res.articles) ? res.articles : []);
        if (Array.isArray(res.categories) && res.categories.length > 0) {
          setCategories(res.categories);
        }
      } else {
        throw new Error(res?.message || 'Failed to load agronomy articles.');
      }
    } catch (err) {
      console.error('Failed to load knowledge articles:', err);
      setError(err.message || 'Unable to fetch crop guides. Please check your network connection.');
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = (e) => {
    e.preventDefault();
    fetchArticles();
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearch('');
    setLoading(true);
    getKnowledgeArticles({ category: 'All', search: '' })
      .then(res => {
        if (res?.success && Array.isArray(res.articles)) {
          setArticles(res.articles);
          if (Array.isArray(res.categories)) setCategories(res.categories);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const safeCategories = Array.isArray(categories) && categories.length > 0 
    ? categories 
    : DEFAULT_CATEGORIES;

  const safeArticles = Array.isArray(articles) ? articles : [];

  // Resolve modal sections safely
  const modalSections = activeArticle 
    ? (Array.isArray(activeArticle.sections) && activeArticle.sections.length > 0)
      ? activeArticle.sections
      : (activeArticle.summary || activeArticle.content)
        ? [{ heading: 'Guide Overview', content: activeArticle.summary || activeArticle.content }]
        : []
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-900 text-xs font-bold uppercase tracking-wider mb-2">
            <BookOpen className="w-3.5 h-3.5 text-purple-600" />
            <span>Kisan Agronomy & Schemes Encyclopedia</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 font-display tracking-tight">
            Crop Knowledge & Government Subsidies
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm mt-1">
            Certified cultivation guides, scientific organic formulas, and step-by-step guidance for PM-KISAN, PMFBY & PM-KUSUM.
          </p>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xl border border-slate-200 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guides by crop name, scheme name (PM-KISAN), bio-fertilizer..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none bg-slate-50/50"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-sm"
          >
            <Search className="w-4 h-4" />
            <span>Search Guides</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          {safeCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Skeleton State */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-white rounded-3xl border border-slate-200 overflow-hidden p-6 space-y-4">
              <div className="aspect-[16/9] bg-slate-200 rounded-2xl" />
              <div className="h-4 bg-slate-200 rounded w-1/4" />
              <div className="h-6 bg-slate-200 rounded w-3/4" />
              <div className="h-4 bg-slate-100 rounded w-full" />
              <div className="h-4 bg-slate-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-8 sm:p-12 text-center space-y-4">
          <div className="w-14 h-14 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-lg font-bold text-slate-900 font-display">
              Failed to Load Agronomy Guides
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              {error}
            </p>
          </div>
          <button
            type="button"
            onClick={fetchArticles}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs sm:text-sm font-bold transition shadow-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry Loading Guides</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && safeArticles.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-14 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto border border-purple-100">
            <Inbox className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-lg font-bold text-slate-900 font-display">
              No Agronomy Guides Found
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              We couldn't find any guides matching your search{selectedCategory !== 'All' ? ` in category "${selectedCategory}"` : ''}. Try adjusting your keywords or clearing the category filter.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs sm:text-sm font-bold transition shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>View All Guides</span>
          </button>
        </div>
      )}

      {/* Articles Grid (Success State) */}
      {!loading && !error && safeArticles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {safeArticles.map((article) => {
            const articleId = article.id || `art-${Math.random()}`;
            const articleTitle = article.title || 'Untitled Farming Guide';
            const articleCategory = article.category || 'Agronomy';
            const articleAuthor = article.author || 'BeejToBaazar Agronomist';
            const articleReadTime = article.readTime || '5 min read';
            const articleSummary = article.summary || article.description || '';
            const articleImage = article.image || '/images/fresh-tomato-harvest.jpg';

            return (
              <div
                key={articleId}
                onClick={() => setActiveArticle(article)}
                className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-xl transition cursor-pointer group"
              >
                <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden">
                  <img
                    src={articleImage}
                    alt={`${articleTitle} - ${articleCategory} guide for Indian farmers`}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/images/fresh-tomato-harvest.jpg';
                    }}
                  />
                  <span className="absolute top-3 left-3 bg-purple-900/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg backdrop-blur-sm">
                    {articleCategory}
                  </span>
                </div>

                <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-purple-600" />
                        <span>{articleAuthor}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{articleReadTime}</span>
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-950 font-display group-hover:text-agri-700 transition leading-snug">
                      {articleTitle}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {articleSummary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-purple-600 group-hover:text-purple-700">
                    <span>Read Full Agronomy Guide</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ARTICLE READER MODAL (Scrollable, full-height viewport safe, sticky header) */}
      {activeArticle && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveArticle(null);
          }}
        >
          <div 
            className="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky/Fixed Modal Header */}
            <div className="flex items-start justify-between p-5 sm:p-6 border-b border-slate-100 bg-white/95 backdrop-blur-md shrink-0 z-10">
              <div className="pr-4">
                <span className="text-[10px] sm:text-xs font-bold text-purple-700 uppercase tracking-wider bg-purple-50 px-2.5 py-1 rounded-full border border-purple-100">
                  {activeArticle.category || 'Agronomy'}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-950 font-display mt-2 leading-snug">
                  {activeArticle.title || 'Agronomy Guide'}
                </h2>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-500 mt-2">
                  <span>Author: <strong className="text-slate-700">{activeArticle.author || 'BeejToBaazar Agronomist'}</strong></span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{activeArticle.readTime || '5 min read'}</span>
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition shrink-0"
                aria-label="Close Guide"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Scrollable Article Body */}
            <div className="overflow-y-auto flex-1 p-5 sm:p-8 space-y-6">
              {/* Responsive Header Image */}
              <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 max-h-64 sm:max-h-72">
                <img
                  src={activeArticle.image || '/images/fresh-tomato-harvest.jpg'}
                  alt={`${activeArticle.title || 'Agronomy guide'} - comprehensive guide`}
                  className="w-full h-full object-cover max-h-64 sm:max-h-72"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/images/fresh-tomato-harvest.jpg';
                  }}
                />
              </div>

              {/* Summary Block */}
              {(activeArticle.summary || activeArticle.description) && (
                <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs sm:text-sm text-purple-950 font-medium leading-relaxed">
                  {activeArticle.summary || activeArticle.description}
                </div>
              )}

              {/* Complete Article Sections (Defensively rendered) */}
              <div className="space-y-6">
                {modalSections.map((sec, idx) => (
                  <div key={idx} className="space-y-2">
                    <h4 className="text-base sm:text-lg font-bold text-slate-900 font-display flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-600 shrink-0" />
                      <span>{sec.heading || `Section ${idx + 1}`}</span>
                    </h4>
                    <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-100 whitespace-pre-line">
                      {sec.content || ''}
                    </div>
                  </div>
                ))}
              </div>

              {/* End of Article Footer */}
              <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-slate-400 font-medium">
                  End of Agronomy & Kisan Advisory Guide
                </span>
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs sm:text-sm hover:bg-slate-800 transition shadow-sm"
                >
                  Close Guide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
