---
name: fhenix-gas-optimization
description: Production-grade v0.1.2 elite guide to gas optimization and benchmarks in Fhenix.
category: Migration & Gas
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Gas Optimization

## Overview
This skill covers gas benchmarking and optimization strategies for FHE operations in Fhenix smart contracts.

## Benchmarks & Optimization Tips
1. **Reduce FHE Operations**: Minimizing the amount of FHE calls is the most direct way to save gas.
2. **Precompute Trivially Encrypted Constants**: Trivial encryption is done on-chain and is relatively cheap, but constant values like `1` or `0` should be encrypted once in the constructor and stored, rather than call-by-call.
3. **Use Smaller Types**: Use `euint8` or `euint16` where appropriate instead of `euint64`/`euint128`.
4. **Batch Decryptions**: Use `publishDecryptResultBatch` or `verifyDecryptResultBatch` to verify multiple signatures in a single transaction.

## AI Agent Prompt
> "Act as a Fhenix Gas Optimizer. Review this FHE contract implementation and identify optimizations to reduce transaction gas consumption, specifically focusing on constant caching and batch operations."
