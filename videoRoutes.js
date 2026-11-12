import express from 'express';
import { videoTutorials } from '../database/data.js';

const router = express.Router();

const STANDARD_CATEGORIES = ['All', 'Pesticides', 'Organic', 'Disease', 'Equipment'];

// Get all video masterclasses
router.get('/', (req, res) => {
  try {
    const { category, search } = req.query;
    let filtered = [...videoTutorials];

    // Compute dynamic counts per standard category
    const categoryCounts = {
      All: videoTutorials.length,
      Pesticides: videoTutorials.filter(v => v.category.toLowerCase() === 'pesticides').length,
      Organic: videoTutorials.filter(v => v.category.toLowerCase() === 'organic').length,
      Disease: videoTutorials.filter(v => v.category.toLowerCase() === 'disease').length,
      Equipment: videoTutorials.filter(v => v.category.toLowerCase() === 'equipment').length
    };

    if (search) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(v => 
        v.title.toLowerCase().includes(q) ||
        v.summary.toLowerCase().includes(q) ||
        (v.speaker && v.speaker.toLowerCase().includes(q)) ||
        (v.channel && v.channel.toLowerCase().includes(q)) ||
        (v.language && v.language.toLowerCase().includes(q)) ||
        v.category.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'All') {
      filtered = filtered.filter(v => v.category.toLowerCase() === category.toLowerCase());
    }

    res.json({
      success: true,
      count: filtered.length,
      totalCount: videoTutorials.length,
      videos: filtered,
      categories: STANDARD_CATEGORIES,
      categoryCounts
    });
  } catch (error) {
    console.error('Video error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch video masterclasses.' });
  }
});

// Get single video
router.get('/:id', (req, res) => {
  const video = videoTutorials.find(v => v.id === req.params.id || v.videoId === req.params.id);
  if (!video) {
    return res.status(404).json({ success: false, message: 'Video not found.' });
  }
  res.json({ success: true, video });
});

export default router;

