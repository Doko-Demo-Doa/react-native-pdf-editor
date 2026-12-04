import { cpSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);
const sourceDir = path.join(repoRoot, 'packages', 'pdf-editor-core', 'src');

const defaultTargets = [
  path.join(repoRoot, 'packages', 'react-native-pdf-editor'),
  path.join(repoRoot, 'packages', 'nitro-ui-pdf-editor'),
];

const targetArgs = process.argv.slice(2);
const targets =
  targetArgs.length > 0
    ? targetArgs.map((arg) => path.resolve(process.cwd(), arg))
    : defaultTargets;

for (const targetRoot of targets) {
  const destDir = path.join(targetRoot, 'src', 'core');
  rmSync(destDir, { recursive: true, force: true });
  cpSync(sourceDir, destDir, { recursive: true });
}
