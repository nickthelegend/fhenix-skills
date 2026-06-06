---
name: fhenix-client-sdk-decryption-tx
description: Production-grade v0.1.2 elite guide to Fhenix Client SDK transaction decryption (decryptForTx).
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Client SDK Decryption for Transaction

## Overview
This skill covers using `decryptForTx` off-chain to request a decryption signature from the Threshold Network, enabling on-chain settlement and verification of private variables.

## Implementation
```typescript
// 1. Fetch the encrypted handle from the contract
const ctHash = await auctionContract.highestBid();

// 2. Request decryption off-chain (without permit since it is allowPublic)
const decryptResult = await client
  .decryptForTx(ctHash)
  .withoutPermit()
  .execute();

// 3. Submit results on-chain to verify/publish
const tx = await auctionContract.revealWinner(
  decryptResult.ctHash,
  decryptResult.decryptedValue,
  decryptResult.signature
);
await tx.wait();
```

## AI Agent Prompt
> "Act as a Fhenix Core Developer. Write the typescript code for an off-chain script that queries a contract for a ciphertext handle, requests a signed decryption proof via decryptForTx, and publishes it on-chain."
