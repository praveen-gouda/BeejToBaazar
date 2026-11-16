import express from 'express';
import { knowledgeArticles } from '../database/data.js';
import { getPublishedPosts } from '../database/contentStore.js';

const router = express.Router();

// Get all knowledge articles & schemes
router.get('/', (req, res) => {
  try {
    const { category, search } = req.query;

    const published = getPublishedPosts().map(p => ({
      id: p.id,
      title: p.title,
      summary: p.description,
      category: p.category || 'Crop Cultivation',
      readTime: '5 min read',
      author: p.author || 'BeejToBaazar Agronomist',
      image: p.image || '/images/fresh-tomato-harvest.jpg',
      publicationDate: p.publicationDate
    }));

    const allMap = new Map();
    [...knowledgeArticles, ...published].forEach(a => allMap.set(a.id, a));
    let masterArticles = Array.from(allMap.values());
    let filtered = [...masterArticles];

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(a => 
        a.title?.toLowerCase().includes(q) ||
        a.summary?.toLowerCase().includes(q) ||
        a.category?.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'All') {
      filtered = filtered.filter(a => a.category?.toLowerCase() === category.toLowerCase());
    }

    res.json({
      success: true,
      count: filtered.length,
      articles: filtered,
      categories: ['All', 'Crop Cultivation', 'Government Schemes', 'Organic Farming', 'Irrigation & Tech']
    });
  } catch (error) {
    console.error('Knowledge error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch knowledge articles.' });
  }
});

// Get single article
router.get('/:id', (req, res) => {
  const published = getPublishedPosts();
  const found = published.find(p => p.id === req.params.id);
  if (found) {
    return res.json({ success: true, article: found });
  }

  const article = knowledgeArticles.find(a => a.id === req.params.id);
  if (!article) {
    return res.status(404).json({ success: false, message: 'Article not found.' });
  }
  res.json({ success: true, article });
});

export default router;
