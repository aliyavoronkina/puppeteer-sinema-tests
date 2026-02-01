module.exports = {
  testTimeout: 60000,
  verbose: true,
  testEnvironment: 'node',
  setupFilesAfterEnv: ['./tests/hooks.js'],
  reporters: ['default']
};