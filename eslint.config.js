import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import hooks from 'eslint-plugin-react-hooks';
import refresh from 'eslint-plugin-react-refresh';
import sort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';
import path from 'node:path';
import tseslint from 'typescript-eslint';

const layers = ['app', 'pages', 'widgets', 'features', 'entities', 'shared'];
const sourceRoot = path.resolve('src');

// Resolve both aliases and relative paths so boundaries cannot be bypassed.
const architecture = {
  meta: { type: 'problem', schema: [], messages: { boundary: '{{reason}}' } },
  create(context) {
    const current = path.relative(sourceRoot, context.filename).split(path.sep);
    const sourceLayer = current[0];
    const sourceUnit =
      sourceLayer === 'app' ? 'app' : current.slice(0, 2).join('/');
    function check(node) {
      const specifier = node.source?.value;
      if (typeof specifier !== 'string') return;
      if (!specifier.startsWith('@/') && !specifier.startsWith('.')) return;
      const destination = specifier.startsWith('@/')
        ? path.resolve(sourceRoot, specifier.slice(2))
        : path.resolve(path.dirname(context.filename), specifier);
      const target = path.relative(sourceRoot, destination).split(path.sep);
      const targetLayer = target[0];
      const report = (reason) =>
        context.report({ node, messageId: 'boundary', data: { reason } });
      if (!layers.includes(sourceLayer)) return;
      if (!layers.includes(targetLayer)) {
        report('Source imports must stay within the FSD layers.');
        return;
      }
      if (layers.indexOf(targetLayer) < layers.indexOf(sourceLayer)) {
        report('Lower layers must not import higher layers.');
        return;
      }
      const targetUnit =
        targetLayer === 'app' ? 'app' : target.slice(0, 2).join('/');
      const sameUnit = sourceUnit === targetUnit;
      if (
        sourceLayer === targetLayer &&
        !sameUnit &&
        sourceLayer !== 'shared'
      ) {
        report(
          'Independent slices on the same layer must not import each other.',
        );
      } else if (sameUnit && specifier.startsWith('@/')) {
        report('Use relative imports within the same slice or app layer.');
      } else if (!sameUnit && !specifier.startsWith('@/')) {
        report('Use the @ alias between slices and layers.');
      } else if (
        !sameUnit &&
        targetLayer !== 'app' &&
        targetLayer !== 'shared' &&
        !(
          target.length === 2 ||
          (target.length === 3 && /^index(?:\.[cm]?[jt]sx?)?$/.test(target[2]))
        )
      ) {
        report('Import business slices through their index.ts public API.');
      }
    }
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
    };
  },
};

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'coverage/**', '.npm-cache/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'vite.config.ts'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: {
      'react-hooks': hooks,
      'react-refresh': refresh,
      'simple-import-sort': sort,
      fsd: { rules: { architecture } },
    },
    rules: {
      ...hooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'error',
        { allowConstantExport: true },
      ],
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      '@typescript-eslint/no-unused-vars': 'error',
      'fsd/architecture': 'error',
    },
  },
  prettier,
);
