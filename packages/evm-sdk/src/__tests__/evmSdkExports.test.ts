import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import * as sdkNovaConnect from '@tuwaio/sdk/nova-connect/evm';
import * as sdkSatelliteReact from '@tuwaio/sdk/satellite/react/evm';
import { describe, expect, it } from 'vitest';

import * as novaConnect from '../nova-connect.js';
import * as orbit from '../orbit.js';
import * as pulsar from '../pulsar.js';
import * as pulsarSafe from '../pulsar-safe.js';
import * as satellite from '../satellite.js';
import * as satelliteReact from '../satellite-react.js';
import * as siwx from '../siwx.js';

describe('EVM SDK Re-Exports', () => {
  it('re-exports Orbit EVM utilities', () => {
    expect(typeof orbit.createViemClient).toBe('function');
    expect(typeof orbit.checkAndSwitchChain).toBe('function');
    expect(typeof orbit.createBundlerRpcClient).toBe('function');
  });

  it('re-exports Pulsar EVM adapters and trackers', () => {
    expect(typeof pulsar.pulsarEvmAdapter).toBe('function');
    expect(typeof pulsar.evmTracker).toBe('function');
    expect(typeof pulsar.erc4337Tracker).toBe('function');
    expect(typeof pulsar.selectEvmTxExplorerLink).toBe('function');
  });

  it('re-exports the Safe tracker of Pulsar alone, from the entry of @tuwaio/pulsar-evm without wagmi', () => {
    expect(typeof pulsarSafe.createSafeFetcher).toBe('function');
    expect(typeof pulsarSafe.safeTrackerForStore).toBe('function');
    expect(typeof pulsarSafe.safePollingInterval).toBe('function');
    expect(pulsarSafe.SafeTransactionServiceUrls).toBeDefined();
    expect('pulsarEvmAdapter' in pulsarSafe).toBe(false);
  });

  it('re-exports Satellite EVM connection adapters and watchers', () => {
    expect(typeof satellite.satelliteEVMAdapter).toBe('function');
    expect(typeof satellite.createEVMConnectionsWatcher).toBe('function');
  });

  it('re-exports the Nova Connect entry point of @tuwaio/sdk, so both share one copy of Nova Connect', () => {
    expect(novaConnect.EVMConnectorsWatcher).toBe(sdkNovaConnect.EVMConnectorsWatcher);
  });

  it('registers the EVM chain helpers of Nova Connect when /nova-connect is imported', () => {
    // The registry of `@tuwaio/nova-connect` lives on `globalThis` under this global symbol.
    const registry = (globalThis as Record<symbol, unknown>)[Symbol.for('tuwaio.nova-connect.chainAdapters')];
    expect(registry).toBeInstanceOf(Map);
    expect((registry as Map<string, unknown>).has('evm')).toBe(true);
  });

  it('re-exports the headless Satellite React EVM watcher through @tuwaio/sdk', () => {
    expect(typeof satelliteReact.EVMConnectorsWatcher).toBe('function');
    expect(satelliteReact.EVMConnectorsWatcher).toBe(sdkSatelliteReact.EVMConnectorsWatcher);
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
    expect(pkg.exports).toHaveProperty('./satellite/react');
    for (const [subpath, target] of Object.entries(pkg.exports)) {
      const files = typeof target === 'string' ? [target] : Object.values(target).flatMap(Object.values<string>);
      for (const file of files) {
        expect(existsSync(join(pkgRoot, file)), `${subpath} -> ${file}`).toBe(true);
      }
    }
    expect(pkg.engines?.node).toBe('>=22');
  });

  it('re-exports Nova Connect EVM components', () => {
    expect(novaConnect.EVMConnectorsWatcher).toBeDefined();
  });

  it('re-exports SIWX EVM signers and verifiers', () => {
    expect(typeof siwx.createEvmSiwxSigner).toBe('function');
    expect(typeof siwx.verifyEip191).toBe('function');
    expect(typeof siwx.verifyEip1271).toBe('function');
  });
});
