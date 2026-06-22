---
name: fhenix-encrypted-arithmetic
description: Encrypted math on euint8..128 — add, sub, mul, div, rem, square. Covers unchecked wrap-around (no overflow revert, by design), the div/rem-by-zero behavior, same-type operand rule, and direct-call vs library-binding syntax.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Encrypted Arithmetic

## Overview
Arithmetic works on `euint8 | euint16 | euint32 | euint64 | euint128` (not `ebool`/`eaddress`). **Both operands must be the same type.** Available via direct calls (`FHE.add(a,b)`) or bindings (`a.add(b)`).

| Op | Function | Operator | Notes |
| --- | --- | --- | --- |
| Addition | `add` | `+` | wraps on overflow |
| Subtraction | `sub` | `-` | wraps on underflow |
| Multiplication | `mul` | `*` | wraps on overflow |
| Division | `div` | `/` | divisor 0 → encrypted max value |
| Remainder | `rem` | `%` | divisor 0 → encrypted max value |
| Square | `square` | — | `a²` |

```solidity
euint32 sum     = FHE.add(a, b);
euint32 product = a.mul(b);        // library binding
euint32 sq      = FHE.square(a);
```

## Unchecked by design (no overflow revert)
Solidity's "revert on overflow" is **not** supported for `euint` — reverting would leak information about the encrypted operands. So encrypted arithmetic is always **unchecked**: it wraps around modulo `2^bits`. Size your types so wrap-around can't corrupt logic (e.g. use `euint64`/`euint128` for token balances).

## Division / remainder by zero
Per the core-concepts guide, `div`/`rem` by an encrypted `0` return an **encrypted representation of the type's maximum value** (e.g. encrypted `255` for `euint8`) — this prevents leaking whether the divisor was zero. (The fhe-sol reference page phrases this as a revert; either way, **guard the divisor** when correctness matters, e.g. via `FHE.select` to substitute a safe denominator.)

```solidity
// Safe division: avoid a 0 divisor producing the max-value sentinel
ebool   isZero  = FHE.eq(divisor, FHE.asEuint32(0));
euint32 safeDiv = FHE.select(isZero, FHE.asEuint32(1), divisor);
euint32 result  = FHE.div(numerator, safeDiv);
```

## Common pitfalls
- Mixing widths (`euint32` with `euint64`) — convert first with `FHE.asEuintXX`.
- Assuming overflow protection — there is none; it wraps.
- Forgetting `FHE.allowThis(result)` before storing the result in state.

## Source docs
- [`fhe-library/core-concepts/encrypted-operations.mdx`](../fhenix-docs/fhe-library/core-concepts/encrypted-operations.mdx)
- [`fhe-library/reference/fhe-sol/arithmetic.mdx`](../fhenix-docs/fhe-library/reference/fhe-sol/arithmetic.mdx)
- Division/leakage guidance: `fhenix-best-practices`; branchless guards: `fhenix-encrypted-conditionals`.

## AI Agent Prompt
> "Write a `euint64` library with `safeDiv`/`safeRem` that uses `FHE.select` to replace a zero divisor, plus a note on why encrypted arithmetic wraps instead of reverting on overflow."
