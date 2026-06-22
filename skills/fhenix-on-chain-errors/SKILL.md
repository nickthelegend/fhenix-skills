---
name: fhenix-on-chain-errors
description: Decode and fix CoFHE Solidity reverts — use npx cofhe-errors to decode 0x... selectors against the 53-error database, and recognize the common ones (ACLNotAllowed, InvalidTypeOrSecurityZone, DirectAllowForbidden, SenderNotAllowed, signature/input-validation errors) with their fixes.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix On-Chain Errors

## Decode any selector instantly
FHE reverts surface as a 4-byte selector (e.g. `execution reverted: 0x118cdaa7`). Decode with the errors package — it covers all **53** CoFHE custom errors:
```bash
npx cofhe-errors 0x118cdaa7
```
Full table: `fhe-library/reference/cofhe-errors-reference.mdx`. Errors are grouped by contract (ACL: 8, TaskManager: 16, Ownable2Step: 4, …), each with selector + signature.

## Errors you'll actually hit (and the fix)
**Access control**
- `ACLNotAllowed(uint256,address)` — operating on a handle the caller lacks permission for. → Call `FHE.allowThis`/`FHE.allow`/`FHE.allowSender` on the handle before use (see `fhenix-access-control`). Most common cause: forgetting `allowThis` after a state update, so a *later* tx reverts.
- `SenderNotAllowed(address)` — sender not authorized for an allow operation.
- `DirectAllowForbidden(address)` — tried to allow a handle directly instead of via the TaskManager flow; use the `FHE.allow*` functions.

**Type / security zone** (convert types first; keep ciphertexts in one zone)
- `InvalidTypeOrSecurityZone(string)`, `InvalidSecurityZone(int32,int32,int32)`, `InvalidInputType(uint8,uint8)`, `UnsupportedType(uint256)` — mixing incompatible encrypted types (e.g. `euint8` with `euint32`) or zones.

**Input validation** (check argument count/shape/length)
- `InvalidInputsAmount`, `InvalidOperationInputs`, `TooManyInputs`, `InvalidBytesLength`, `InvalidInputForFunction`.

**Authentication / signature** (decrypt-result publishing)
- `InvalidSignature()`, `InvalidSigner(address,address)`, `InvalidAddress()` — bad/mismatched Threshold-Network signature or signer. Ensure you submit the exact `{ctHash, decryptedValue, signature}` from `decryptForTx`, and that `decryptResultSigner` is set.
- `DecryptionResultNotReady(uint256)` / `CofheIsUnavailable()` — result not yet computed / coprocessor unavailable; retry.

**Permits (ACL contract)**
- `PermissionInvalid_Expired`, `PermissionInvalid_IssuerSignature`, `PermissionInvalid_RecipientSignature`, `PermissionInvalid_Disabled` — re-create/re-sign the permit (see `fhenix-client-sdk-permits`).

## "Missing revert data"
Usually a **version mismatch**. Check `npm list @fhenixprotocol/cofhe-contracts`, compare against the Compatibility page, and update. Keep the cofhe packages aligned.

## Troubleshooting checklist
1. Read the decoded error name + signature. 2. Verify encrypted types match. 3. Verify `allow*` permissions were granted. 4. Confirm component versions are compatible. 5. Reproduce in the mock environment (plaintext visible, no network delay) with logs on.

## Source docs
- [`fhe-library/core-concepts/common-errors.mdx`](../fhenix-docs/fhe-library/core-concepts/common-errors.mdx)
- [`fhe-library/reference/cofhe-errors.mdx`](../fhenix-docs/fhe-library/reference/cofhe-errors.mdx) (package usage) · [`cofhe-errors-reference.mdx`](../fhenix-docs/fhe-library/reference/cofhe-errors-reference.mdx) (all 53)
- [`get-started/introduction/compatibility.mdx`](../fhenix-docs/get-started/introduction/compatibility.mdx)

## AI Agent Prompt
> "Given a reverting tx with selector `0x4d13139e`, decode it with `npx cofhe-errors`, explain that it's `ACLNotAllowed`, and patch the contract to call `FHE.allowThis` after the encrypted state update that caused it."
