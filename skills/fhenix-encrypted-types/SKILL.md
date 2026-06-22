---
name: fhenix-encrypted-types
description: The FHE.sol encrypted type system — ebool/euint8..128/eaddress, their InE* input counterparts, the ciphertext-handle model (euint32 is uint128), symbolic/event-driven async execution, and direct-call vs library-binding syntax.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Encrypted Types

## Overview
`FHE.sol` provides a compile-time + run-time checked type system for encrypted data. Each encrypted variable is a **wrapper over a 128-bit ciphertext handle** — a pointer/ID to the real ciphertext stored off-chain in the DA layer, not the data itself. Import: `import '@fhenixprotocol/cofhe-contracts/FHE.sol';`

## Compute types
| Type | Bits | Notes |
| --- | --- | --- |
| `ebool` | 8 | Not a real bool — implemented as `euint8` for FHE compatibility |
| `euint8` / `euint16` / `euint32` / `euint64` / `euint128` | 8–128 | Encrypted unsigned ints |
| `eaddress` | 160 | Encrypted Ethereum address |

Each has an **input** counterpart used to receive client-encrypted data: `InEbool`, `InEuint8…128`, `InEaddress`. Input structs carry extra auth metadata — convert them to a compute type with `FHE.asE…()` and **don't store `InE*` in state** (higher gas / unexpected behavior).

## The handle model
```solidity
type euint32 is uint128;   // the variable is a 128-bit handle, NOT the ciphertext
```
- **Event-driven / symbolic execution:** every FHE op emits an event ("compute `a + b`") that CoFHE's off-chain FheOS engine picks up and executes asynchronously. The chain only stores/derives handles.
- **Deterministic handles:** a handle represents the *operation* that produces the value, so it's known immediately — the contract never blocks on the off-chain computation.
- **Arithmetic is unchecked:** `euint` math wraps around on overflow (reverting would leak information).

## Two call styles (identical semantics)
```solidity
euint32 sum = FHE.add(a, b);   // direct function call
euint32 sum = a.add(b);        // library binding (using FHE for euint32)
```

## Security notes (from FHE.sol overview)
- Uninitialized inputs are treated as `0` by all FHE functions (`FHE.isInitialized(x)` to check).
- **Security zones:** some functions accept a `securityZone` param; FHE ops only work between ciphertexts in the **same** zone.
- Always set ACL permissions (`allowThis`/`allow`/…) before accessing encrypted values — see `fhenix-access-control`.
- Type mismatches error; both operands of binary ops must be the same type.

## Source docs
- [`fhe-library/core-concepts/data-evaluation.mdx`](../fhenix-docs/fhe-library/core-concepts/data-evaluation.mdx) (handles, symbolic execution)
- [`fhe-library/core-concepts/encrypted-operations.mdx`](../fhenix-docs/fhe-library/core-concepts/encrypted-operations.mdx)
- [`fhe-library/reference/fhe-sol/overview.mdx`](../fhenix-docs/fhe-library/reference/fhe-sol/overview.mdx) · [`utility.mdx`](../fhenix-docs/fhe-library/reference/fhe-sol/utility.mdx) (`isInitialized`, `wrap*`/`unwrap`)

## AI Agent Prompt
> "Explain why `euint32 is uint128`, how a handle differs from the ciphertext, and why FHE ops are emitted as events for async off-chain execution. Then pick correct encrypted types for a confidential balance, a flag, and an owner address."
