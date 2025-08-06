import express from 'express';
import Topic from '../models/Topic.js';

const router = express.Router();

// GET /api/topics
router.get('/', async (req, res) => {
  try {
    const { category, difficulty, search } = req.query;
    
    let query = { isActive: true };
    
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const topics = await Topic.find(query)
      .select('slug title description difficulty category tags estimatedDuration metadata')
      .sort({ createdAt: -1 });

    res.json({ topics });
  } catch (error) {
    console.error('Get topics error:', error);
    res.status(500).json({ message: 'Failed to get topics' });
  }
});

// GET /api/topics/:slug
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    
    const topic = await Topic.findOne({ slug, isActive: true });
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    res.json({ topic });
  } catch (error) {
    console.error('Get topic error:', error);
    res.status(500).json({ message: 'Failed to get topic' });
  }
});

export default router;