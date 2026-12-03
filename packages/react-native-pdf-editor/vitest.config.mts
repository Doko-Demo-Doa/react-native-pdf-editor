import { reactNative } from 'vitest-native';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [reactNative()],
  test: {
    exclude: [...configDefaults.exclude, 'lib/**'],
    coverage: {
      provider: 'v8',
    },
  },
});
