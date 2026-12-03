const path = require('path');
const pkg = require('../../packages/react-native-pdf-editor/package.json');

module.exports = {
  dependencies: {
    [pkg.name]: {
      root: path.resolve(__dirname, '../../packages/react-native-pdf-editor'),
      platforms: {
        // Codegen script incorrectly fails without this
        // So we explicitly specify the platforms with empty object
        ios: {},
        android: {},
      },
    },
  },
};
