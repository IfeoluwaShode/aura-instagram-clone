// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Ignore convex files from Metro bundler since they're backend files
config.watchFolders = [__dirname];
config.resolver.sourceExts = [...config.resolver.sourceExts, 'cjs'];

// Blacklist/block convex directory from being processed by Metro
config.resolver.blockList = [
  /convex\/_generated/,
  /convex\/.*\.ts$/,
  /node_modules\/convex\/dist/
];

module.exports = config;