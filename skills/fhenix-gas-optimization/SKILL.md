---
name: fhenix-gas-optimization
description: Gas/efficiency strategies for FHE contracts — minimize FHE ops, use the smallest safe bit-width, cache encrypted constants, batch decrypt publish/verify, and benchmark on testnet (mock gas runs higher). Notes the official gas-and-benchmarks page is still forthcoming.
category: Migration & Gas
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Gas Optimization

## Overview
FHE operations are computationally expensive and each one emits an event for off-chain compute, so optimization is mostly about **doing fewer, smaller FHE ops** and **batching** on-chain settlement. (The official `gas-and-benchmarks` page is marked "Coming Soon" — these strategies come from the FHE best-practices guidance; benchmark on testnet for real numbers.)

## Strategies
1. **Minimize FHE operations.** Each `FHE.*` call adds overhead — combine/eliminate redundant ops. Reuse intermediate handles instead of recomputing.
2. **Use the smallest safe bit-width.** `euint8`/`euint16`/`euint32` over `euint64`/`euint128` when the value range allows — narrower types are cheaper to compute on.
3. **Cache encrypted constants.** Trivially-encrypt frequently used values (`0`, `1`, thresholds) **once** (e.g. in the constructor), `FHE.allowThis(...)`, and reuse — don't re-encrypt per call.
   ```solidity
   euint32 ONE; 
   constructor() { ONE = FHE.asEuint32(1); FHE.allowThis(ONE); }
   function inc() external { counter = FHE.add(counter, ONE); FHE.allowThis(counter); }
   ```
4. **Batch decrypt settlement.** Use `FHE.publishDecryptResultBatch` / `FHE.verifyDecryptResultBatch` to handle multiple results/signatures in one tx instead of N transactions.
5. **Avoid unnecessary `select` branches.** Both branches of `FHE.select` always execute — precompute shared sub-expressions and don't put expensive ops in both paths.
6. **Don't store `InE*` inputs** — convert to `euintXX` with `FHE.asE…` first (input structs carry extra metadata that costs gas).

## Benchmark correctly
- **Mock environments report higher gas** than production — never size budgets from mocks.
- **Measure on testnet** before deploying; optimize the hot paths you actually observe.

## Source docs
- [`fhe-library/core-concepts/gas-and-benchmarks.mdx`](../fhenix-docs/fhe-library/core-concepts/gas-and-benchmarks.mdx) (placeholder — forthcoming)
- [`fhe-library/introduction/best-practices.mdx`](../fhenix-docs/fhe-library/introduction/best-practices.mdx) (performance section)
- Decryption batching: [`fhe-library/reference/fhe-sol/decryption.mdx`](../fhenix-docs/fhe-library/reference/fhe-sol/decryption.mdx); see also `fhenix-best-practices`.

## AI Agent Prompt
> "Review this FHE contract for gas: cache `0`/`1` constants in the constructor with `allowThis`, downsize integer types where ranges allow, collapse redundant `FHE.*` calls, and convert per-tx decrypt publishing to `publishDecryptResultBatch`."
