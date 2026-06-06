---
name: fhenix-encrypted-types
description: Production-grade v0.1.2 elite guide to Fhenix FHE types and ciphertext handles.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Encrypted Types

## Overview
This skill describes the Fhenix type system. Fhenix supports encrypted unsigned integers, booleans, and addresses, represented as 128-bit handles on-chain.

## Supported Types
- `ebool`: Encrypted boolean (implemented as `euint8` under the hood)
- `euint8`: Encrypted 8-bit unsigned integer
- `euint16`: Encrypted 16-bit unsigned integer
- `euint32`: Encrypted 32-bit unsigned integer
- `euint64`: Encrypted 64-bit unsigned integer
- `euint128`: Encrypted 128-bit unsigned integer
- `eaddress`: Encrypted Ethereum address

## The Handle Concept
In Fhenix, FHE types are wrappers over 128-bit handles:
```solidity
type euint32 is uint128;
```
The handle acts as a pointer or identifier to the actual ciphertext data stored off-chain. Symbolic events are emitted to execute operations on these handles asynchronously.

## AI Agent Prompt
> "Act as a Solidity Developer. Explain why storing handles on-chain is more efficient than storing raw ciphertexts, and list all the FHE compute types available in the Fhenix Solidity library."
