const { getNearbyRecommendations } = require('../services/recommendations');

const getRecommendations = async (request, response) => {
  try {
    const recommendations = await getNearbyRecommendations(request.username);
    if (!recommendations) {
      return response.status(404).json({
        success: false,
        message: 'Set a delivery location to get nearby recommendations'
      });
    }

    return response.status(200).json({ success: true, ...recommendations });
  } catch (error) {
    console.error('Recommendation lookup error:', error);
    return response.status(500).json({
      success: false,
      message: 'Unable to load nearby recommendations'
    });
  }
};

module.exports = { getRecommendations };
