import express from 'express';
import { knowledgeArticles } from '../database/data.js';
import { getPublishedPosts } from '../database/contentStore.js';

const router = express.Router();

function normalizeArticle(article, baseArticle = {}) {
  const sections = (Array.isArray(article?.sections) && article.sections.length > 0)
    ? article.sections
    : (Array.isArray(baseArticle?.sections) && baseArticle.sections.length > 0)
      ? baseArticle.sections
      : (article?.description || article?.summary || baseArticle?.summary)
        ? [{ heading: 'Guide Overview', content: article?.description || article?.summary || baseArticle?.summary || '' }]
        : [];

  return {
    id: article?.id || baseArticle?.id || `know-${Date.now()}`,
    title: article?.title || baseArticle?.title || 'Agronomy Guide',
    summary: article?.description || article?.summary || baseArticle?.summary || '',
    category: article?.category || baseArticle?.category || 'Crop Cultivation',
    readTime: article?.readTime || baseArticle?.readTime || '5 min read',
    author: article?.author || baseArticle?.author || 'BeejToBaazar Agronomist',
    image: article?.image || baseArticle?.image || '/images/fresh-tomato-harvest.jpg',
    publicationDate: article?.publicationDate || baseArticle?.publicationDate || new Date().toISOString().split('T')[0],
    sections
  };
}

// Get all knowledge articles & schemes
router.get('/', (req, res) => {
  try {
    const { category, search } = req.query;

    const baseArticlesMap = new Map();
    (knowledgeArticles || []).forEach(art => {
      baseArticlesMap.set(art.id, art);
    });

    const published = getPublishedPosts();
    const publishedMap = new Map();
    (published || []).forEach(p => {
      publishedMap.set(p.id, p);
    });

    // Merge: start with base knowledgeArticles, overlay any published CMS updates, and add any new published posts
    const allArticlesMap = new Map();

    baseArticlesMap.forEach((baseArt, id) => {
      const cmsUpdate = publishedMap.get(id);
      allArticlesMap.set(id, normalizeArticle(cmsUpdate || baseArt, baseArt));
    });

    publishedMap.forEach((post, id) => {
      if (!allArticlesMap.has(id)) {
        allArticlesMap.set(id, normalizeArticle(post));
      }
    });

    let masterArticles = Array.from(allArticlesMap.values());
    let filtered = [...masterArticles];

    if (search && typeof search === 'string') {
      const q = search.trim().toLowerCase();
      if (q) {
        filtered = filtered.filter(a => 
          a.title?.toLowerCase().includes(q) ||
          a.summary?.toLowerCase().includes(q) ||
          a.category?.toLowerCase().includes(q)
        );
      }
    }

    if (category && category !== 'All') {
      filtered = filtered.filter(a => a.category?.toLowerCase() === category.toLowerCase());
    }

    // Dynamic unique categories
    const categoriesSet = new Set(['All']);
    masterArticles.forEach(a => {
      if (a.category) categoriesSet.add(a.category);
    });

    res.json({
      success: true,
      count: filtered.length,
      articles: filtered,
      categories: Array.from(categoriesSet)
    });
  } catch (error) {
    console.error('Knowledge error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch knowledge articles.', articles: [], categories: [] });
  }
});

// Get single article
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const baseArt = (knowledgeArticles || []).find(a => a.id === id);
    const published = (getPublishedPosts() || []).find(p => p.id === id);

    if (!baseArt && !published) {
      return res.status(404).json({ success: false, message: 'Article not found.' });
    }

    const article = normalizeArticle(published || baseArt, baseArt || {});
    res.json({ success: true, article });
  } catch (error) {
    console.error('Knowledge single article error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch article.' });
  }
});

export default router;
