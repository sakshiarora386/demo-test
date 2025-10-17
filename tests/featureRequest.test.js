const request = require('supertest');
const app = require('../src/index');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Mock PrismaClient
jest.mock('@prisma/client', () => {
  const mockCreate = jest.fn();
  const mockTransaction = jest.fn(callback => callback({ featureRequest: { create: mockCreate } }));
  
  return {
    PrismaClient: jest.fn().mockImplementation(() => ({
      featureRequest: {
        create: mockCreate
      },
      $transaction: mockTransaction,
      $disconnect: jest.fn()
    })),
    mockCreate,
    mockTransaction
  };
});

describe('POST /api/feature-requests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a new feature request with valid data', async () => {
    const mockFeatureRequest = {
      id: 'mock-uuid',
      title: 'Test Feature',
      description: 'This is a test feature',
      status: 'NEW',
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'user123'
    };

    prisma.featureRequest.create.mockResolvedValue(mockFeatureRequest);
    prisma.$transaction.mockImplementation(callback => callback({ featureRequest: { create: prisma.featureRequest.create } }));

    const response = await request(app)
      .post('/api/feature-requests')
      .send({
        title: 'Test Feature',
        description: 'This is a test feature'
      });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(mockFeatureRequest);
    expect(prisma.$transaction).toHaveBeenCalled();
    expect(prisma.featureRequest.create).toHaveBeenCalledWith({
      data: {
        title: 'Test Feature',
        description: 'This is a test feature',
        createdBy: 'user123'
      }
    });
  });

  it('should return 400 if title is missing', async () => {
    const response = await request(app)
      .post('/api/feature-requests')
      .send({
        description: 'This is a test feature'
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('errors');
    expect(prisma.featureRequest.create).not.toHaveBeenCalled();
  });

  it('should create a feature request with only title', async () => {
    const mockFeatureRequest = {
      id: 'mock-uuid',
      title: 'Test Feature',
      description: null,
      status: 'NEW',
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'user123'
    };

    prisma.featureRequest.create.mockResolvedValue(mockFeatureRequest);
    prisma.$transaction.mockImplementation(callback => callback({ featureRequest: { create: prisma.featureRequest.create } }));

    const response = await request(app)
      .post('/api/feature-requests')
      .send({
        title: 'Test Feature'
      });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(mockFeatureRequest);
    expect(prisma.$transaction).toHaveBeenCalled();
    expect(prisma.featureRequest.create).toHaveBeenCalledWith({
      data: {
        title: 'Test Feature',
        description: undefined,
        createdBy: 'user123'
      }
    });
  });
});