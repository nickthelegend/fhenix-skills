---
name: fhenix-encrypted-conditionals
description: Production-grade v0.1.2 elite guide to Fhenix branchless selection using FHE.select.
category: Core FHE Ops
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Encrypted Conditionals

## Overview
This skill details why traditional conditional branching (`if...else`) cannot be used with encrypted values, and demonstrates how to write constant-time branchless logic using `FHE.select`.

## Branchless Select
Traditional `if...else` execution leaks private data through timing side-channels. Instead, use:
```solidity
// Signature: FHE.select(ebool condition, euintXX trueVal, euintXX falseVal) -> euintXX
euint32 max = FHE.select(a.gt(b), a, b);
```
Both paths are executed and the correct result is homomorphically selected, hiding which branch was taken.

## AI Agent Prompt
> "Act as a Fhenix Senior Architect. Refactor this Solidity function which uses a traditional if/else block on user balances into secure branchless code using FHE.select."
