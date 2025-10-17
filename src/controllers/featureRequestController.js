const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Create a new feature request
 * @route POST /api/feature-requests
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware function
 * @returns {object} Created feature request
 */
const createFeatureRequest = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    
    // In a real app, you would get the user ID from authentication
    // TODO: Replace with proper authentication
    const createdBy = 'user123'; // Placeholder user ID
    
    // Use a transaction for database operations
    const featureRequest = await prisma.$transaction(async (tx) => {
      const request = await tx.featureRequest.create({
        data: {
          title,
          description,
          createdBy
        }
      });
      
      console.log(`Feature request created: ${request.id}`);
      return request;
    });
    
    res.status(201).json(featureRequest);
  } catch (error) {
    console.error(`Error creating feature request: ${error.message}`);
    
    // Create a more specific error
    if (error.code === 'P2002') {
      error.statusCode = 409;
      error.message = 'A feature request with this title already exists';
    }
    
    next(error);
  }
};

module.exports = {
  createFeatureRequest
};