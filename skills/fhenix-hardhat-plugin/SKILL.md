---
name: fhenix-hardhat-plugin
description: Configure @cofhe/hardhat-plugin for local FHE development — auto-deployed CoFHE mocks, the hre.cofhe client API, hre.cofhe.mocks plaintext readers, pre-configured networks (localcofhe/eth-sepolia/arb-sepolia), and config knobs (logMocks, mocksDeployVerbosity).
category: Foundation
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Hardhat Plugin

## Overview
`@cofhe/hardhat-plugin` extends Hardhat to build and test FHE contracts locally: it auto-deploys mock contracts simulating the full CoFHE stack, adds `hre.cofhe` (clients) and `hre.cofhe.mocks` (raw plaintext access), and injects pre-configured networks. **Package is `@cofhe/hardhat-plugin`** (not the older `@fhenixprotocol/cofhe-hardhat-plugin`).

## Install & config
```bash
npm install @cofhe/hardhat-plugin @cofhe/sdk @cofhe/mock-contracts @fhenixprotocol/cofhe-contracts
```
```typescript
// hardhat.config.ts
import '@cofhe/hardhat-plugin';

export default {
  solidity: '0.8.28',
  cofhe: {
    logMocks: true,             // runtime FHE-op logging (default true)
    gasWarning: true,           // warn on high mock gas (default true)
    mocksDeployVerbosity: 'v',  // '' silent | 'v' summary (default) | 'vv' full per-contract
  },
};
```
That's all that's needed — mocks deploy automatically before every `npx hardhat test` and `npx hardhat node`.

## Pre-configured networks
Injected automatically (override by redefining the key under `networks`):

| Network | URL | Chain ID |
| --- | --- | --- |
| `localcofhe` | `http://127.0.0.1:42069` | — |
| `eth-sepolia` | Ethereum Sepolia RPC | `11155111` |
| `arb-sepolia` | Arbitrum Sepolia RPC | `421614` |

For testnets set `PRIVATE_KEY` (and optionally `SEPOLIA_RPC_URL` / `ARBITRUM_SEPOLIA_RPC_URL`).

## Auto-deployment & manual deploy
Skip auto-deploy (e.g. tests target an external RPC only): `COFHE_SKIP_MOCKS_DEPLOY=1 npx hardhat test`. Manual:
```bash
npx hardhat task:cofhe-mocks:deploy            # or --deployTestBed false / --silent true
```
```typescript
await hre.cofhe.mocks.deployMocks();            // from a test/script
```

## Using the client in tests/tasks
```typescript
import { task } from 'hardhat/config';
task('increment', 'Increment counter').setAction(async (_, hre) => {
  const [signer] = await hre.ethers.getSigners();
  const cofheClient = await hre.cofhe.createClientWithBatteries(signer); // connects + pre-creates a self-permit
  // ... encryptInputs / decryptForView / contract calls
});
```

## Mock contracts (`hre.cofhe.mocks`)
The mocks simulate the stack: `MockTaskManager` (stores plaintext on-chain), `MockACL`, `MockZkVerifier`, `MockThresholdNetwork`, plus a `TestBed` helper. Typed accessors: `getMockTaskManager()`, `getMockACL()`, `getMockThresholdNetwork()`, `getMockZkVerifier()`, `getTestBed()`. The SDK auto-detects the mock env (by `MockZkVerifier` bytecode) and skips real ZK proving.

Read plaintext directly (no permit needed — Hardhat network only):
```typescript
const plaintext = await hre.cofhe.mocks.getPlaintext(ctHash);      // bigint
await hre.cofhe.mocks.expectPlaintext(ctHash, 100n);               // chai assertion
```
⚠️ `getPlaintext`/`expectPlaintext` throw on `localcofhe` or any real network.

## Source docs
- [`client-sdk/hardhat-plugin/getting-started.mdx`](../fhenix-docs/client-sdk/hardhat-plugin/getting-started.mdx) · [`mock-contracts.mdx`](../fhenix-docs/client-sdk/hardhat-plugin/mock-contracts.mdx) · [`logging.mdx`](../fhenix-docs/client-sdk/hardhat-plugin/logging.mdx) · [`client.mdx`](../fhenix-docs/client-sdk/hardhat-plugin/client.mdx) · [`testing.mdx`](../fhenix-docs/client-sdk/hardhat-plugin/testing.mdx)
- [`client-sdk/reference/hardhat-reference.mdx`](../fhenix-docs/client-sdk/reference/hardhat-reference.mdx)
- See also `fhenix-testing-and-mocks`.

## AI Agent Prompt
> "Set up `hardhat.config.ts` with `@cofhe/hardhat-plugin` for Sepolia + Arbitrum Sepolia + local mocks, and write a task that connects a client with `hre.cofhe.createClientWithBatteries` and asserts contract state with `hre.cofhe.mocks.expectPlaintext`."
