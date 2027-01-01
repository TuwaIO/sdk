import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

// Every package of the repository, not only this one
const packagesDir = resolve(import.meta.dirname, '../../..');
const packages = readdirSync(packagesDir).filter((name) => existsSync(join(packagesDir, name, 'package.json')));

type Files = { types: string; default: string };
type Entry = string | { import: Files; require: Files };

/** The declaration file a build writes beside its code. */
const typesBeside = (code = '') => code.replace(/\.(c?)js$/, '.d.$1ts');

// With one `types` line for both, a CommonJS project gets the types of the ESM build, and TypeScript refuses the import
// (TS1479, under `module` Node16 and Node18)
describe('the types of an entry', () => {
  it.each(packages)('are those of the build that is taken: %s', (name) => {
    const { exports } = JSON.parse(readFileSync(join(packagesDir, name, 'package.json'), 'utf8')) as {
      exports: Record<string, Entry>;
    };
    const entries = Object.entries(exports).flatMap(([entry, files]) =>
      typeof files === 'string' ? [] : [{ entry, ...files }],
    );

    expect(entries.length).toBeGreaterThan(0);
    for (const { entry, import: esm, require: cjs } of entries) {
      expect(esm, entry).toEqual({ types: typesBeside(esm.default), default: expect.stringMatching(/\.js$/) });
      expect(cjs, entry).toEqual({ types: typesBeside(cjs.default), default: expect.stringMatching(/\.cjs$/) });
      // TypeScript takes the first condition that fits, and `default` always does
      expect([Object.keys(esm)[0], Object.keys(cjs)[0]], entry).toEqual(['types', 'types']);
    }
  });
});
