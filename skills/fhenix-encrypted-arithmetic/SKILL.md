---
name: fhenix-encrypted-arithmetic
description: Production-grade v0.1.2 elite guide to Fhenix encrypted arithmetic operations.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Encrypted Arithmetic

## Overview
This skill covers performing basic arithmetic (addition, subtraction, multiplication, division, remainder, square) directly on encrypted integer types.

## Arithmetic Functions
All functions accept direct library bindings (`a.add(b)`) or direct calls (`FHE.add(a, b)`):
- `add(lhs, rhs)`: Addition (wrap-around on overflow)
- `sub(lhs, rhs)`: Subtraction (wrap-around on underflow)
- `mul(lhs, rhs)`: Multiplication
- `div(lhs, rhs)`: Division (returns type max if divisor is 0)
- `rem(lhs, rhs)`: Remainder (returns type max if divisor is 0)
- `square(val)`: Squares the encrypted value

## Implementation
```solidity
euint32 product = FHE.mul(a, b);
euint32 sum = a.add(b); // using bindings
```

## AI Agent Prompt
> "Act as a Senior Solidity Developer. Write a helper library implementing safe division and safe remainder operations on euint32, avoiding information leaks if division-by-zero occurs."
