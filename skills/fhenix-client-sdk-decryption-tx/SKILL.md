---
name: fhenix-client-sdk-decryption-tx
description: Reveal an encrypted value on-chain with decryptForTx — returns {ctHash, decryptedValue, signature} from the Threshold Network, then publish via FHE.publishDecryptResult or verify with FHE.verifyDecryptResult. Covers permit vs withoutPermit, the result shape, and the on-chain publish/verify wrappers.
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Client SDK — Decrypt to Transact

## Overview
`decryptForTx(ctHash)` reveals a confidential value **for on-chain use**: it returns the plaintext plus a **Threshold Network signature** so a contract can verify the reveal when you publish it. Use it for unshielding tokens or finalizing private auctions/games. For UI-only display (no on-chain signature), use `decryptForView` instead.

It does **not** take a `utype` — the result is always a `bigint` (intended for a tx).

## Result shape
`.execute()` resolves to:
- `ctHash: bigint | string` — the handle decrypted
- `decryptedValue: bigint` — the plaintext
- `signature: 0x${string}` — Threshold Network signature

## Permit vs withoutPermit (pick exactly one)
- `.withoutPermit()` — works only if the contract's ACL policy allows anyone to decrypt that `ctHash` (e.g. unshielding, auction reveal where the value is OK to make public).
- `.withPermit()` / `.withPermit(hash)` / `.withPermit(permitObj)` — required when the ACL policy restricts decryption.

```typescript
const res = await client.decryptForTx(ctHash).withoutPermit().execute();
res.decryptedValue; res.signature;
```

## Write the result on-chain
Two patterns — both call FHE.sol via a function on **your** contract:

**Publish** (result becomes referencable by others):
```solidity
import '@fhenixprotocol/cofhe-contracts/FHE.sol';
function publishDecryptResult(bytes32 ctHash, uint32 plaintext, bytes calldata signature) external {
  FHE.publishDecryptResult(ctHash, plaintext, signature);
}
```
**Verify-only** (no global publish — check signature inline):
```solidity
function unshield(bytes32 ctHash, uint32 plaintext, bytes calldata signature) external {
  require(FHE.verifyDecryptResult(ctHash, plaintext, signature), 'Invalid decrypt signature');
  // ...continue protocol logic...
}
```
```typescript
const tx = await myContract.publishDecryptResult(res.ctHash, res.decryptedValue, res.signature);
await tx.wait();
```
⚠️ `decryptedValue` is a `bigint`; if the Solidity param is a smaller int (`uint32`), ensure it's in range.

## Builder API
- `.execute()` — required, last; returns `{ ctHash, decryptedValue, signature }`.
- `.withPermit(...)` / `.withoutPermit()` — exactly one is **required**.
- `.setAccount(address)` / `.setChainId(chainId)` — override permit/Threshold resolution.
- `.onPoll(cb)` — per-poll callback; `operation` is always `'decrypt'` here. Fields: `operation`, `requestId` (may be `''` during submit retries), `attemptIndex`, `elapsedMs`, `intervalMs`, `timeoutMs`.
- `.set404RetryTimeout(ms)` — submit-retry window for `404` before a `requestId` exists (default `10_000`; `0` disables). Shares the overall timeout budget with polling.

## How verification works (under the hood)
The Threshold Network's Dispatcher signs a fixed 76-byte message `(result, enc_type, chain_id, ct_hash)`; the TaskManager reconstructs and verifies it against the registered `decryptResultSigner`. Use the `evm` signature `v` format for direct Solidity `ecrecover` compatibility. See `fhenix-on-chain-decryption` and `fhenix-cofhe-architecture`.

## Common pitfalls
- **Forgetting to choose a permit mode** — you must call exactly one of `.withPermit(...)` / `.withoutPermit()`.
- **Wrong chain/account** on ACL/permit errors — check the connected chain and account.

## Source docs
- [`client-sdk/guides/decrypt-to-tx.mdx`](../fhenix-docs/client-sdk/guides/decrypt-to-tx.mdx)
- [`client-sdk/guides/writing-decrypt-result.mdx`](../fhenix-docs/client-sdk/guides/writing-decrypt-result.mdx)

## AI Agent Prompt
> "Write an off-chain script + Solidity wrapper that reads an auction's `highestBid` handle, calls `decryptForTx().withoutPermit()`, and submits `(ctHash, decryptedValue, signature)` to a `revealWinner` function that verifies it with `FHE.verifyDecryptResult`."
