import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Topic from '../models/Topic.js';
import Session from '../models/Session.js';
import Wallet from '../models/Wallet.js';

dotenv.config();

const sampleTopics = [
  {
    slug: 'javascript-fundamentals',
    title: 'JavaScript Fundamentals',
    description: 'Master the core concepts of JavaScript programming including variables, functions, and control structures.',
    difficulty: 'beginner',
    category: 'Programming',
    tags: ['javascript', 'programming', 'web development', 'fundamentals'],
    estimatedDuration: 8,
    forkPoints: [6, 12, 18, 24],
    rounds: [
      {
        id: 1,
        type: 'question',
        question: 'What keyword is used to declare a variable in modern JavaScript?',
        options: ['var', 'let', 'const', 'variable'],
        correctAnswer: 1,
        explanation: 'The "let" keyword is preferred for declaring variables in modern JavaScript as it provides block scope.',
        keywords: ['javascript', 'variable', 'let', 'declaration'],
        difficulty: 'easy',
        points: 10
      },
      {
        id: 2,
        type: 'question',
        question: 'Which of these is NOT a primitive data type in JavaScript?',
        options: ['string', 'number', 'array', 'boolean'],
        correctAnswer: 2,
        explanation: 'Array is not a primitive data type. It is an object type in JavaScript.',
        keywords: ['javascript', 'data types', 'primitive', 'array'],
        difficulty: 'medium',
        points: 15
      },
      {
        id: 3,
        type: 'question',
        question: 'What does the "=== " operator do in JavaScript?',
        options: ['Assignment', 'Equality without type coercion', 'Equality with type coercion', 'Not equal'],
        correctAnswer: 1,
        explanation: 'The === operator checks for strict equality without type coercion.',
        keywords: ['javascript', 'operator', 'strict equality', 'comparison'],
        difficulty: 'medium',
        points: 15
      }
      // ... (would continue with 22 more rounds)
    ]
  },
  {
    slug: 'react-basics',
    title: 'React Basics',
    description: 'Learn the fundamentals of React including components, props, and state management.',
    difficulty: 'intermediate',
    category: 'Frontend',
    tags: ['react', 'frontend', 'components', 'jsx'],
    estimatedDuration: 10,
    forkPoints: [6, 12, 18, 24],
    rounds: [
      {
        id: 1,
        type: 'question',
        question: 'What is JSX in React?',
        options: ['A JavaScript library', 'A syntax extension for JavaScript', 'A database query language', 'A CSS framework'],
        correctAnswer: 1,
        explanation: 'JSX is a syntax extension for JavaScript that allows you to write HTML-like code in your JavaScript files.',
        keywords: ['react', 'jsx', 'syntax', 'javascript'],
        difficulty: 'easy',
        points: 10
      },
      {
        id: 2,
        type: 'question',
        question: 'How do you pass data from parent to child component in React?',
        options: ['Through state', 'Through props', 'Through context', 'Through refs'],
        correctAnswer: 1,
        explanation: 'Props (properties) are used to pass data from parent components to child components in React.',
        keywords: ['react', 'props', 'component', 'data'],
        difficulty: 'medium',
        points: 15
      },
      {
        id: 3,
        type: 'question',
        question: 'Which hook is used to manage component state in React?',
        options: ['useEffect', 'useState', 'useContext', 'useReducer'],
        correctAnswer: 1,
        explanation: 'useState is the primary hook for managing component state in functional React components.',
        keywords: ['react', 'hooks', 'useState', 'state'],
        difficulty: 'medium',
        points: 15
      }
      // ... (would continue with 22 more rounds)
    ]
  }
];

// Generate complete rounds for each topic (25 rounds total)
function generateCompleteRounds(baseRounds, topic) {
  const rounds = [...baseRounds];
  
  // Generate additional rounds to reach 25 total
  for (let i = 4; i <= 25; i++) {
    if (i === 6 || i === 12 || i === 18 || i === 24) {
      // Fork points
      rounds.push({
        id: i,
        type: 'fork',
        forkOptions: [
          {
            title: 'Deep Dive',
            description: 'Explore advanced concepts in detail',
            nextRounds: [i + 1]
          },
          {
            title: 'Quick Review',
            description: 'Rapid review of key concepts',
            nextRounds: [i + 1]
          }
        ]
      });
    } else {
      rounds.push({
        id: i,
        type: 'question',
        question: `${topic.title} - Advanced Question ${i}`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: Math.floor(Math.random() * 4),
        explanation: `This is an explanation for question ${i} about ${topic.title}.`,
        keywords: topic.tags.slice(0, 3),
        difficulty: i <= 10 ? 'easy' : i <= 20 ? 'medium' : 'hard',
        points: i <= 10 ? 10 : i <= 20 ? 15 : 20
      });
    }
  }
  
  return rounds;
}

