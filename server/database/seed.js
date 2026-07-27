require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Investor = require('../models/Investor');
const GovernmentScheme = require('../models/GovernmentScheme');
const Incubator = require('../models/Incubator');
const FundingMatch = require('../models/FundingMatch');
const Startup = require('../models/Startup');
const Evaluation = require('../models/Evaluation');
const Proposal = require('../models/Proposal');

const schemesData = [
  {
    title: 'AI Innovation Grant Program',
    description: 'A federal grant program supporting early-stage research and development in Artificial Intelligence, Machine Learning, and neural networking solutions.',
    eligibility: 'Must be incorporated, under 15 employees, developing proprietary AI models.',
    fundingAmount: 150000,
    agency: 'National Science Foundation',
    focusSectors: ['Artificial Intelligence', 'Software', 'Deeptech']
  },
  {
    title: 'Clean Energy & Climate Innovation Fund',
    description: 'Direct financing for projects making substantial strides in carbon capturing, solar efficiency, energy recycling, and sustainable agriculture tech.',
    eligibility: 'Prototype stage reached, showing clear environmental benefit assessments.',
    fundingAmount: 250000,
    agency: 'Department of Energy (DOE)',
    focusSectors: ['Cleantech', 'Energy', 'Sustainability']
  },
  {
    title: 'SaaS Expansion & Digitalization Voucher',
    description: 'A local commerce development incentive to cover operational scaling, developer hires, and software cloud hosting costs.',
    eligibility: 'SaaS product deployed, at least 3 active pilot customers.',
    fundingAmount: 350000,
    agency: 'Small Business Administration (SBA)',
    focusSectors: ['SaaS', 'Fintech', 'Software']
  },
  {
    title: 'BioTech Frontiers Acceleration Grant',
    description: 'Non-dilutive funding targeting medical hardware, diagnostics, and pharmaceutical research innovations.',
    eligibility: 'Requires medical advisory board and academic research backing.',
    fundingAmount: 500000,
    agency: 'National Institutes of Health (NIH)',
    focusSectors: ['Healthcare', 'Biotech', 'Healthtech']
  }
];

const incubatorsData = [
  {
    name: 'Apex AI Accelerator',
    description: 'A premier 12-week program providing mentorship, office spaces, cloud credits, and direct investor demo days for AI-focused startups.',
    focusSectors: ['Artificial Intelligence', 'Deeptech', 'SaaS'],
    benefits: ['$100k Cloud Credits', '1-on-1 VC mentorship', 'Co-working spaces in San Francisco'],
    location: 'San Francisco, CA',
    website: 'https://apex-ai-accelerator.io'
  },
  {
    name: 'Velocity Tech Lab',
    description: 'A hybrid scale-up program specialized in supporting software-as-a-service (SaaS) and fintech enterprises in solidifying unit economics.',
    focusSectors: ['SaaS', 'Software', 'Fintech'],
    benefits: ['Strategic GTM advisory', 'Integrations lab testing', 'Sales pipeline automation mentorship'],
    location: 'Austin, TX',
    website: 'https://velocitytech.co'
  },
  {
    name: 'GreenTech Innovations Hub',
    description: 'Accelerating hardware and software startups building solutions for climate adaptation, circular economy, and smart grids.',
    focusSectors: ['Cleantech', 'Sustainability', 'Energy'],
    benefits: ['Hardware fabrication labs access', 'Government regulatory advisory', 'Carbon credit modeling support'],
    location: 'Boston, MA',
    website: 'https://greentech-hub.org'
  }
];

const seedDatabase = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/fund_ai_platform';
    console.log('Connecting to database:', dbUri);
    await mongoose.connect(dbUri);
    console.log('Connected to MongoDB. Clearing existing database collection data...');

    // Clear models
    await GovernmentScheme.deleteMany({});
    await Incubator.deleteMany({});
    await FundingMatch.deleteMany({});
    await Investor.deleteMany({});
    
    // Clean user/startup data to start fresh or keep them
    // For safety in dev, we will clear investor roles users, but let's clear all matches and evaluations
    await User.deleteMany({ role: { $in: ['investor', 'government', 'incubator', 'admin'] } });

    console.log('Seeding government schemes...');
    await GovernmentScheme.insertMany(schemesData);

    console.log('Seeding incubator programs...');
    await Incubator.insertMany(incubatorsData);

    console.log('Creating investor users and profiles...');
    // Create an Admin user
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@fundai.com',
      password: 'password123',
      role: 'admin'
    });
    console.log('Admin account created (Email: admin@fundai.com, PW: password123)');

    // Investor 1: AI & SaaS Focus
    const investorUser1 = await User.create({
      name: 'Sarah Jenkins',
      email: 'sarah@auroravc.com',
      password: 'password123',
      role: 'investor'
    });
    await Investor.create({
      user: investorUser1._id,
      company: 'Aurora Venture Capital',
      description: 'Aurora VC is a seed and early-stage fund specializing in Artificial Intelligence, Enterprise SaaS, and B2B software solutions.',
      minInvestment: 50000,
      maxInvestment: 500000,
      stagesFocus: ['Prototype', 'Minimum Viable Product', 'Early Traction'],
      industriesFocus: ['Artificial Intelligence', 'SaaS', 'Software'],
      website: 'https://aurora-vc.com'
    });

    // Investor 2: Climate Tech & Hardware Focus
    const investorUser2 = await User.create({
      name: 'Marcus Vance',
      email: 'marcus@bluehorizon.ventures',
      password: 'password123',
      role: 'investor'
    });
    await Investor.create({
      user: investorUser2._id,
      company: 'Blue Horizon Ventures',
      description: 'Blue Horizon supports visionary entrepreneurs working on energy transition, cleantech hardware, and carbon reduction technologies.',
      minInvestment: 100000,
      maxInvestment: 1000000,
      stagesFocus: ['Minimum Viable Product', 'Early Traction', 'Scaling'],
      industriesFocus: ['Cleantech', 'Sustainability', 'Energy'],
      website: 'https://bluehorizon.ventures'
    });

    // Investor 3: Tech Generalist & Seed Angel
    const investorUser3 = await User.create({
      name: 'David Chen',
      email: 'david@chenangels.com',
      password: 'password123',
      role: 'investor'
    });
    await Investor.create({
      user: investorUser3._id,
      company: 'Chen Angel Syndicate',
      description: 'An active angel investor network backing pre-seed and seed startups in software, fintech, and digital health.',
      minInvestment: 10000,
      maxInvestment: 150000,
      stagesFocus: ['Ideation', 'Prototype', 'Minimum Viable Product'],
      industriesFocus: ['SaaS', 'Software', 'Fintech', 'Healthcare'],
      website: 'https://chenangels.com'
    });

    console.log('Investor users and profiles created successfully.');
    console.log('Seeding process completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();
