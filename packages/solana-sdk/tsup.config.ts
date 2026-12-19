import { defineConfig } from 'tsup';

import pkg from './package.json';

export default defineConfig([
  {
    format: ['cjs', 'esm'],
    entry: [
      './src/orbit.ts',
      './src/orbit-signer.ts',
      './src/pulsar.ts',
      './src/satellite.ts',
      './src/satellite-react.ts',
      './src/nova-connect.ts',
      './src/siwx.ts',
    ],
    sourcemap: false,
    splitting: true,
    treeshake: true,
    minify: true,
    clean: true,
    dts: true,
    external: [
      ...Object.keys(pkg.peerDependencies || {}),
      ...Object.keys(pkg.devDependencies || {}),
      ...Object.keys(pkg.dependencies || {}),
    ],
  },
]);
