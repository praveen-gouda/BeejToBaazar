import express from 'express';
import { knowledgeArticles } from '../database/data.js';

const router = express.Router();

// Get all knowledge articles & schemes
router.get('/', (req, res) => {
  try {
    const { category, search } = req.query;
    let filtered = [...knowledgeArticles];

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(a => 
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'All') {
      filtered = filtered.filter(a => a.category.toLowerCase() === category.toLowerCase());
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
  const article = knowledgeArticles.find(a => a.id === req.params.id);
  if (!article) {
    return res.status(404).json({ success: false, message: 'Article not found.' });
  }
  res.json({ success: true, article });
});

export default router;
