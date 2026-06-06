---
name: fhenix-encrypted-comparisons
description: Production-grade v0.1.2 elite guide to Fhenix encrypted comparison operations.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Encrypted Comparisons

## Overview
This skill covers using comparison operations (equal, not equal, greater than, less than, min, max) that evaluate in FHE and return encrypted booleans (`ebool`) or type-matched values.

## Functions
- `eq(lhs, rhs)`: Equal (`ebool`)
- `ne(lhs, rhs)`: Not equal (`ebool`)
- `gt(lhs, rhs)`: Greater than (`ebool`)
- `gte(lhs, rhs)`: Greater than or equal (`ebool`)
- `lt(lhs, rhs)`: Less than (`ebool`)
- `lte(lhs, rhs)`: Less than or equal (`ebool`)
- `min(lhs, rhs)`: Returns the smaller of two encrypted integers
- `max(lhs, rhs)`: Returns the larger of two encrypted integers

## Implementation
```solidity
ebool isGreater = FHE.gt(newBid, highestBid);
euint32 highest = FHE.max(newBid, highestBid);
```

## AI Agent Prompt
> "Act as a FHE Engineer. Write a Solidity function that compares a user's encrypted reputation balance (euint32) against a threshold level and returns an ebool indicating if they are eligible."
