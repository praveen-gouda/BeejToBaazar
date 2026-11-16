import express from 'express';
import { videoTutorials } from '../database/data.js';
import { getPublishedVideos } from '../database/contentStore.js';

const router = express.Router();

const STANDARD_CATEGORIES = ['All', 'Pesticides', 'Organic', 'Disease', 'Equipment'];

// Get all video masterclasses
router.get('/', (req, res) => {
  try {
    const { category, search } = req.query;

    const published = getPublishedVideos().map(v => ({
      id: v.id,
      videoId: v.videoId,
      title: v.title,
      summary: v.description,
      category: v.category || 'Disease',
      channel: 'BeejToBaazar Knowledge Desk',
      speaker: 'Agricultural Masterclass',
      duration: '10:00',
      views: 'Published Guide',
      thumbnail: v.thumbnail || `https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg`,
      crop: v.crop,
      disease: v.disease
    }));

    const allMap = new Map();
    [...videoTutorials, ...published].forEach(v => allMap.set(v.id, v));
    let masterVideos = Array.from(allMap.values());
    let filtered = [...masterVideos];

    const categoryCounts = {
      All: masterVideos.length,
      Pesticides: masterVideos.filter(v => v.category?.toLowerCase() === 'pesticides').length,
      Organic: masterVideos.filter(v => v.category?.toLowerCase() === 'organic').length,
      Disease: masterVideos.filter(v => v.category?.toLowerCase() === 'disease').length,
      Equipment: masterVideos.filter(v => v.category?.toLowerCase() === 'equipment').length
    };

    if (search) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(v => 
        v.title?.toLowerCase().includes(q) ||
        v.summary?.toLowerCase().includes(q) ||
        (v.speaker && v.speaker.toLowerCase().includes(q)) ||
        (v.channel && v.channel.toLowerCase().includes(q)) ||
        v.category?.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'All') {
      filtered = filtered.filter(v => v.category?.toLowerCase() === category.toLowerCase());
    }

    res.json({
      success: true,
      count: filtered.length,
      totalCount: masterVideos.length,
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
  const published = getPublishedVideos();
  const foundInPublished = published.find(v => v.id === req.params.id || v.videoId === req.params.id);
  if (foundInPublished) {
    return res.json({ success: true, video: foundInPublished });
  }

  const video = videoTutorials.find(v => v.id === req.params.id || v.videoId === req.params.id);
  if (!video) {
    return res.status(404).json({ success: false, message: 'Video not found.' });
  }
  res.json({ success: true, video });
});

export default router;
