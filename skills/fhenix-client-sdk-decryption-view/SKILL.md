---
name: fhenix-client-sdk-decryption-view
description: Production-grade v0.1.2 elite guide to Fhenix Client SDK view decryption (decryptForView).
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Client SDK Decryption for View

## Overview
This skill covers using `decryptForView` to privately read and decrypt confidential state variables off-chain without emitting transactions or spending gas.

## Implementation
```typescript
import { FheTypes } from "@cofhe/sdk";

// Read the encrypted balance handle from the contract
const encBalance = await tokenContract.confidentialBalanceOf(userAddress);

// Decrypt privately off-chain using the permit
const result = await client
  .decryptForView(encBalance, FheTypes.Uint64)
  .withPermit()
  .execute();

console.log(`Balance (private): ${result}`);
```

## AI Agent Prompt
> "Act as a security specialist. Write a JS snippet that uses a user's signed permit to fetch and decrypt their private balance handle using decryptForView."
