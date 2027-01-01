// Goes through `@tuwaio/sdk` so the headless EVM watcher shares one copy of `@tuwaio/satellite-react` with the other
// subpaths without pulling in `@tuwaio/nova-connect`.
export * from '@tuwaio/sdk/satellite/react/evm';
