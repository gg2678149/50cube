import mongoose from 'mongoose';

const walletSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  balance: {
    available: { type: Number, default: 0 },
    pending: { type: Number, default: 0 },
    matured: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  transactions: [{
    type: { 
      type: String, 
      enum: ['earned', 'spent', 'matured', 'bonus', 'penalty'],
      required: true 
    },
    amount: { type: Number, required: true },
    status: { 
      type: String, 
      enum: ['pending', 'matured', 'available'],
      default: 'pending'
    },
    source: {
      sessionId: String,
      roundId: Number,
      reflectionId: String,
      bonusType: String
    },
    description: String,
    earnedAt: { type: Date, default: Date.now },
    maturesAt: Date,
    maturedAt: Date,
    metadata: {
      topicSlug: String,
      difficulty: String,
      bonusMultiplier: Number
    }
  }],
  bonuses: {
    usage69: { 
      triggered: { type: Boolean, default: false },
      amount: { type: Number, default: 69 },
      triggeredAt: Date
    },
    usage690: {
      triggered: { type: Boolean, default: false },
      amount: { type: Number, default: 690 },
      triggeredAt: Date
    },
    streakBonuses: [{
      days: Number,
      amount: Number,
      triggeredAt: Date
    }]
  },
  settings: {
    autoMature: { type: Boolean, default: true },
    notifications: { type: Boolean, default: true }
  }
}, {
  timestamps: true
});

walletSchema.index({ userId: 1 });
walletSchema.index({ 'transactions.maturesAt': 1 });
walletSchema.index({ 'transactions.status': 1 });

export default mongoose.model('Wallet', walletSchema);