async function seedData() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/50cube');
    
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Topic.deleteMany({});
    await Session.deleteMany({});
    await Wallet.deleteMany({});
    
    console.log('Creating demo users...');
    const demoUsers = [
      {
        username: 'maya_learner',
        email: 'maya@example.com',
        password: 'password123',
        profile: {
          firstName: 'Maya',
          lastName: 'Johnson',
          level: 3,
          totalPoints: 1250,
          streakDays: 7
        }
      },
      {
        username: 'alex_coder',
        email: 'alex@example.com',
        password: 'password123',
        profile: {
          firstName: 'Alex',
          lastName: 'Smith',
          level: 5,
          totalPoints: 2800,
          streakDays: 15
        }
      }
    ];

    const users = [];
    for (const userData of demoUsers) {
      const user = new User(userData);
      await user.save();
      users.push(user);
      
      // Create wallet for each user
      const wallet = new Wallet({
        userId: user._id,
        balance: {
          available: Math.floor(Math.random() * 500),
          pending: Math.floor(Math.random() * 1000),
          matured: Math.floor(Math.random() * 300)
        }
      });
      
      // Add some demo transactions
      const transactions = [];
      for (let i = 0; i < 10; i++) {
        const earnedAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
        const maturesAt = new Date(earnedAt.getTime() + 45 * 24 * 60 * 60 * 1000);
        
        transactions.push({
          type: 'earned',
          amount: Math.floor(Math.random() * 100) + 50,
          status: Math.random() > 0.5 ? 'pending' : 'matured',
          description: `Session completed: topic-${i}`,
          earnedAt,
          maturesAt: maturesAt > new Date() ? maturesAt : undefined,
          maturedAt: maturesAt <= new Date() ? maturesAt : undefined
        });
      }
      
      wallet.transactions = transactions;
      wallet.balance.total = wallet.balance.available + wallet.balance.pending + wallet.balance.matured;
      await wallet.save();
    }

    console.log('Creating topics with complete rounds...');
    for (const topicData of sampleTopics) {
      const completeRounds = generateCompleteRounds(topicData.rounds, topicData);
      
      const topic = new Topic({
        ...topicData,
        rounds: completeRounds,
        metadata: {
          totalQuestions: 25,
          averageCompletion: Math.random() * 100,
          successRate: Math.random() * 100,
          rating: Math.random() * 5,
          reviewCount: Math.floor(Math.random() * 100)
        }
      });
      
      await topic.save();
    }

    console.log('Creating demo sessions...');
    const topics = await Topic.find({});
    
    for (const user of users) {
      for (let i = 0; i < 3; i++) {
        const topic = topics[Math.floor(Math.random() * topics.length)];
        const session = new Session({
          sessionId: `demo-${user._id}-${i}`,
          userId: user._id,
          topicSlug: topic.slug,
          status: Math.random() > 0.3 ? 'completed' : 'active',
          currentRound: Math.floor(Math.random() * 25) + 1,
          answers: [],
          score: {
            total: Math.floor(Math.random() * 400),
            correct: Math.floor(Math.random() * 20),
            incorrect: Math.floor(Math.random() * 5),
            percentage: Math.random() * 100
          }
        });
        
        // Generate some answers
        for (let j = 1; j <= session.currentRound; j++) {
          session.answers.push({
            roundId: j,
            answer: Math.floor(Math.random() * 4),
            correct: Math.random() > 0.3,
            points: Math.floor(Math.random() * 20) + 5,
            timeSpent: Math.floor(Math.random() * 60) + 10
          });
        }
        
        await session.save();
      }
    }

    console.log('Seed data created successfully!');
    console.log(`Created ${users.length} users`);
    console.log(`Created ${topics.length} topics`);
    console.log('Created demo sessions and wallets');
    
    process.exit(0);
  } catch (error) {
    console.error('Seed data creation failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedData();
}

export default seedData;