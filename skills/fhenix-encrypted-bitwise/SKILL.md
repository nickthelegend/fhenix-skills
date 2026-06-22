---
name: fhenix-encrypted-bitwise
description: Encrypted bitwise logic (and/or/xor/not — also valid on ebool) and shifts/rotations (shl/shr/rol/ror on euint8..128). Covers operand-type rules, masking/field-extraction patterns, and the coin-flip AND-with-1 trick.
category: Core FHE Ops
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Encrypted Bitwise Operations

## Overview
- **Logic** (`and`, `or`, `xor`, `not`) works on `ebool | euint8 | euint16 | euint32 | euint64 | euint128`.
- **Shift / rotate** (`shl`, `shr`, `rol`, `ror`) works on `euint8…128` only.

| Function | Meaning |
| --- | --- |
| `and` / `or` / `xor` | bitwise AND / OR / XOR (also on `ebool`) |
| `not` | bitwise NOT (also on `ebool`) |
| `shl` / `shr` | shift left / right |
| `rol` / `ror` | rotate left / right |

```solidity
euint32 masked  = FHE.and(value, FHE.asEuint32(255)); // low byte
euint32 shifted = FHE.shl(masked, 4);                 // << 4
ebool   toggled = FHE.not(flag);                      // ebool also supported
```

## Field extraction (mask + shift)
```solidity
// Extract byte 2 (bits 16–23) of a packed euint32
euint32 byte2 = FHE.and(FHE.shr(packed, 16), FHE.asEuint32(0xFF));
```

## ebool logic
`and`/`or`/`xor`/`not` accept `ebool`, useful for combining comparison results:
```solidity
ebool eligible = FHE.and(ageOk, balanceOk);
```

## Uniform coin flip (random bit)
ANDing a random `euint8` with `1` forces it into {0,1} for a clean 50/50:
```solidity
euint8 r = FHE.randomEuint8();
ebool coin = FHE.asEbool(FHE.and(r, FHE.asEuint8(1)));
```

## Common pitfalls
- Using shift/rotate on `ebool` — unsupported; logic ops only.
- Mismatched operand widths — convert first with `FHE.asEuintXX`.
- Forgetting `FHE.allowThis(result)` before storing.

## Source docs
- [`fhe-library/core-concepts/encrypted-operations.mdx`](../fhenix-docs/fhe-library/core-concepts/encrypted-operations.mdx)
- [`fhe-library/reference/fhe-sol/bitwise.mdx`](../fhenix-docs/fhe-library/reference/fhe-sol/bitwise.mdx)

## AI Agent Prompt
> "Write a Solidity library that packs four `euint8` fields into a `euint32` (via `shl`+`or`) and extracts each back out (via `shr`+`and` mask), with ACL grants on the results."
