// Lets the app import the shared lesson engine and the lesson files, which
// live next to app/ in the repo (../engine, ../content) rather than inside it.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const repoRoot = path.resolve(__dirname, '..');
const config = getDefaultConfig(__dirname);

config.watchFolders = [path.join(repoRoot, 'engine'), path.join(repoRoot, 'content')];

module.exports = config;
