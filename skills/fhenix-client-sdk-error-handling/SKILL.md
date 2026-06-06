---
name: fhenix-client-sdk-error-handling
description: Production-grade v0.1.2 elite guide to Fhenix Client SDK error handling and validation.
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Client SDK Error Handling

## Overview
This skill details how to handle errors thrown by `@cofhe/sdk` operations using typed `CofheError` objects and validating permits using validation utilities before execution.

## Catching SDK Errors
All SDK operations throw typed `CofheError` objects:
```typescript
import { isCofheError, CofheErrorCode, Encryptable } from '@cofhe/sdk';

try {
  const [encrypted] = await client
    .encryptInputs([Encryptable.uint32(42n)])
    .execute();
} catch (err) {
  if (isCofheError(err)) {
    console.error(`Error Code: ${err.code}`);      // CofheErrorCode enum value
    console.error(`Error Message: ${err.message}`); // human-readable description
  }
}
```

## Common Error Codes
- `ZkPackFailed`: Encryption payload exceeded the 2048-bit limit.
- `PermitNotFound`: No permit found for the given `chainId + account`.
- `PermitInvalid`: The permit signature is invalid or expired.
- `DecryptFailed`: Decryption request rejected by the Threshold Network.

## Validating Permits Before Execution
Use `ValidationUtils.isValid` to check permit expiration and schema without throwing errors:
```typescript
import { ValidationUtils } from '@cofhe/sdk/permits';

const activePermit = client.permits.getActivePermit();
const validation = activePermit 
  ? ValidationUtils.isValid(activePermit) 
  : { valid: false, error: 'not-signed' as const };

if (!validation.valid) {
  if (validation.error === 'expired' || validation.error === 'not-signed') {
    await client.permits.getOrCreateSelfPermit(); // recreate permit
  }
}
```

## AI Agent Prompt
> "Act as a frontend DApp engineer. Write a wrapper function to execute client.decryptForView that gracefully intercepts PermitNotFound errors, requests a new permit, and retries the decryption."
