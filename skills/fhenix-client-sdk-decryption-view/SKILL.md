---
name: fhenix-client-sdk-decryption-view
description: Reveal an encrypted value locally for UI display with decryptForView (always permit-gated, never on-chain-verifiable). Covers utype→JS mapping, permit selection, polling callbacks, the 404 submit-retry, and UI formatting patterns.
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Client SDK — Decrypt to View

## Overview
`decryptForView(ctHash, utype)` reveals a confidential value **locally** so you can show it in the UI. It **always** uses a permit (no `.withoutPermit()` mode) and does **not** return an on-chain-verifiable signature — for that, use `decryptForTx` (see `fhenix-client-sdk-decryption-tx`).

## Flow
1. Read the encrypted handle (`ctHash`) from your contract (view return, event arg, or stored value).
2. Ensure an active permit authorizes decryption of that value.
3. Call `decryptForView(ctHash, utype).execute()` → returns a UI-friendly scalar.

```typescript
import { FheTypes } from '@cofhe/sdk';

await client.connect(publicClient, walletClient);
await client.permits.getOrCreateSelfPermit();

const balance = await client
  .decryptForView(encBalanceHandle, FheTypes.Uint64)
  .execute(); // → bigint
```

## utype → returned JS type
`utype` must match the ciphertext's underlying FHE type:
- `FheTypes.Bool` → `boolean`
- `FheTypes.Uint8 | Uint16 | Uint32 | Uint64 | Uint128` → `bigint`
- `FheTypes.Uint160` (address) → checksummed `0x...` string

## Builder API
- `.execute()` — required, last; resolves to the scalar.
- `.withPermit()` / `.withPermit(hash)` / `.withPermit(permitObj)` — choose the permit (defaults to active).
- `.setAccount(address)` / `.setChainId(chainId)` — override permit/Threshold resolution.
- `.onPoll(cb)` — fires per poll attempt while waiting on the Threshold Network. For `decryptForView`, `operation` is `'sealoutput'`. Callback fields: `operation`, `requestId` (may be `''` during submit retries), `attemptIndex`, `elapsedMs`, `intervalMs`, `timeoutMs`.
- `.set404RetryTimeout(ms)` — how long to retry when the submit endpoint returns `404` before a `requestId` exists (default `10_000`; `0` disables, making `404` a hard failure). Shares the overall timeout budget with polling.

## UI patterns
```typescript
import { formatUnits } from 'viem';
const display = formatUnits(amount, 6);                 // bigint → decimal string
const asNumber = amount <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(amount) : undefined;
const shortOwner = `${owner.slice(0, 6)}…${owner.slice(-4)}`;
```

## Common pitfalls
- **Missing permit** — fails without an active permit for the current `chainId + account`.
- **Wrong `utype`** — must match the ciphertext type.
- **Wrong chain/account** — permits are scoped to `chainId + account`; after a wallet/network switch, create/select the right permit.

## Source docs
- [`client-sdk/guides/decrypt-to-view.mdx`](../fhenix-docs/client-sdk/guides/decrypt-to-view.mdx)
- [`client-sdk/guides/permits.mdx`](../fhenix-docs/client-sdk/guides/permits.mdx)
- Legacy SDK sealing/unsealing: [`cofhejs/guides/sealing-unsealing.mdx`](../fhenix-docs/cofhejs/guides/sealing-unsealing.mdx)

## AI Agent Prompt
> "Write a React hook that reads a `ctHash` from a contract, ensures a self permit, calls `decryptForView` with the correct `utype`, surfaces poll progress via `.onPoll`, and formats a `Uint64` balance with 6 decimals."
