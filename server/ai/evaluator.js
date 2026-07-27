const { predictEvaluation } = require('./localReadinessModel');

const evaluateStartup = async (startup) => {
  try {
    const evaluation = predictEvaluation(startup);
    return evaluation;
  } catch (error) {
    console.error('Error evaluating startup:', error);
    throw new Error('Local evaluation engine failed: ' + error.message);
  }
};

module.exports = { evaluateStartup };
