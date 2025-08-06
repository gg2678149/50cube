import express from 'express';
import Session from '../models/Session.js';
import Topic from '../models/Topic.js';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateReflection } from '../utils/reflectionValidator.js';

const router = express.Router();

// POST /api/reflections
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { sessionId, roundId, central, fact1, fact2, fact3 } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!sessionId || !roundId || !central || !fact1 || !fact2 || !fact3) {
      return res.status(400).json({ 
        message: 'All reflection fields are required',
        accepted: false 
      });
    }

    // Find session
    const session = await Session.findOne({ sessionId, userId });
    if (!session) {
      return res.status(404).json({ 
        message: 'Session not found',
        accepted: false 
      });
    }

    // Get topic and round for keyword validation
    const topic = await Topic.findOne({ slug: session.topicSlug });
    const round = topic.rounds.find(r => r.id === roundId);
    
    if (!round) {
      return res.status(404).json({ 
        message: 'Round not found',
        accepted: false 
      });
    }

    // Check if user has available skips for today
    const user = await User.findById(userId);
    const today = new Date().toDateString();
    const userSkipDate = user.skipsUsed?.date?.toDateString();
    const hasSkipToday = userSkipDate === today && user.skipsUsed.count < 1;

    // Validate reflection
    const validation = validateReflection({
      central,
      facts: [fact1, fact2, fact3],
      roundKeywords: round.keywords || [],
      roundQuestion: round.question || ''
    });

    let accepted = validation.isValid;
    let score = validation.score;
    let reason = validation.reason;

    // If validation fails but user has skip available, allow them to use it
    if (!accepted && hasSkipToday) {
      accepted = true;
      score = 5; // Reduced score for skipped reflection
      reason = 'Reflection accepted using daily skip';

      // Update user's skip count
      if (userSkipDate === today) {
        user.skipsUsed.count += 1;
      } else {
        user.skipsUsed = {
          date: new Date(),
          count: 1
        };
      }
      await user.save();
    }

    // Save reflection to session
    const reflection = {
      roundId,
      central,
      facts: [fact1, fact2, fact3],
      accepted,
      score,
      reason
    };

    session.reflections.push(reflection);
    
    // Award bonus points for accepted reflections
    if (accepted) {
      session.score.total += score;
      await User.findByIdAndUpdate(userId, {
        $inc: { 'stats.reflectionsSubmitted': 1 }
      });
    }

    await session.save();

    // Response
    const response = {
      accepted,
      score,
      reason,
      skipsRemaining: hasSkipToday && userSkipDate === today ? 
        Math.max(0, 1 - user.skipsUsed.count) : 
        (userSkipDate === today ? 0 : 1)
    };

    res.json(response);

  } catch (error) {
    console.error('Reflection submission error:', error);
    res.status(500).json({ 
      message: 'Failed to submit reflection', 
      error: error.message,
      accepted: false 
    });
  }
});

// GET /api/reflections/session/:sessionId
router.get('/session/:sessionId', authMiddleware, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const session = await Session.findOne({ sessionId, userId })
      .select('reflections');

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    res.json({ reflections: session.reflections });
  } catch (error) {
    console.error('Get reflections error:', error);
    res.status(500).json({ message: 'Failed to get reflections' });
  }
});

// GET /api/reflections/user/stats
router.get('/user/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    const today = new Date().toDateString();
    const userSkipDate = user.skipsUsed?.date?.toDateString();
    
    const stats = {
      totalReflections: user.stats.reflectionsSubmitted || 0,
      skipsUsedToday: userSkipDate === today ? user.skipsUsed.count : 0,
      skipsRemaining: userSkipDate === today ? 
        Math.max(0, 1 - user.skipsUsed.count) : 1
    };

    res.json(stats);
  } catch (error) {
    console.error('Get reflection stats error:', error);
    res.status(500).json({ message: 'Failed to get reflection stats' });
  }
});

export default router;