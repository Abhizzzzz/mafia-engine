// Test setup file
// This runs before all tests

// Set test environment variables
process.env.NODE_ENV = 'test';

// Database URL for tests
// Default to 'postgres' (Docker service name) - override with TEST_DATABASE_URL for local testing
if (!process.env.TEST_DATABASE_URL && !process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://user:password@postgres:5432/mafia_engine?schema=public';
}

// Global test timeout
jest.setTimeout(10000);

