---
name: fhenix-client-sdk-error-handling
description: Handle @cofhe/sdk failures via typed CofheError (isCofheError + CofheErrorCode) and pre-flight permits with ValidationUtils. Covers common error codes, retry patterns for encryption/decryption, and the throwing vs non-throwing permit-validation paths.
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Client SDK — Error Handling

## Overview
All SDK operations return values directly and **throw typed `CofheError` objects** on failure (replacing the `Result` wrapper used by legacy `cofhejs`). Each `CofheError` has a `code` (`CofheErrorCode` enum) and a human-readable `message`. Use `isCofheError(err)` to narrow.

```typescript
import { isCofheError, CofheErrorCode, Encryptable } from '@cofhe/sdk';

try {
  const [encrypted] = await client.encryptInputs([Encryptable.uint32(42n)]).execute();
} catch (err) {
  if (isCofheError(err)) {
    console.error(err.code);    // CofheErrorCode enum value
    console.error(err.message); // human-readable description
  }
}
```

## Common error codes
| Code | When it occurs |
| --- | --- |
| `ZkPackFailed` | `encryptInputs` exceeded the 2048-bit plaintext limit |
| `PermitNotFound` | No permit for the given `chainId + account` |
| `PermitInvalid` | Permit signature invalid or expired |
| `DecryptFailed` | Decryption rejected by the Threshold Network |
| `NotConnected` | Operation attempted before `client.connect(...)` |

## Retry patterns
**Encryption (input too large):**
```typescript
if (isCofheError(err) && err.code === CofheErrorCode.ZkPackFailed) {
  // Split into multiple encryptInputs calls (<= 2048 bits each)
}
```
**Decryption (missing permit → create + retry):**
```typescript
try {
  return await client.decryptForView(ctHash, FheTypes.Uint32).execute();
} catch (err) {
  if (isCofheError(err) && err.code === CofheErrorCode.PermitNotFound) {
    await client.permits.getOrCreateSelfPermit();
    return await client.decryptForView(ctHash, FheTypes.Uint32).execute();
  }
  throw err;
}
```

## Distinguishing *why* a permit is invalid
Decrypt flows call `PermitUtils.validate(permit)` internally (schema + signed + not-expired). Pre-flight with the **non-throwing** `ValidationUtils.isValid` to route on the typed reason and avoid the thrown path:
```typescript
import { ValidationUtils } from '@cofhe/sdk/permits';

const active = client.permits.getActivePermit();
const result = active ? ValidationUtils.isValid(active) : { valid: false, error: 'not-signed' as const };

if (!result.valid) {
  switch (result.error) {           // 'invalid-schema' | 'expired' | 'not-signed' | null
    case 'expired':
    case 'not-signed':
      await client.permits.getOrCreateSelfPermit(); break;
    case 'invalid-schema':
      client.permits.removeActivePermit(); break;   // stored payload malformed
  }
}
```

<Note>
The **throwing** path (`PermitUtils.validate`) raises plain `Error`s (`"Permit is expired"` / `"Permit is not signed"` / Zod schema error) — **not** `CofheError`. Branch on `err.message`, not a code.
</Note>

## Source docs
- [`client-sdk/guides/error-handling.mdx`](../fhenix-docs/client-sdk/guides/error-handling.mdx)
- [`client-sdk/guides/permits.mdx#validating-permits`](../fhenix-docs/client-sdk/guides/permits.mdx)
- Legacy SDK: [`cofhejs/guides/error-handling.mdx`](../fhenix-docs/cofhejs/guides/error-handling.mdx)

## AI Agent Prompt
> "Wrap `decryptForView` so it intercepts `PermitNotFound`/`PermitInvalid`, pre-flights the active permit with `ValidationUtils.isValid`, recreates or removes it based on the typed reason, then retries once."
