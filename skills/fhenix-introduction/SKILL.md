---
name: fhenix-introduction
description: What Fhenix and CoFHE are, why a coprocessor model, and the encrypt → compute → decrypt lifecycle. Start here to understand confidential smart contracts before writing any FHE code.
category: Foundation
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Introduction

## Overview
**Fhenix brings confidentiality to smart contracts using Fully Homomorphic Encryption (FHE).** Public blockchains expose everything — every transaction, balance, and contract interaction is visible to anyone. FHE lets computation run **directly on encrypted data**: the chain never sees raw inputs or outputs, only encrypted values, yet results are still valid when an authorized party decrypts them.

**CoFHE** (Coprocessor for FHE) is *how* Fhenix makes this practical. It is an FHE coprocessor that attaches to existing blockchains, so confidentiality becomes "just another Solidity feature":
- **No migration** — deploy to the chains you already use, not a dedicated FHE L1.
- **Familiar code** — contracts pass around lightweight **handles** (references to ciphertexts), not the ciphertexts themselves, so Solidity reads normally.
- **No cryptography to implement** — heavy FHE math runs offchain on the CoFHE server. Your contract calls `FHE.add`; CoFHE does the rest.
- **Trust-minimized decryption** — no single party holds the key; a **Threshold Network** decrypts via multi-party computation (MPC), gated by signed permits.

## The core lifecycle: encrypt → compute → decrypt
Every CoFHE app follows the same three phases:

1. **Encrypt (client-side)** — Plaintext is encrypted in the client with [`@cofhe/sdk`](../fhenix-docs/client-sdk/introduction/overview.mdx), bundled with a **zero-knowledge proof (zkPoK)** that the input is well-formed, and submitted. The chain only ever receives an encrypted **handle**.
2. **Compute (onchain handle, offchain math)** — The contract uses [`FHE.sol`](../fhenix-docs/fhe-library/introduction/overview.mdx) on handles (`add`, `lt`, `select`…) as if they were ordinary numbers. Each op **deterministically derives a new result handle** and is recorded onchain; the CoFHE server independently computes the matching ciphertext offchain. Nothing returns to the contract, and plaintext is never exposed.
3. **Decrypt (optional, gated by permits)** — An authorized user presents a signed [permit](../fhenix-docs/client-sdk/guides/permits.mdx). The Threshold Network decrypts via MPC — either **re-encrypting** the value so only that user can read it (for display, `decryptForView`), or returning a **verifiable plaintext + signature** for onchain use (`decryptForTx`).

## What you build with it
- **Confidential balances & transfers** — amounts stay hidden while transfers settle correctly (see FHERC20 skills).
- **Private contract state** — per-user counters, scores, bids, positions no one can read in the clear.
- **Sealed inputs** — encrypted votes/bids/orders computed on without being revealed.
- **Selective disclosure** — results decrypted only for authorized parties.

## The pieces
You touch only **two** parts directly:

| Component | Where | Role |
| --- | --- | --- |
| `@cofhe/sdk` | Client | Encrypt inputs, manage permits, decrypt outputs |
| `FHE.sol` | Onchain | Solidity API to operate on encrypted handles |

Behind the scenes: **Task Manager** (onchain gateway + ACL), **Slim Listener** (forwards ops offchain), **FHEOS Server** (runs FHE math, holds encrypted state), **Result Processor** (publishes verified results), **Threshold Network** (MPC decryption), and **Registries** (track ciphertexts + result commitments for integrity). See `fhenix-cofhe-architecture` for the full breakdown.

## How data stays safe
- **Encrypted end-to-end** — encrypted client-side, stays encrypted through computation; only handles touch the chain.
- **Verified inputs** — zkPoKs ensure every encrypted input is well-formed before entry.
- **Verified results** — the coprocessor commits to each result onchain; the Threshold Network checks integrity before it will decrypt.
- **No single point of trust** — decryption requires Threshold Network MPC, gated by signed permits.

## Common Pitfalls
- **Confusing handles with data** — an `euint32` variable is a reference (handle) to a ciphertext, not the value itself. You cannot `if`/`require` on it directly.
- **Expecting synchronous decryption** — plaintext is never returned to the contract during compute; decryption is a separate, gated, asynchronous step.

## Source docs
- [`get-started/introduction/fhenix.mdx`](../fhenix-docs/get-started/introduction/fhenix.mdx) — why confidentiality matters (transparency problem, MEV, what FHE is)
- [`get-started/introduction/what-is-cofhe.mdx`](../fhenix-docs/get-started/introduction/what-is-cofhe.mdx) — the coprocessor model and lifecycle
- [`client-sdk/introduction/mental-model.mdx`](../fhenix-docs/client-sdk/introduction/mental-model.mdx) — encrypt→compute→decrypt with a Counter example

## AI Agent Prompt
> "Act as a Fhenix CoFHE architect. Explain how a contract computes on encrypted handles while real FHE math runs offchain, and why decryption is asynchronous and permit-gated. Then identify which values in a given contract should become `euint` types."
