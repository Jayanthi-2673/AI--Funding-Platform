const normalizeText = (value = '') => String(value).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));

const countMatches = (text, keywords) => {
  return keywords.reduce((count, keyword) => {
    return count + (text.includes(keyword) ? 1 : 0);
  }, 0);
};

const extractFeatures = (startup = {}) => {
  const description = normalizeText(`${startup.description || ''} ${startup.problem || ''} ${startup.solution || ''}`);
  const marketText = normalizeText(`${startup.marketSize || ''} ${startup.description || ''} ${startup.problem || ''}`);
  const businessText = normalizeText(`${startup.businessModel || ''} ${startup.solution || ''}`);
  const industryText = normalizeText(startup.industry || '');
  const stageText = normalizeText(startup.stage || '');

  const clarityScore = clamp(
    35 + Math.min(20, Math.floor(description.length / 28)) + countMatches(description, ['problem', 'solution', 'market', 'customer', 'revenue']) * 6,
    0,
    100
  );

  const marketScore = clamp(
    30 + countMatches(marketText, ['market', 'customer', 'audience', 'users', 'global', 'enterprise', 'b2b', 'b2c', 'small', 'large']) * 6 + countMatches(industryText, ['health', 'fintech', 'agri', 'edu', 'retail', 'ai', 'supply', 'climate']) * 3,
    0,
    100
  );

  const innovationScore = clamp(
    35 + countMatches(description, ['ai', 'autom', 'smart', 'digital', 'platform', 'analytics', 'predict', 'blockchain', 'ml']) * 8 + countMatches(description, ['unique', 'novel', 'new', 'different', 'disrupt']) * 5,
    0,
    100
  );

  const businessModelScore = clamp(
    35 + countMatches(businessText, ['subscription', 'saas', 'commission', 'freemium', 'transaction', 'licensing', 'advertising', 'revenue', 'pricing', 'marketplace']) * 7 + countMatches(businessText, ['recurring', 'unit', 'economics', 'pricing']) * 4,
    0,
    100
  );

  const stageBonus = stageText.includes('growth') || stageText.includes('series') || stageText.includes('mvp')
    ? 8
    : stageText.includes('seed') || stageText.includes('early')
      ? 4
      : 0;

  const tractionBonus = Array.isArray(startup.team) && startup.team.length > 0 ? 6 : 0;

  const readinessScore = clamp(
    Math.round(0.24 * clarityScore + 0.22 * marketScore + 0.18 * innovationScore + 0.22 * businessModelScore + 0.14 * (stageBonus + tractionBonus)),
    0,
    100
  );

  return {
    clarityScore,
    marketScore,
    innovationScore,
    businessModelScore,
    readinessScore
  };
};

const buildSWOT = (scores, startup) => {
  const industry = startup.industry || 'technology';
  const stage = startup.stage || 'ideation';
  const strengths = [];
  const weaknesses = [];
  const opportunities = [];
  const threats = [];

  if (scores.innovation >= 70) strengths.push(`The solution demonstrates a differentiated and modern approach for the ${industry} market.`);
  if (scores.market >= 70) strengths.push(`The target audience and market scope are clearly described, which strengthens the go-to-market story.`);
  if (scores.businessModel >= 70) strengths.push('The business model shows clear monetization logic and revenue potential.');
  if (scores.fundingReadiness >= 70) strengths.push(`The concept shows solid readiness to approach investors at the ${stage} stage.`);

  if (scores.innovation < 65) weaknesses.push('The uniqueness of the solution should be made more explicit to stand out from competitors.');
  if (scores.market < 65) weaknesses.push('The market opportunity needs sharper segmentation and clearer target-customer evidence.');
  if (scores.businessModel < 65) weaknesses.push('The revenue engine should be made more concrete with clearer pricing and growth assumptions.');
  if (scores.fundingReadiness < 65) weaknesses.push('Investor confidence would improve with more traction, proof points, and a stronger narrative.');

  opportunities.push(`There is room to expand into adjacent customer segments within the ${industry} ecosystem.`);
  opportunities.push('Pilot programs and paid early adopters can strengthen the validation story quickly.');
  opportunities.push('A more structured go-to-market motion could accelerate market readiness.');

  threats.push('Competitors may copy the core idea if the differentiation is not clearly communicated.');
  threats.push('Limited traction can reduce confidence during funding conversations.');
  threats.push('Execution delays can weaken the perceived reliability of the launch plan.');

  return { strengths, weaknesses, opportunities, threats };
};

const buildRisks = (scores) => {
  const risks = [];

  if (scores.businessModel < 70) {
    risks.push('Revenue generation remains under-documented, which may create hesitation with investors.');
  }

  if (scores.market < 70) {
    risks.push('The market expansion plan needs stronger customer and demand validation.');
  }

  if (scores.fundingReadiness < 70) {
    risks.push('The funding narrative may feel premature without stronger traction or milestones.');
  }

  if (risks.length === 0) {
    risks.push('Execution discipline and customer validation should remain a priority as the venture scales.');
  }

  return risks;
};

const buildFeedback = (scores, startup) => {
  const companyName = startup.companyName || 'this venture';
  const industry = startup.industry || 'technology';
  const feedbackParts = [
    `${companyName} shows a promising foundation in the ${industry} space with a local readiness score of ${scores.fundingReadiness}%.`,
    `The model highlights strong potential in innovation (${scores.innovation}%), market clarity (${scores.market}%), and business model structure (${scores.businessModel}%).`,
    'The most valuable next steps are to sharpen the differentiation story, validate the target market, and improve evidence of traction or recurring revenue.'
  ];

  return feedbackParts.join(' ');
};

const predictEvaluation = (startup = {}) => {
  const features = extractFeatures(startup);

  const innovation = clamp(Math.round(features.innovationScore), 0, 100);
  const market = clamp(Math.round(features.marketScore), 0, 100);
  const businessModel = clamp(Math.round(features.businessModelScore), 0, 100);
  const fundingReadiness = clamp(Math.round(features.readinessScore), 0, 100);
  const overall = clamp(Math.round((innovation + market + businessModel + fundingReadiness) / 4), 0, 100);

  const swot = buildSWOT({ innovation, market, businessModel, fundingReadiness }, startup);
  const risks = buildRisks({ innovation, market, businessModel, fundingReadiness });
  const feedback = buildFeedback({ innovation, market, businessModel, fundingReadiness }, startup);

  return {
    scores: {
      fundingReadiness,
      innovation,
      market,
      businessModel,
      overall
    },
    swot,
    risks,
    feedback
  };
};

module.exports = { predictEvaluation };
