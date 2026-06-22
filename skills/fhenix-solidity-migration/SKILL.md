---
name: fhenix-solidity-migration
description: Migrate Solidity to CoFHE — replace removed on-chain FHE.decrypt with allowPublic + off-chain decryptForTx + publishDecryptResult/verifyDecryptResult, and add confidentiality to an existing contract (euint state, InE* inputs, FHE.select, allowThis). Includes before/after examples and a checklist.
category: Migration & Gas
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Solidity Migration

## Two migration paths
1. **Old decryption → new flow:** `FHE.decrypt` (synchronous on-chain) was **removed**. Replace with `allowPublic` + off-chain `decryptForTx` + on-chain `publishDecryptResult`/`verifyDecryptResult`.
2. **Transparent contract → confidential:** convert sensitive state to `euint*`, accept `InE*` inputs, replace branching with `FHE.select`, and add ACL grants.

## Path 1: from FHE.decrypt
| | Old | New |
| --- | --- | --- |
| Trigger | `FHE.decrypt(ct)` (on-chain) | `FHE.allowPublic(ct)` (on-chain) + `client.decryptForTx(ct)` (off-chain) |
| Submit | automatic, no proof | `FHE.publishDecryptResult(ct, plaintext, signature)` |
| Verify-only | — | `FHE.verifyDecryptResult(ct, plaintext, signature)` |
| Read | `FHE.getDecryptResultSafe(ct)` | `FHE.getDecryptResultSafe(ct)` (unchanged) |

```solidity
// Before
function request_reveal() external { FHE.decrypt(counter); }
// After
function allow_counter_publicly() external { FHE.allowPublic(counter); }
function reveal_counter(uint64 v, bytes memory sig) external { FHE.publishDecryptResult(counter, v, sig); }
```
Client inserts the off-chain step between the two on-chain calls:
```typescript
await counter.allow_counter_publicly();
const r = await client.decryptForTx(await counter.counter()).withoutPermit().execute();
await counter.reveal_counter(r.decryptedValue, r.signature);
```
**Unshield migration:** `FHE.decrypt(burned)` → `FHE.allowPublic(burned)`, and `claimUnshielded(bytes32)` → `claimUnshielded(bytes32 ctHash, uint64 cleartext, bytes sig)` that calls `publishDecryptResult`. Use `verifyDecryptResult` (no storage) for one-time checks like transfers/burns; `publishDecryptResult` for results others read (auctions/votes/counters).

## Path 2: add FHE to an existing contract
Taking a plaintext voting contract as the example:
1. **Import** `@fhenixprotocol/cofhe-contracts/FHE.sol`.
2. **Encrypt state:** `uint64 votes` → `euint64 votes` (and other sensitive fields).
3. **Encrypted inputs:** accept `InEuint*`/`InEbool` and convert with `FHE.asE…` (don't store `InE*`).
4. **Branchless logic:** replace `if/require` on secret data with `FHE.select`; tally with `FHE.add`.
5. **ACL:** `FHE.allowThis(...)` after every encrypted state update; `FHE.allow(..., user)` for user-readable values.
6. **Reveal:** results via the Path-1 flow (`allowPublic` → `decryptForTx` → `publishDecryptResult`).

## Migration checklist
1. Grep for `FHE.decrypt(` — every call must be replaced.
2. Swap each `FHE.decrypt(ct)` for `FHE.allowPublic(ct)` (or `allow`/`allowSender` for restricted).
3. Add a finalize function taking `(plaintext, signature)` that calls `publishDecryptResult` (or `verifyDecryptResult`).
4. Insert the off-chain `client.decryptForTx()` step in client code.
5. Confirm every encrypted state write is followed by `FHE.allowThis` (and `FHE.allow` where users need access).
6. Pin compatible package versions; re-test in mocks then testnet.

## Source docs
- [`tutorials/migrating-from-fhe-decrypt.mdx`](../fhenix-docs/tutorials/migrating-from-fhe-decrypt.mdx)
- [`tutorials/adding-fhe-to-existing-contract.mdx`](../fhenix-docs/tutorials/adding-fhe-to-existing-contract.mdx)
- Related: `fhenix-on-chain-decryption`, `fhenix-access-control`, `fhenix-encrypted-conditionals`.

## AI Agent Prompt
> "Migrate this contract off `FHE.decrypt`: replace each call with `FHE.allowPublic`, add a `(plaintext, signature)` finalize function using `publishDecryptResult`/`verifyDecryptResult`, insert the `decryptForTx` client step, and verify `allowThis` after every encrypted write."
