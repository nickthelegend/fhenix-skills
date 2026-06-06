---
name: fhenix-access-control
description: Production-grade v0.1.2 elite guide to Fhenix FHE Access Control Lists (ACL).
category: Core FHE Ops
difficulty: Advanced
version: "0.1.2"
---

# Fhenix FHE Access Control

## Overview
This skill covers how to manage access permissions on ciphertext handles using Fhenix's built-in access control list (ACL) methods.

## Granting Access
By default, newly created handles are only accessible to the contract that created them during the current transaction. Access must be explicitly granted for persistent storage or user retrieval:
1. **`FHE.allowThis(handle)`**: Persistent access for the calling contract (necessary for updated state variables).
2. **`FHE.allowSender(handle)`**: Persistent access for `msg.sender`.
3. **`FHE.allow(handle, userAddress)`**: Persistent access for a specific address.
4. **`FHE.allowTransient(handle, targetAddress)`**: Temporary access for another contract during the current transaction only.
5. **`FHE.allowPublic(handle)`**: Enables anyone to request off-chain decryption.

## Implementation Example
```solidity
euint32 newBalance = FHE.add(_balances[msg.sender], amount);
FHE.allowThis(newBalance); // Contract can access in future transactions
FHE.allow(newBalance, msg.sender); // User can read their balance off-chain
```

## AI Agent Prompt
> "Act as a Fhenix Smart Contract Architect. Implement a secure access control scheme on a state-modifying function, ensuring the contract retains access and the caller can query the resulting handle."
