---
name: fhenix-on-chain-decryption
description: The on-chain side of decryption — allowPublic → off-chain decryptForTx → publish/verify with FHE.publishDecryptResult / verifyDecryptResult(Safe) / batch variants / getDecryptResult(Safe). Covers the 3-step flow, the verify-vs-publish choice, type overloads, and version notes.
category: Core FHE Ops
difficulty: Advanced
version: "0.1.2"
---

# Fhenix On-Chain Decryption

## Overview
Decryption is a **two-phase, multi-step** process — there is no synchronous on-chain `FHE.decrypt`. The Threshold Network (MPC) decrypts off-chain and signs the result (ECDSA, via its Dispatcher); the contract verifies that signature on-chain.

**The 3 steps:**
1. **On-chain:** grant decrypt permission on the handle — `FHE.allowPublic(ct)` (anyone) / `FHE.allow(ct, addr)` / `FHE.allowSender(ct)`.
2. **Off-chain:** client calls `decryptForTx(ctHash)` (see `fhenix-client-sdk-decryption-tx`) → `{ ctHash, decryptedValue (bigint), signature }`.
3. **On-chain:** submit the result via publish or verify.

## Publish vs verify (step 3)
| Function | Behavior | Use when |
| --- | --- | --- |
| `FHE.publishDecryptResult(ct, plaintext, sig)` | Verifies sig, **stores** result on-chain (readable via `getDecryptResult`). Reverts on bad sig. | Result should be globally reusable |
| `FHE.verifyDecryptResult(ct, plaintext, sig) → bool` | Verifies sig **without storing**. Reverts on bad sig. | Only need to confirm authenticity in-tx |
| `FHE.verifyDecryptResultSafe(...) → bool` | Returns `false` instead of reverting | Branch on validity without revert |

```solidity
// Publish (e.g. auction reveal)
function revealWinner(euint64 ct, uint64 plaintext, bytes calldata sig) external onlyAuctioneer {
    FHE.publishDecryptResult(ct, plaintext, sig);
    winningBid = plaintext;
}
// Verify-only (e.g. unshield)
function unshield(bytes32 ct, uint32 plaintext, bytes calldata sig) external {
    require(FHE.verifyDecryptResult(ct, plaintext, sig), "Invalid decrypt proof");
    // ...protocol logic...
}
```
Type-specific overloads exist for `ebool`/`euint8…128`/`eaddress`; the plaintext param type matches the handle type. ⚠️ `decryptedValue` is a `bigint`/`uint256` — ensure it fits a narrower Solidity type.

## Batch variants
- `FHE.publishDecryptResultBatch(handles[], values[], sigs[])` — typed per element type, plus a raw `uint256[]` overload.
- `FHE.verifyDecryptResultBatch(...) → bool` (reverts if any sig fails to recover) and `verifyDecryptResultBatchSafe(...) → bool[]`. *(Batch verify added in `cofhe-contracts@v0.1.2`.)*

## Reading published results
- `FHE.getDecryptResult(ct) → uint256` — reverts if not yet available.
- `FHE.getDecryptResultSafe(ct) → (uint256 result, bool decrypted)` — non-reverting.

## How verification works
The Dispatcher signs a fixed **76-byte** message `(result, enc_type, chain_id, ct_hash)`; the TaskManager reconstructs the keccak256 hash and recovers the signer, comparing to the registered `decryptResultSigner`. Anyone holding a valid signature can publish (permissionless) — no trust in the publisher. See `fhenix-cofhe-architecture`.

## Common pitfalls
- **Missing ACL grant** — without `allowPublic`/`allow`, the off-chain decrypt request is denied.
- **Type mismatch / out-of-range** plaintext for a narrower Solidity type.
- Forgetting that `decryptForView` (UI-only) returns **no** verifiable signature — use `decryptForTx` for on-chain use.

## Source docs
- [`fhe-library/core-concepts/decryption-operations.mdx`](../fhenix-docs/fhe-library/core-concepts/decryption-operations.mdx)
- [`fhe-library/reference/fhe-sol/decryption.mdx`](../fhenix-docs/fhe-library/reference/fhe-sol/decryption.mdx)
- [`deep-dive/data-flows/off-chain-decryption-flow.mdx`](../fhenix-docs/deep-dive/data-flows/off-chain-decryption-flow.mdx) · client side: `fhenix-client-sdk-decryption-tx`.

## AI Agent Prompt
> "Implement an auction reveal: `closeBidding()` calls `FHE.allowPublic(highestBid)`, then `revealWinner(ct, plaintext, sig)` publishes via `FHE.publishDecryptResult`. Add an alternate `unshield` that uses `verifyDecryptResult` without publishing."
