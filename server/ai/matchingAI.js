const { generateContent } = require('../services/geminiService');

/**
 * Generate a personalized explanation for a match using Gemini
 */
const generateMatchExplanation = async (startup, target, type) => {
  let targetDetails = '';
  if (type === 'investor') {
    targetDetails = `Investor Firm: "${target.company}"
Description: "${target.description}"
Investment Size Range: $${target.minInvestment} - $${target.maxInvestment}
Stage Focus: [${target.stagesFocus.join(', ')}]
Industry Focus: [${target.industriesFocus.join(', ')}]`;
  } else if (type === 'scheme') {
    targetDetails = `Government Scheme: "${target.title}"
Agency: "${target.agency}"
Description: "${target.description}"
Eligibility: "${target.eligibility}"
Funding Amount: $${target.fundingAmount}
Focus Sectors: [${target.focusSectors.join(', ')}]`;
  } else if (type === 'incubator') {
    targetDetails = `Incubator Program: "${target.name}"
Location: "${target.location}"
Description: "${target.description}"
Benefits: [${target.benefits.join(', ')}]
Focus Sectors: [${target.focusSectors.join(', ')}]`;
  }

  const systemInstruction = `You are a strategic business advisor who connects startups to funding resources.
You explain why a startup is a strong fit for a specific funding opportunity or investor.
Return your assessment in a short paragraph (2-3 sentences), highlighting alignment on sector, stage, and value-add.`;

  const prompt = `Explain why the following startup fits the target opportunity:

STARTUP:
Name: "${startup.companyName}"
Industry: "${startup.industry}"
Current Stage: "${startup.stage}"
Funding Goal: $${startup.fundingGoal}
Description: "${startup.description}"

OPPORTUNITY (${type}):
${targetDetails}

Generate a concise, professional explanation.`;

  try {
    const explanation = await generateContent({ prompt, systemInstruction, jsonMode: false });
    return explanation;
  } catch (error) {
    console.error('Error generating match explanation:', error);
    return `Startup matches ${type === 'investor' ? target.company : type === 'scheme' ? target.title : target.name} based on industry relevance, stage fit, and capital requirements.`;
  }
};

/**
 * Evaluate and rank matches against all items in the database
 */
const runStartupMatching = async (startup, pool, type) => {
  const matches = [];

  for (const item of pool) {
    let score = 50; // Base score
    let isEligible = true;

    // Perform programmatic eligibility check before invoking AI
    if (type === 'investor') {
      // Industry match
      const industryMatch = item.industriesFocus.some(ind => 
        startup.industry.toLowerCase().includes(ind.toLowerCase()) || 
        ind.toLowerCase().includes(startup.industry.toLowerCase())
      );
      if (industryMatch) score += 20;

      // Stage match
      const stageMatch = item.stagesFocus.includes(startup.stage);
      if (stageMatch) score += 20;

      // Funding size match
      if (startup.fundingGoal >= item.minInvestment && startup.fundingGoal <= item.maxInvestment) {
        score += 10;
      } else if (startup.fundingGoal > item.maxInvestment) {
        score -= 10;
      }
    } else if (type === 'scheme') {
      // Sector match
      const sectorMatch = item.focusSectors.some(sector => 
        startup.industry.toLowerCase().includes(sector.toLowerCase()) || 
        sector.toLowerCase().includes(startup.industry.toLowerCase())
      );
      if (sectorMatch) score += 30;
      
      // Budget sanity
      if (item.fundingAmount >= startup.fundingGoal * 0.1) {
        score += 10;
      }
    } else if (type === 'incubator') {
      // Sector match
      const sectorMatch = item.focusSectors.some(sector => 
        startup.industry.toLowerCase().includes(sector.toLowerCase()) || 
        sector.toLowerCase().includes(startup.industry.toLowerCase())
      );
      if (sectorMatch) score += 30;
    }

    // Limit score boundaries
    score = Math.min(Math.max(score, 10), 98);

    // Only save matches with a score above 60 to maintain high quality
    if (score >= 60) {
      const explanation = await generateMatchExplanation(startup, item, type);
      
      const matchObj = {
        startup: startup._id,
        matchType: type,
        matchScore: score,
        explanation: explanation
      };

      if (type === 'investor') matchObj.investor = item._id;
      if (type === 'scheme') matchObj.scheme = item._id;
      if (type === 'incubator') matchObj.incubator = item._id;

      matches.push(matchObj);
    }
  }

  // Sort descending by score
  return matches.sort((a, b) => b.matchScore - a.matchScore);
};

module.exports = { runStartupMatching };
