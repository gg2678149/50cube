import express from 'express';
import Wallet from '../models/Wallet.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// GET /api/wallet/balance
router.get('/balance', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    let wallet = await Wallet.findOne({ userId });
    if (!wallet) {
      wallet = new Wallet({ userId });
      await wallet.save();
    }

    const balance = {
      available: wallet.balance.available,
      pending: wallet.balance.pending,
      matured: wallet.balance.matured,
      total: wallet.balance.total
    };

    res.json(balance);
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ message: 'Failed to get balance' });
  }
});

// GET /api/wallet/history
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 20;
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;

    const wallet = await Wallet.findOne({ userId });
    if (!wallet) {
      return res.json({ transactions: [], total: 0, page, hasMore: false });
    }

    // Sort transactions by date (newest first)
    const transactions = wallet.transactions
      .sort((a, b) => new Date(b.earnedAt) - new Date(a.earnedAt))
      .slice(skip, skip + limit);

    const total = wallet.transactions.length;
    const hasMore = skip + limit < total;

    res.json({
      transactions,
      total,
      page,
      hasMore,
      summary: {
        totalEarned: wallet.transactions
          .filter(t => ['earned', 'bonus'].includes(t.type))
          .reduce((sum, t) => sum + t.amount, 0),
        totalSpent: wallet.transactions
          .filter(t => t.type === 'spent')
          .reduce((sum, t) => sum + t.amount, 0),
        pendingMaturation: wallet.transactions
          .filter(t => t.status === 'pending')
          .reduce((sum, t) => sum + t.amount, 0)
      }
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Failed to get wallet history' });
  }
});

// GET /api/wallet/pending
router.get('/pending', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const wallet = await Wallet.findOne({ userId });
    if (!wallet) {
      return res.json({ pendingTransactions: [] });
    }

    const pendingTransactions = wallet.transactions
      .filter(t => t.status === 'pending')
      .sort((a, b) => new Date(a.maturesAt) - new Date(b.maturesAt))
      .map(t => ({
        id: t._id,
        amount: t.amount,
        description: t.description,
        earnedAt: t.earnedAt,
        maturesAt: t.maturesAt,
        daysRemaining: Math.ceil((new Date(t.maturesAt) - new Date()) / (1000 * 60 * 60 * 24)),
        source: t.source
      }));

    res.json({ pendingTransactions });
  } catch (error) {
    console.error('Get pending error:', error);
    res.status(500).json({ message: 'Failed to get pending transactions' });
  }
});

// GET /api/wallet/stats
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const wallet = await Wallet.findOne({ userId });
    if (!wallet) {
      return res.json({
        totalEarned: 0,
        totalMatured: 0,
        averageSessionPoints: 0,
        bestSession: 0,
        bonusesEarned: 0,
        maturationRate: 0
      });
    }

    const earnedTransactions = wallet.transactions.filter(t => 
      ['earned', 'bonus'].includes(t.type)
    );
    
    const sessionTransactions = wallet.transactions.filter(t => 
      t.type === 'earned' && t.source?.sessionId
    );

    const stats = {
      totalEarned: earnedTransactions.reduce((sum, t) => sum + t.amount, 0),
      totalMatured: wallet.balance.matured,
      averageSessionPoints: sessionTransactions.length > 0 ? 
        Math.round(sessionTransactions.reduce((sum, t) => sum + t.amount, 0) / sessionTransactions.length) : 0,
      bestSession: Math.max(...sessionTransactions.map(t => t.amount), 0),
      bonusesEarned: wallet.transactions.filter(t => t.type === 'bonus').length,
      maturationRate: wallet.balance.total > 0 ? 
        Math.round((wallet.balance.matured / wallet.balance.total) * 100) : 0,
      usage69Triggered: wallet.bonuses.usage69.triggered,
      usage690Triggered: wallet.bonuses.usage690.triggered
    };

    res.json(stats);
  } catch (error) {
    console.error('Get wallet stats error:', error);
    res.status(500).json({ message: 'Failed to get wallet stats' });
  }
});

export default router;