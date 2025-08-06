import mongoose from 'mongoose';

const topicSchema = new mongoose.Schema({
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  category: {
    type: String,
    required: true
  },
  tags: [String],
  estimatedDuration: {
    type: Number, // in minutes
    default: 8
  },
  rounds: [{
    id: { type: Number, required: true },
    type: { type: String, enum: ['question', 'recap', 'fork'], default: 'question' },
    question: String,
    options: [String],
    correctAnswer: Number,
    explanation: String,
    keywords: [String],
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    points: { type: Number, default: 10 },
    recapRounds: [Number], // for recap type
    forkOptions: [{
      title: String,
      description: String,
      nextRounds: [Number]
    }]
  }],
  forkPoints: [Number], // rounds where forks occur [6, 12, 18, 24]
  metadata: {
    totalQuestions: Number,
    averageCompletion: Number,
    successRate: Number,
    rating: Number,
    reviewCount: Number
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

topicSchema.index({ slug: 1 });
topicSchema.index({ category: 1, difficulty: 1 });
topicSchema.index({ tags: 1 });

export default mongoose.model('Topic', topicSchema);