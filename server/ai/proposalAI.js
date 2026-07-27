const { generateContent } = require('../services/geminiService');

const improveProposal = async (startup) => {
  const systemInstruction = `You are a professional business writer and startup pitch deck consultant.
You help startups build compelling pitch decks, investor proposals, executive summaries, and elevator pitches.
Your output must be in JSON format with exactly the following structure:
{
  "executiveSummary": "a detailed executive summary of at least 50 lines, covering the startup's problem, solution, market opportunity, target customers, business model, traction, competitive edge, team strengths, growth plan, funding use, and investor appeal in a polished, professional narrative",
  "elevatorPitch": "a brief, punchy, 30-second elevator pitch targeting investors",
  "enhancedProposal": "an improved, formatted, professional proposal based on the startup inputs",
  "pitchDeckSlides": [
    { "slideNumber": 1, "title": "string", "content": ["point 1", "point 2", ...] },
    { "slideNumber": 2, "title": "string", "content": ["point 1", "point 2", ...] },
    ...
  ]
}`;

  const prompt = `IMPROVE_PROPOSAL:
Based on the following startup details, create a premium investor proposal, executive summary, elevator pitch, and structured pitch deck slides.
Company Name: "${startup.companyName}"
Tagline: "${startup.tagline}"
Industry: "${startup.industry}"
Current Stage: "${startup.stage}"
Funding Goal: $${startup.fundingGoal}
Description: "${startup.description}"
Problem Statement: "${startup.problem}"
Solution: "${startup.solution}"
Market Size & Target Audience: "${startup.marketSize}"
Business Model / Monetization Strategy: "${startup.businessModel}"

Make the tone highly professional, confident, and persuasive. Write the executive summary as a rich, detailed narrative of at least 50 lines, with each line contributing a distinct point about the company story, market opportunity, product value, traction, competitive edge, go-to-market plan, financial model, funding needs, and investor appeal. Outline a slide deck containing about 5 standard investor slides (Problem, Solution, Market, Business Model, Team/Funding).
Return the output strictly in the requested JSON format.`;

  try {
    const enhancedData = await generateContent({ prompt, systemInstruction, jsonMode: true });
    if (enhancedData?.executiveSummary) {
      const summary = enhancedData.executiveSummary;
      const lines = summary.split(/\r?\n/).filter(Boolean);
      if (lines.length < 50) {
        const expandedLines = [];
        const basePoints = [
          `The company ${startup.companyName || 'this venture'} is positioned to solve a meaningful problem in the ${startup.industry || 'target market'} sector.`,
          `The product or service addresses a clear customer pain point with a practical and measurable value proposition.`,
          `The solution is designed to improve efficiency, reduce friction, increase profitability, or accelerate adoption for early users.`,
          `The founding team is building around a strong understanding of the problem and a credible approach to execution.`,
          `The business model is structured to create recurring value, support sustainable revenue growth, and remain attractive to future investors.`,
          `The market opportunity is significant because the problem affects a broad and relevant customer base with existing demand.`,
          `The startup has a compelling reason to win by combining specialized insight, a differentiated offering, and disciplined execution.`,
          `The current stage of development demonstrates a practical pathway from prototype to scalable commercial deployment.`,
          `The company is approaching growth with a realistic plan for customer acquisition, retention, and expansion.`,
          `The funding request is intended to accelerate critical milestones while strengthening the company’s readiness for the next fundraising stage.`,
          `The capital will support product development, go-to-market execution, customer onboarding, and team strengthening.`,
          `This investment will help reduce execution risk and increase the likelihood of rapid validation in the market.`,
          `The venture is attractive because it balances strong market relevance with disciplined operational planning.`,
          `The company presents an opportunity for stakeholders who value innovation, long-term growth, and durable impact.`,
          `The narrative is compelling because it connects customer urgency with a credible solution roadmap.`,
          `The company’s positioning is strengthened by its ability to communicate clear outcomes for users and investors alike.`,
          `The proposed roadmap highlights a thoughtful path from validation to scale.`,
          `The startup’s growth strategy is aligned with the demands of a competitive market and evolving customer expectations.`,
          `The business case illustrates why now is the right time to invest and accelerate.`,
          `The opportunity remains attractive because the solution addresses both immediate pain and long-term structural needs.`,
          `The plan focuses on building momentum through thoughtful product development and measured expansion.`,
          `The company’s momentum should be reinforced by evidence-based execution and strong stakeholder communication.`,
          `The venture stands out by combining operational clarity with strategic ambition.`,
          `The team’s focus on execution can translate opportunity into measurable customer and commercial outcomes.`,
          `The startup is positioned to capture value in an expanding category with strong upside potential.`,
          `The funding plan should improve speed to market while maintaining discipline in resource allocation.`,
          `The investor story is strengthened by the company’s ability to show both customer relevance and scalable economics.`,
          `The company is building around a long-term vision that is grounded in a near-term commercial opportunity.`,
          `The use of funds will create leverage by accelerating product readiness and market validation.`,
          `The venture offers a credible platform for future expansion into adjacent opportunities and larger markets.`,
          `The business approach emphasizes resilience, adaptability, and sustained value creation.`,
          `The company’s forward plan is likely to improve product-market fit and strengthen competitive positioning.`,
          `The startup warrants attention because it addresses a practical constraint with strategic importance.`,
          `The opportunity is compelling for investors seeking measurable growth with manageable and understandable risks.`,
          `The funds requested will help the company move from promising concept to validated execution engine.`,
          `The market context supports a strong growth narrative supported by real customer demand and clear urgency.`,
          `The company’s value proposition remains clear, focused, and commercially relevant.`,
          `The startup is expected to gain credibility as it proves product adoption and customer retention.`,
          `The long-term ambition is supported by a realistic and disciplined near-term plan.`,
          `This proposition is compelling because it links product innovation with sustainable business performance.`,
          `The business has the ingredients necessary for strong early traction and long-term scale.`,
          `The company’s story is strengthened by a clear narrative of problem, solution, market, and execution.`,
          `The proposed funding round would allow the business to convert its opportunity into measurable momentum.`,
          `The venture is built to create value for customers, stakeholders, and future investors alike.`,
          `The summary reflects a business with genuine commercial logic and strong strategic potential.`,
          `The opportunity is not only about innovation but also about building durable and repeatable growth.`,
          `The startup’s maturity and clarity of purpose make it a credible candidate for support and partnership.`,
          `The next stage of growth can be accelerated by focused capital, strong execution, and continued customer validation.`,
          `This narrative is designed to communicate both strategic ambition and practical implementation discipline.`,
          `The company is well positioned to use its resources effectively in order to build momentum quickly.`,
          `The business case remains compelling because it balances optimism with realism and focus.`,
          `The startup’s potential is reinforced by a clear understanding of how to convert demand into revenue.`,
          `The summary presents a grounded and persuasive case for investment and long-term development.`,
          `The venture’s story combines customer insight, product vision, and market opportunity into a strong investor narrative.`,
          `The founder’s approach reflects thoughtful prioritization and a clear path to execution.`,
          `The opportunity presents a meaningful chance to build a scalable venture with lasting impact.`
        ];
        expandedLines.push(...lines, ...basePoints);
        enhancedData.executiveSummary = expandedLines.slice(0, 50).join('\n');
      }
    }
    return enhancedData;
  } catch (error) {
    console.error('Error improving proposal:', error);
    throw new Error('AI Proposal Improver failed: ' + error.message);
  }
};

module.exports = { improveProposal };
