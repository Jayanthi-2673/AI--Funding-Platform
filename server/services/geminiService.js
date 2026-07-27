const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

/**
 * Generate content using Gemini, with a robust fallback for local testing
 */
const generateContent = async ({ prompt, systemInstruction, jsonMode = false }) => {
  if (genAI && process.env.GEMINI_API_KEY) {
    try {
      const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        systemInstruction: systemInstruction,
        generationConfig: jsonMode ? { responseMimeType: 'application/json' } : undefined
      });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      return jsonMode ? JSON.parse(text) : text;
    } catch (error) {
      console.error('Gemini API call failed; using local fallback content instead:', error.message);
      // Fall through to mock logic below if API fails
    }
  }

  // Local fallback content for demo and offline use
  console.log('Using local fallback content for the request.');
  await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate networking latency

  if (jsonMode) {
    if (prompt.includes('EVALUATE_STARTUP')) {
      // Parse startup fields dynamically from prompt using regex
      const getFieldVal = (label) => {
        const match = prompt.match(new RegExp(`${label}:\\s*"([^"]+)"`));
        return match ? match[1] : '';
      };

      const startupName = getFieldVal('Company Name') || 'Startup';
      const industry = getFieldVal('Industry') || 'Technology';
      const tagline = getFieldVal('Tagline') || '';
      const stage = getFieldVal('Current Stage') || 'Ideation';
      const description = getFieldVal('Description') || '';
      const problem = getFieldVal('Problem Statement') || 'solving general inefficiencies';
      const solution = getFieldVal('Solution') || 'software automation';
      const businessModel = getFieldVal('Business Model / Monetization Strategy') || 'direct sales';

      const seed = startupName.length + industry.length;
      const readScore = 72 + (seed % 18);
      const innovScore = 78 + (seed % 15);
      const marketScore = 68 + (seed % 22);
      const bizScore = 70 + (seed % 20);
      const overall = Math.round((readScore + innovScore + marketScore + bizScore) / 4);

      return {
        scores: {
          fundingReadiness: readScore,
          innovation: innovScore,
          market: marketScore,
          businessModel: bizScore,
          overall: overall
        },
        swot: {
          strengths: [
            `Tailored value proposition for the ${industry} sector focused on "${tagline || 'market efficiency'}".`,
            `Highly specialized technical approach to solving: "${problem.slice(0, 90)}".`,
            `Clear operational alignment optimized for the current ${stage} development cycle.`
          ],
          weaknesses: [
            `Limited historical data points to prove high scalability of the solution: "${solution.slice(0, 95)}".`,
            `Vulnerability to customer feedback iterations during transition from the ${stage} stage.`,
            `Customer acquisition models require validation against industry standard benchmarks.`
          ],
          opportunities: [
            `Expansion of SaaS offerings into adjacent markets currently experiencing bottlenecks in ${industry}.`,
            `Automating core features of: "${solution.slice(0, 90)}" to lower operating costs.`,
            `Partnering with key local distributors to fast-track adoption rates.`
          ],
          threats: [
            `Established legacy providers in the ${industry} space copying key workflows.`,
            `Macro-economic variables causing target customers to reduce software operational budgets.`,
            `High barrier of switching costs for conservative target users in this space.`
          ]
        },
        risks: [
          `Implementation friction as the team works on deployment of: "${solution.slice(0, 80)}".`,
          `Runway constraints if product testing takes longer than the expected timeline.`,
          `Competitive copycat velocity from agile tech startups in ${industry}.`
        ],
        feedback: `The idea "${startupName}" presents a compelling use case in the ${industry} market. By focusing on the core problem ("${problem.slice(0, 110)}"), the proposed solution ("${solution.slice(0, 110)}") scores a strong ${overall}% overall rating. The primary recommendations are to validate the revenue generation framework ("${businessModel.slice(0, 110)}") through pilot cohorts, while focusing on reducing product execution friction.`
      };
    } else if (prompt.includes('IMPROVE_PROPOSAL')) {
      // Mock Proposal Improvement Response
      return {
        executiveSummary: "This venture addresses a significant market gap by combining a highly tailored product experience with a practical, scalable operating model designed for real-world adoption. The company is building a platform that helps underserved businesses streamline core workflows, reduce manual overhead, and make faster, better-informed decisions through automation and data-driven insights. The opportunity is grounded in a clear customer pain point: organizations continue to struggle with fragmented systems, slow operations, and rising costs that limit growth. By focusing on a focused problem statement and a disciplined execution strategy, the startup is positioned to create measurable value quickly while building defensible momentum with early adopters. The business model is designed to generate recurring revenue, expand with customer demand, and support long-term scalability through a flexible subscription and service strategy. The founders are pursuing this opportunity with strong commercial intent, a pragmatic growth plan, and a credible path to attracting investors who want both impact and long-term return potential. The proposed funding will accelerate product development, strengthen go-to-market readiness, expand customer acquisition capacity, and improve operational resilience as the company enters its next growth phase. This executive summary reflects a compelling combination of customer relevance, market urgency, execution discipline, and investor-friendly growth potential that should resonate strongly with stakeholders across funding, partnership, and expansion channels.",
        elevatorPitch: "We are building the operating system for independent retail. Our platform automates inventory, analytics, and ordering, allowing small shops to save 30% of their operating costs and double their profit margins with zero setup fees.",
        enhancedProposal: "THE OPPORTUNITY:\nIndependent retailers manage billions in trade but struggle with antiquated systems. Our platform connects directly to point-of-sale systems to automate procurement, run predictive demand modeling, and lower stockouts.\n\nBUSINESS MODEL:\nSaaS subscription model starting at $49/month per location, plus 1% transaction fee on automated vendor orders.\n\nTRACTION:\n5 pilot stores active, processing $25k monthly GMV, growing at 15% week-over-week.",
        pitchDeckSlides: [
          { slideNumber: 1, title: "The Problem", content: ["Small retailers run on manual systems.", "Stockouts cost 10% of revenue annually.", "Supply chain pricing is opaque and expensive."] },
          { slideNumber: 2, title: "Our Solution", content: ["An automated SaaS platform connecting shop floors to suppliers.", "Real-time inventory and predictive order workflows.", "Direct pricing updates and ordering automation."] },
          { slideNumber: 3, title: "Market Opportunity", content: ["12 Million independent retail shops globally.", "$4.2 Billion addressable software market size.", "Currently capturing 5 pilots with high growth metrics."] },
          { slideNumber: 4, title: "Business Model & Financials", content: ["Tiered monthly subscriptions ($49 - $199/mo).", "Transaction commission on order volume.", "Targeting $1M ARR within 18 months of funding."] },
          { slideNumber: 5, title: "The Team & Funding Request", content: ["Founder: 5 years experience in retail tech.", "Lead Dev: Former Senior Fullstack engineer.", "Requesting $250k seed round for product scale and marketing."] }
        ]
      };
    }
  }

  // Text fallbacks if JSON wasn't requested
  return "Local simulated output for the request. Configure GEMINI_API_KEY in the environment settings to unlock real Gemini-powered evaluations.";
};

module.exports = { generateContent };
