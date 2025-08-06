import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  topicSlug: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'abandoned'],
    default: 'active'
  },
  currentRound: {
    type: Number,
    default: 1
  },
  totalRounds: {
    type: Number,
    default: 25
  },
  forkChoices: [{
    roundId: Number,
    choice: String,
    chosenPath: [Number]
  }],
  answers: [{
    roundId: Number,
    answer: mongoose.Schema.Types.Mixed,
    correct: Boolean,
    points: Number,
    timeSpent: Number, // in seconds
    timestamp: { type: Date, default: Date.now }
  }],
  reflections: [{
    roundId: Number,
    central: String,
    facts: [String],
    accepted: Boolean,
    score: Number,
    reason: String
  }],
  score: {
    total: { type: Number, default: 0 },
    correct: { type: Number, default: 0 },
    incorrect: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 }
  },
  timeMetrics: {
    startTime: { type: Date, default: Date.now },
    endTime: Date,
    totalDuration: Number, // in seconds
    averageRoundTime: Number
  },
  bonuses: [{
    type: { type: String, enum: ['streak', 'perfect_round', 'speed_bonus', 'reflection_bonus'] },
    points: Number,
    description: String
  }]
}, {
  timestamps: true
});

sessionSchema.index({ sessionId: 1 });
sessionSchema.index({ userId: 1, status: 1 });
sessionSchema.index({ topicSlug: 1 });

export default mongoose.model('Session', sessionSchema);