import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rspack } from '@rspack/core';

const require = createRequire(import.meta.url);
const serverRoot = path.resolve(fileURLToPath(import.meta.url), '../..');
const outDir = path.join(serverRoot, 'dist-bundle');

const app = process.argv[2] ?? 'server';
if (!['server', 'ai'].includes(app)) {
  console.error(`未知应用: ${app}（可选 server | ai）`);
  process.exit(1);
}
const outFile = path.join(outDir, `${app}.mjs`);

const compiler = rspack({
  mode: 'production',
  target: 'node24',
  entry: path.join(serverRoot, `apps/${app}/src/main.ts`),
  output: {
    path: outDir,
    filename: `${app}.mjs`,
    asyncChunks: false,
  },
  experiments: { outputModule: true },
  optimization: { minimize: false },
  resolve: {
    extensions: ['.ts', '.tsx', '.mjs', '.js', '.json'],
    extensionAlias: { '.js': ['.ts', '.js'], '.mjs': ['.mts', '.mjs'] },
    alias: {
      '@libs/shared': path.join(serverRoot, 'libs/shared/src'),
    },
  },
  module: {
    rules: [
      {
        test: /\.m?ts$/,
        use: {
          loader: 'builtin:swc-loader',
          options: {
            jsc: {
              parser: { syntax: 'typescript', decorators: true },
              transform: {
                legacyDecorator: true,
                decoratorMetadata: true,
              },
              target: 'es2023',
            },
          },
        },
        type: 'javascript/auto',
      },
    ],
  },
  plugins: [
    // ESM 产物里 node 内置模块的 external 模板仍是 CJS 风格，需要补一个 require
    new rspack.BannerPlugin({
      banner:
        "import { createRequire } from 'node:module';\n" +
        "import { fileURLToPath as __fileURLToPath } from 'node:url';\n" +
        "import { dirname as __pathDirname } from 'node:path';\n" +
        'const require = createRequire(import.meta.url);\n' +
        'const __filename = __fileURLToPath(import.meta.url);\n' +
        'const __dirname = __pathDirname(__filename);',
      raw: true,
      entryOnly: true,
    }),
    // 这些可选包在源码里都是运行时 try/catch 加载，未安装时静默降级
    new rspack.IgnorePlugin({
      resourceRegExp:
        /^(?:@nestjs\/microservices(?:\/microservices-module(?:\.js)?)?|@valkey\/valkey-glide|bufferutil|utf-8-validate|class-transformer|class-validator|pg-native)$/,
    }),
  ],
  stats: 'errors-warnings',
});

compiler.run((err, stats) => {
  if (err) throw err;
  const info = stats.toJson();
  if (stats.hasErrors()) {
    console.error(stats.toString());
    process.exit(1);
  }
  if (stats.hasWarnings()) console.warn(stats.toString());
  const size = require('node:fs').statSync(outFile).size;
  console.log(`bundle ok: ${outFile} (${(size / 1024 / 1024).toFixed(1)} MB)`);
  compiler.close(() => {});
});
