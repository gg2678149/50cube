import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import Session from '../models/Session.js';
import Topic from '../models/Topic.js';
import User from '../models/User.js';
import Wallet from '../models/Wallet.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// POST /api/session/start
router.post('/start', authMiddleware, async (req, res) => {
  try {
    const { topicSlug } = req.body;
    const userId = req.user.id;

    if (!topicSlug) {
      return res.status(400).json({ message: 'Topic slug is required' });
    }

    // Find the topic
    const topic = await Topic.findOne({ slug: topicSlug, isActive: true });
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    // Create new session
    const sessionId = uuidv4();
    const session = new Session({
      sessionId,
      userId,
      topicSlug,
      totalRounds: 25,
      currentRound: 1
    });

    await session.save();

    // Return session with rounds and fork points
    const response = {
      sessionId,
      rounds: topic.rounds.slice(0, 25),
      forkAt: topic.forkPoints || [6, 12, 18, 24],
      topic: {
        title: topic.title,
        description: topic.description,
        difficulty: topic.difficulty,
        estimatedDuration: topic.estimatedDuration
      }
    };

    res.json(response);
  } catch (error) {
    console.error('Session start error:', error);
    res.status(500).json({ message: 'Failed to start session', error: error.message });
  }
});

// POST /api/session/answer
router.post('/answer', authMiddleware, async (req, res) => {
  try {
    const { sessionId, roundId, answer, timeSpent = 0 } = req.body;
    const userId = req.user.id;

    // Find session
    const session = await Session.findOne({ sessionId, userId });
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Get topic and round
    const topic = await Topic.findOne({ slug: session.topicSlug });
    const round = topic.rounds.find(r => r.id === roundId);
    
    if (!round) {
      return res.status(404).json({ message: 'Round not found' });
    }

    // Check answer
    const correct = round.correctAnswer === answer;
    const points = correct ? round.points || 10 : 0;

    // Save answer
    session.answers.push({
      roundId,
      answer,
      correct,
      points,
      timeSpent
    });

    // Update score
    session.score.total += points;
    if (correct) {
      session.score.correct++;
    } else {
      session.score.incorrect++;
    }
    session.score.percentage = (session.score.correct / session.answers.length) * 100;

    // Determine next action
    let next = 'round';
    const nextRoundId = roundId + 1;

    // Check for recap (every 3 rounds, except at forks)
    const forkPoints = [6, 12, 18, 24];
    if (roundId % 3 === 0 && !forkPoints.includes(roundId)) {
      next = 'recap';
    }
    // Check for fork
    else if (forkPoints.includes(roundId)) {
      next = 'fork';
    }
    // Check for end
    else if (roundId >= 25) {
      next = 'end';
      session.status = 'completed';
      session.timeMetrics.endTime = new Date();
      session.timeMetrics.totalDuration = Math.floor(
        (session.timeMetrics.endTime - session.timeMetrics.startTime) / 1000
      );

      // Award credits to wallet
      await awardCredits(userId, session);
    }

    session.currentRound = nextRoundId;
    await session.save();

    const response = {
      correct,
      points,
      explanation: round.explanation,
      next,
      currentScore: session.score.total,
      percentage: Math.round(session.score.percentage)
    };

    // Add recap data if needed
    if (next === 'recap') {
      const recapRounds = session.answers.slice(-3);
      response.recap = {
        rounds: recapRounds,
        correctCount: recapRounds.filter(r => r.correct).length,
        totalPoints: recapRounds.reduce((sum, r) => sum + r.points, 0)
      };
    }

    // Add fork options if needed
    if (next === 'fork') {
      const forkRound = topic.rounds.find(r => r.type === 'fork' && r.id === roundId);
      response.forkOptions = forkRound?.forkOptions || [];
    }

    res.json(response);
  } catch (error) {
    console.error('Answer submission error:', error);
    res.status(500).json({ message: 'Failed to submit answer', error: error.message });
  }
});

// GET /api/session/:sessionId
router.get('/:sessionId', authMiddleware, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const session = await Session.findOne({ sessionId, userId })
      .populate('userId', 'username profile');

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    res.json(session);
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ message: 'Failed to get session', error: error.message });
  }
});

// Helper function to award credits
async function awardCredits(userId, session) {
  try {
    let wallet = await Wallet.findOne({ userId });
    if (!wallet) {
      wallet = new Wallet({ userId });
    }

    const basePoints = session.score.total;
    const bonusMultiplier = session.score.percentage >= 80 ? 1.5 : 1.0;
    const finalPoints = Math.floor(basePoints * bonusMultiplier);

    // Add transaction
    const maturesAt = new Date();
    maturesAt.setDate(maturesAt.getDate() + 45); // 45 days from now

    wallet.transactions.push({
      type: 'earned',
      amount: finalPoints,
      status: 'pending',
      source: { sessionId: session.sessionId },
      description: `Session completed: ${session.topicSlug}`,
      maturesAt,
      metadata: {
        topicSlug: session.topicSlug,
        bonusMultiplier
      }
    });

    wallet.balance.pending += finalPoints;
    wallet.balance.total += finalPoints;

    // Check for usage bonuses
    const totalTransactions = wallet.transactions.length;
    if (totalTransactions === 69 && !wallet.bonuses.usage69.triggered) {
      wallet.bonuses.usage69.triggered = true;
      wallet.bonuses.usage69.triggeredAt = new Date();
      
      wallet.transactions.push({
        type: 'bonus',
        amount: 69,
        status: 'pending',
        description: '69 sessions milestone bonus!',
        maturesAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)
      });
      
      wallet.balance.pending += 69;
      wallet.balance.total += 69;
    }

    if (totalTransactions === 690 && !wallet.bonuses.usage690.triggered) {
      wallet.bonuses.usage690.triggered = true;
      wallet.bonuses.usage690.triggeredAt = new Date();
      
      wallet.transactions.push({
        type: 'bonus',
        amount: 690,
        status: 'pending',
        description: '690 sessions milestone bonus!',
        maturesAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)
      });
      
      wallet.balance.pending += 690;
      wallet.balance.total += 690;
    }

    await wallet.save();

    // Update user stats
    await User.findByIdAndUpdate(userId, {
      $inc: { 
        'stats.sessionsCompleted': 1,
        'profile.totalPoints': finalPoints
      }
    });

  } catch (error) {
    console.error('Award credits error:', error);
  }
}

export default router;