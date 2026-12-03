const path = require('path');
const { getConfig } = require('react-native-builder-bob/babel-config');
const pkg = require('../../packages/react-native-pdf-editor/package.json');

const root = path.resolve(__dirname, '../../packages/react-native-pdf-editor');

module.exports = function (api) {
  api.cache(true);

  return getConfig(
    {
      presets: ['babel-preset-expo'],
      plugins: [
        ['@babel/plugin-syntax-decorators', { version: '2023-11' }],
        'react-native-worklets/plugin', // must be last
      ],
    },
    { root, pkg }
  );
};
