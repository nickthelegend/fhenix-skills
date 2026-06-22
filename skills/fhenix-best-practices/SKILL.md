---
name: fhenix-best-practices
description: Security + efficiency rules for CoFHE contracts — always allowThis after state changes, never branch/require on encrypted data (use FHE.select), publish decrypted data sparingly (prefer verify/decryptForView), minimize ops + use minimal bit-width + reuse encrypted constants, plan for async, and FHERC20-specific cautions.
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix FHE Best Practices

## Security
1. **Always update permissions.** After modifying any encrypted value you'll use later, call `FHE.allowThis(value)` (and `FHE.allow(value, user)` for user-readable values). Missing `allowThis` is the #1 FHE bug.
2. **Never branch on encrypted data.** No `if (ebool)`, `require(ebool)`, or `while` on encrypted conditions — it leaks via execution path/timing. Use **`FHE.select(cond, a, b)`** for constant-time logic. Don't decrypt just to branch.
   ```solidity
   // ❌ FHE.publishDecryptResult(condition, p, sig); if (p > 0) {...}
   // ✅ result = FHE.select(condition, a, b);
   ```
3. **Publish decrypted data carefully.** Publishing makes plaintext permanently public. Evaluate information leakage first; **minimize** what you publish; prefer `FHE.verifyDecryptResult` (confirm without storing) over `publishDecryptResult`, and `decryptForView` (UI-only) when no on-chain proof is needed.
4. **Unchecked arithmetic.** `euint` math wraps on overflow (no revert, by design). Size types so wrap-around can't corrupt logic.
5. **Division/remainder by zero** returns an encrypted max-value sentinel (no leak) — guard the divisor with `FHE.select` when correctness depends on it.

## Performance / efficiency
- **Minimize FHE operations** — each adds real compute/gas overhead.
- **Use the smallest bit-width** that's safe (`euint32` over `euint64` when 32 bits suffice).
- **Reuse encrypted constants** — encrypt `0`/`1`/common thresholds once (e.g. in the constructor), `allowThis` them, and reuse:
  ```solidity
  euint32 ONE = FHE.asEuint32(1); FHE.allowThis(ONE);
  counter = FHE.add(counter, ONE);   // reused, no re-encrypt
  ```
- **Batch** decrypt publish/verify via `publishDecryptResultBatch` / `verifyDecryptResultBatch`.

## Plan for async + dev workflow
- CoFHE ops are asynchronous — add loading/progress UI; use `.onStep((step, ctx) => …)` on `encryptInputs` (`InitTfhe → FetchKeys → Pack → Prove → Verify`).
- **Start in mocks** (instant, plaintext visible for debugging); then test on **testnet** for accurate gas (mock gas is higher than production). Cover zero/max/boundary values and missing-permission cases.

## FHERC20-specific cautions
- **Operators** have full balance access until expiry — use **short expirations** (`uint48(block.timestamp + 10 minutes)`), avoid `type(uint48).max`, and offer revocation via `setOperator(addr, block.timestamp)`. Expiration is **unix seconds**, not ms.
- **Zero-replacement:** a transfer with insufficient balance moves `0` instead of reverting — always use the returned `euint64 transferred`, not the requested amount.
- **Reentrancy in `onConfidentialTransferReceived`:** use `ReentrancyGuard` + checks-effects-interactions; validate `msg.sender`/`from`/`data`, and return `FHE.asEbool(false)` to reject.
- **Unshield → claim** requires a decryption proof: `unshield` → get claim `ctHash` → `decryptForTx` → `claimUnshielded(ctHash, value, sig)`.

## Source docs
- [`fhe-library/introduction/best-practices.mdx`](../fhenix-docs/fhe-library/introduction/best-practices.mdx)
- [`fhe-library/confidential-contracts/fherc20/best-practices.mdx`](../fhenix-docs/fhe-library/confidential-contracts/fherc20/best-practices.mdx)
- Related skills: `fhenix-access-control`, `fhenix-encrypted-conditionals`, `fhenix-gas-optimization`.

## AI Agent Prompt
> "Review this CoFHE contract for: missing `allowThis` after state writes, any branching/`require` on `ebool`, over-eager `publishDecryptResult`, oversized integer types, and (if FHERC20) unbounded operator expirations or ignored `transferred` return values."
