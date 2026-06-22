---
name: fhenix-client-sdk-permits
description: Create and manage EIP-712 permits that authorize decryption. Covers self/sharing/recipient permit types, getOrCreateSelfPermit, the client.permits store vs low-level PermitUtils, sealing keypairs, validation (throwing vs non-throwing), and when decryptForView/decryptForTx need a permit.
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Client SDK — Permits

## Overview
A **permit** is an EIP-712 signature authorizing decryption of confidential data. The `issuer` must have been granted on-chain access via `FHE.allow(handle, issuer)`. When used, CoFHE validates the permit against the **ACL contract** to confirm the issuer can decrypt the requested handle. Each permit carries a **sealing keypair**: the public key goes to CoFHE so it can re-encrypt for the holder; the private key stays client-side to unseal the result. Permits are scoped to `chainId + account`.

## When is a permit required?
- **`decryptForView`** → **always** requires a permit (no `.withoutPermit()`).
- **`decryptForTx`** → depends on the contract's ACL policy for that `ctHash`: if anyone may decrypt, use `.withoutPermit()`; if restricted, use `.withPermit(...)`.

## Quick start (recommended: `client.permits`)
```typescript
await client.connect(publicClient, walletClient);
// Returns the active self permit if one exists, else creates + signs + stores + activates it.
const permit = await client.permits.getOrCreateSelfPermit();
```
After this, `decryptForView(...).execute()` and `decryptForTx(...).withPermit().execute()` pick up the active permit automatically.

Low-level alternative (`PermitUtils`) gives manual control over signing + storage:
```typescript
import { PermitUtils, setPermit, setActivePermitHash } from '@cofhe/sdk/permits';
const permit = await PermitUtils.createSelfAndSign({ issuer: account }, publicClient, walletClient);
setPermit(chainId, account, permit);
setActivePermitHash(chainId, account, permit.hash);
```

## Permit types
| Type | Who signs | Use case |
| --- | --- | --- |
| `self` | issuer | Decrypt your own data (most common) |
| `sharing` | issuer | A shareable "offer" created for a recipient |
| `recipient` | recipient (+issuer sig) | The imported permit after recipient signs |

- `expiration` is a **unix timestamp in seconds**; default is **7 days** from creation (configurable via `defaultPermitExpiration`).

## Sharing access (delegate ACL access to another address)
1. Issuer: `client.permits.createSharing({ issuer, recipient, name })`.
2. Issuer: `PermitUtils.export(sharingPermit)` → JSON blob (safe to share; strips sensitive fields).
3. Recipient: `client.permits.importShared(exported)` → signs with their wallet, generates a new sealing key; result type is `recipient`.

⚠️ **Never share `serialize(permit)`** — serialization is for local persistence and includes the sealing private key. Use `PermitUtils.export(...)` to share.

## Active permit management
```typescript
client.permits.getPermits();              // all stored permits (keyed by hash)
client.permits.getActivePermit();         // the active one
client.permits.selectActivePermit(hash);  // switch active
client.permits.removePermit(hash);        // delete one
client.permits.removeActivePermit();      // delete active
```

## Validating permits
The decrypt flows call `PermitUtils.validate` for you (schema + signed + not-expired). Validate manually only to inspect/filter first.
- **Throwing:** `PermitUtils.validate(permit)` (full) / `PermitUtils.validateSchema(permit)` (shape only). Failures are plain `Error`s: `"Permit is expired"` / `"Permit is not signed"` / Zod schema error — **not** `CofheError`.
- **Non-throwing:** `ValidationUtils.isValid(permit)` returns `{ valid, error }` where `error ∈ 'invalid-schema' | 'expired' | 'not-signed' | null`. Also `isSignedAndNotExpired`, `isSigned`, `isExpired`.

```typescript
import { ValidationUtils } from '@cofhe/sdk/permits';
switch (ValidationUtils.isValid(permit).error) {
  case 'expired':        return 'Permit expired — re-sign.';
  case 'not-signed':     return 'Awaiting signature.';
  case 'invalid-schema': return 'Imported permit is malformed.';
  case null:             return null;
}
```

## Persistence & security
- Stored per `chainId + account`; in web environments via `localStorage` key `cofhesdk-permits`.
- A stored permit contains the **sealing private key** — treat as a secret; never share serialized permits.

## Source docs
- [`client-sdk/guides/permits.mdx`](../fhenix-docs/client-sdk/guides/permits.mdx)
- Legacy SDK equivalent: [`cofhejs/guides/permits-management.mdx`](../fhenix-docs/cofhejs/guides/permits-management.mdx)

## AI Agent Prompt
> "Implement a permit helper: `getOrCreateSelfPermit` after connect, pre-flight the active permit with `ValidationUtils.isValid`, and route on `expired`/`not-signed`/`invalid-schema`. Then show the issuer→recipient sharing-permit export/import flow."
