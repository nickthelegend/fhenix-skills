---
name: fhenix-encrypted-randomness
description: Generate cryptographically secure encrypted randomness on-chain with FHE.randomEuint8..128 (+ optional securityZone). Covers range reduction via rem, the AND-with-1 coin flip, and the requirement to allowThis before storing/reusing.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Encrypted Randomness

## Overview
`FHE.randomEuintXX()` produces a **cryptographically secure random value in encrypted form** — no one sees the plaintext until it's explicitly decrypted. Available widths:

| Function | Returns |
| --- | --- |
| `FHE.randomEuint8()` | `euint8` |
| `FHE.randomEuint16()` | `euint16` |
| `FHE.randomEuint32()` | `euint32` |
| `FHE.randomEuint64()` | `euint64` |
| `FHE.randomEuint128()` | `euint128` |

An optional `securityZone` argument is supported: `FHE.randomEuint32(1)`.

## Patterns
```solidity
import { FHE, euint8, euint32, ebool } from "@fhenixprotocol/cofhe-contracts/FHE.sol";

// Store a random value (must allowThis to reuse later)
euint32 r = FHE.randomEuint32();
FHE.allowThis(r);
storedRandom = r;

// Random in range [0, 99]
euint32 inRange = FHE.rem(FHE.randomEuint32(), FHE.asEuint32(100));
FHE.allowThis(inRange);

// Uniform coin flip: AND with 1 forces {0,1} → clean 50/50
ebool coin = FHE.asEbool(FHE.and(FHE.randomEuint8(), FHE.asEuint8(1)));
FHE.allowThis(coin);
```

## Notes & pitfalls
- **Always `FHE.allowThis(value)`** on a random result you intend to store or use in a later transaction, or the contract loses access.
- `rem` range reduction (`rem(rand, N)`) is slightly biased when `N` isn't a power of two — acceptable for most games; for strict uniformity prefer power-of-two masks (`and`).
- The value is hidden until decrypted via the off-chain flow — don't expect to branch on it on-chain (use `FHE.select`).

## Source docs
- [`fhe-library/core-concepts/randomness.mdx`](../fhenix-docs/fhe-library/core-concepts/randomness.mdx)
- [`fhe-library/reference/fhe-sol/utility.mdx`](../fhenix-docs/fhe-library/reference/fhe-sol/utility.mdx) (random + securityZone)

## AI Agent Prompt
> "Implement a fair lottery: draw `FHE.randomEuint32()`, reduce to `[0,99]` with `rem`, `allowThis`, and a separate `decryptForTx`-based reveal. Add a power-of-two `coinFlip()` using `and` with 1 for unbiased 50/50."
