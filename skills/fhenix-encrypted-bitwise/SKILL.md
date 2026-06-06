---
name: fhenix-encrypted-bitwise
description: Production-grade v0.1.2 elite guide to Fhenix encrypted bitwise operations and shifts.
category: Core FHE Ops
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Encrypted Bitwise Operations

## Overview
This skill covers using logical bitwise operations (AND, OR, XOR, NOT) and shift/rotation operations (SHL, SHR, ROL, ROR) on encrypted integers.

## Functions
- `and(lhs, rhs)`: Bitwise AND
- `or(lhs, rhs)`: Bitwise OR
- `xor(lhs, rhs)`: Bitwise XOR
- `not(val)`: Bitwise NOT
- `shl(val, bits)`: Left shift
- `shr(val, bits)`: Right shift
- `rol(val, bits)`: Rotate left
- `ror(val, bits)`: Rotate right

## Implementation
```solidity
euint32 mask = FHE.asEuint32(255);
euint32 masked = FHE.and(value, mask);
euint32 shifted = FHE.shl(masked, 4);
```

## AI Agent Prompt
> "Act as a Cryptographic Engineer. Write a Solidity library to parse individual byte fields out of a packed euint32 using bitwise shifts and masks."
