import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import * as sdkNovaConnect from '@tuwaio/sdk/nova-connect/solana';
import * as sdkSatelliteReact from '@tuwaio/sdk/satellite/react/solana';
import { describe, expect, it } from 'vitest';

import * as novaConnect from '../nova-connect.js';
import * as orbit from '../orbit.js';
import * as orbitSigner from '../orbit-signer.js';
import * as pulsar from '../pulsar.js';
import * as satellite from '../satellite.js';
import * as satelliteReact from '../satellite-react.js';
import * as siwx from '../siwx.js';

describe('Solana SDK Re-Exports', () => {
  it('re-exports Orbit Solana utilities', () => {
    expect(typeof orbit.createSolanaRPC).toBe('function');
    expect(typeof orbit.createSolanaClientWithCache).toBe('function');
    expect(typeof orbit.getSolanaExplorerLink).toBe('function');
  });

  it('re-exports Pulsar Solana adapters and trackers', () => {
    expect(typeof pulsar.pulsarSolanaAdapter).toBe('function');
    expect(typeof pulsar.solanaFetcher).toBe('function');
    expect(typeof pulsar.signAndSendSolanaTx).toBe('function');
  });

  it('re-exports Satellite Solana connection adapters and watchers', () => {
    expect(typeof satellite.satelliteSolanaAdapter).toBe('function');
    expect(typeof satellite.createSolanaConnectionsWatcher).toBe('function');
  });

  it('re-exports the Nova Connect entry point of @tuwaio/sdk, so both share one copy of Nova Connect', () => {
    expect(novaConnect.SolanaConnectorsWatcher).toBe(sdkNovaConnect.SolanaConnectorsWatcher);
  });

  it('registers the Solana chain helpers of Nova Connect when /nova-connect is imported', () => {
    // The registry of `@tuwaio/nova-connect` lives on `globalThis` under this global symbol.
    const registry = (globalThis as Record<symbol, unknown>)[Symbol.for('tuwaio.nova-connect.chainAdapters')];
    expect(registry).toBeInstanceOf(Map);
    expect((registry as Map<string, unknown>).has('solana')).toBe(true);
  });

  it('re-exports the lightweight Solana message signer entry without Wallet Standard', () => {
    expect(typeof orbitSigner.createSolanaMessageSigner).toBe('function');
    expect('createSolanaRPC' in orbitSigner).toBe(false);
  });

  it('re-exports the headless Satellite React Solana watcher through @tuwaio/sdk', () => {
    expect(typeof satelliteReact.SolanaConnectorsWatcher).toBe('function');
    expect(satelliteReact.SolanaConnectorsWatcher).toBe(sdkSatelliteReact.SolanaConnectorsWatcher);
  });

  it('keeps sideEffects for Nova Connect registration, resolves every export, and declares Node engines', () => {
    const pkgRoot = join(__dirname, '../..');
    const pkg = JSON.parse(readFileSync(join(pkgRoot, 'package.json'), 'utf8')) as {
      exports: Record<string, string | Record<string, Record<string, string>>>;
      sideEffects?: boolean | string[];
      engines?: { node?: string };
    };

    expect(pkg.sideEffects).not.toBe(false);
    expect(pkg.sideEffects).toEqual(expect.arrayContaining(['./dist/nova-connect.js', './dist/nova-connect.cjs']));
    expect(pkg.exports).toHaveProperty('./orbit/signer');
    expect(pkg.exports).toHaveProperty('./satellite/react');
    for (const [subpath, target] of Object.entries(pkg.exports)) {
      const files = typeof target === 'string' ? [target] : Object.values(target).flatMap(Object.values<string>);
      for (const file of files) {
        expect(existsSync(join(pkgRoot, file)), `${subpath} -> ${file}`).toBe(true);
      }
    }
    expect(pkg.engines?.node).toBe('>=22');
  });

  it('re-exports Nova Connect Solana components', () => {
    expect(novaConnect.SolanaConnectorsWatcher).toBeDefined();
  });

  it('re-exports SIWX Solana signers and verifiers', () => {
    expect(typeof siwx.createSolanaSiwxSigner).toBe('function');
    expect(typeof siwx.verifyEd25519).toBe('function');
  });
});
