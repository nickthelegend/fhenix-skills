---
name: fhenix-cofhe-architecture
description: Component-by-component breakdown of the CoFHE coprocessor — TaskManager, Slim Listener, FHEOS Server, Result Processor, Threshold Network, registries — and the four core data flows (encrypt, FHE op, decrypt, off-chain decrypt). Use to reason about how an encrypted tx moves through the system.
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix CoFHE Architecture

## Overview
CoFHE is a modular, layered architecture that combines **onchain smart contracts** with **offchain FHE processing**. Contracts only ever touch lightweight **handles**; the heavy FHE math and ciphertext storage live offchain. Developers interact with just two pieces (`@cofhe/sdk` and `FHE.sol`); everything below runs behind the scenes.

## Components

### What you touch
- **Client SDK (`@cofhe/sdk`)** — TypeScript: encrypt inputs (+ zkPoK), manage permits, decrypt/seal outputs.
- **FHE.sol** — Solidity library exposing arithmetic, comparison, bitwise, conditional, and access-control ops on encrypted handles.

### Internal components
- **TaskManager** — onchain entry point, deployed **per destination chain**. The dApp contract calls `FHE.sol`, which triggers the TaskManager to submit a new encrypted computation task. It **generates the unique result handle**, emits structured events (handle, operation type, metadata), and **verifies ECDSA signatures** on published decrypt results before storing them. Enforces the Access Control Layer (ACL).
- **Slim Listener** — watches onchain events and forwards FHE operation requests to the offchain layer.
- **FHEOS Server** — the offchain execution engine; performs the actual FHE computations and maintains encrypted state.
- **Result Processor** — handles results from the compute layer and publishes verified results back onchain.
- **Threshold Network** — distributed offchain MPC network that decrypts ciphertexts; no single party holds the key (see below).
- **Ciphertext Registry (CT Registry)** — per-host-chain registry tracking references to encrypted values during the chain's lifecycle.
- **Commitment Registry** — single-chain (Arbitrum One) registry recording `(version, handle) → commitHash` for every FHE result. The Threshold Network reads it to **verify ciphertext integrity before decrypting** (distinct from the host-chain CT Registry).
- **ZK Verifier** — validates the zero-knowledge proofs (zkPoK) attached to encrypted inputs.
- **Plaintext Storage / Data Availability (DA) Layer** — stores full ciphertexts, referenced onchain via handles.

## Handles
A handle is a deterministic reference to a ciphertext. Each FHE op **deterministically derives a new result handle** onchain; the FHEOS server independently computes the matching ciphertext offchain for the same handle. The contract never receives plaintext during computation.

## Core data flows
1. **Encryption request** — client encrypts locally (TFHE) + builds a **zkPoK**; the proof is verified; ciphertext is stored in the DA layer; a **value handle + signature** is returned and submitted to the contract as an encrypted input. → [`deep-dive/data-flows/encryption-request-flow.mdx`](../fhenix-docs/deep-dive/data-flows/encryption-request-flow.mdx)
2. **FHE operation request** — contract calls `FHE.*`; TaskManager emits the op; Slim Listener forwards it; FHEOS computes the ciphertext for the derived handle. → [`deep-dive/data-flows/fhe-operation-request-flow.mdx`](../fhenix-docs/deep-dive/data-flows/fhe-operation-request-flow.mdx)
3. **Decryption request** — Threshold Network authenticates the request, checks integrity via the Commitment Registry, and runs MPC to decrypt. → [`deep-dive/data-flows/decryption-request-flow.mdx`](../fhenix-docs/deep-dive/data-flows/decryption-request-flow.mdx)
4. **Off-chain decryption / seal output** — re-encrypts a result for a specific user (display), gated by permits. → [`deep-dive/data-flows/off-chain-decryption-flow.mdx`](../fhenix-docs/deep-dive/data-flows/off-chain-decryption-flow.mdx)

```mermaid
sequenceDiagram
    participant User as Client SDK
    participant Chain as TaskManager / EVM
    participant Listener as Slim Listener
    participant FheOS as FHEOS Server
    participant MPC as Threshold Network
    User->>Chain: Submit tx with InEuint (+ zkPoK)
    Chain->>Listener: Emit op event (handle, op, metadata)
    Listener->>FheOS: Forward FHE operation
    FheOS->>FheOS: Compute ciphertext for derived handle, update DA
    User->>MPC: Request decryption of output handle (+ permit)
    MPC->>MPC: Verify integrity (Commitment Registry), run MPC
    MPC->>User: Return signature + plaintext
    User->>Chain: publishDecryptResult(ctHash, result, signature)
```

## Threshold Network (decryption)
Decryption control is **distributed** — secret shares of the decryption key are split among party members; decrypting requires an MPC protocol so no single entity can decrypt alone. Three roles: **Coordinator** (orchestrates MPC), **Party Members** (hold one secret share each, run the protocol), **Trusted Dealer** (initializes the protocol, provides randomness — planned to be removed). The Coordinator splits ciphertext into LWE blocks, broadcasts to party members, and reassembles the plaintext.

### Dispatcher signing (for onchain results)
The Threshold Network's **Dispatcher** signs every decrypt/sealoutput result with an ECDSA key, enabling **permissionless onchain publishing** via `FHE.publishDecryptResult()`. The TaskManager verifies the signature against the registered `decryptResultSigner` before storing.

**Signed message = fixed 76-byte buffer**, keccak256-hashed:

| Field | Size | Encoding |
|-------|------|----------|
| `result` | 32 bytes | uint256, big-endian, left-padded |
| `enc_type` | 4 bytes | i32, big-endian |
| `chain_id` | 8 bytes | u64, big-endian |
| `ct_hash` | 32 bytes | uint256, big-endian |

`enc_type` and `chain_id` are derived onchain, binding each signature to a specific ciphertext type and chain. Request the **`evm`** `v` format (27–28) via header `X-Signature-V-Format` for direct Solidity `ecrecover` compatibility. `decryptResultSigner = address(0)` disables verification (debug only).

## Source docs
- [`deep-dive/cofhe-components/overview.mdx`](../fhenix-docs/deep-dive/cofhe-components/overview.mdx) and the per-component pages (`task-manager`, `acl`, `slim-listener`, `result-processor`, `plaintext-storage`, `ct-registry`, `commitment-registry`, `zk-verifier`, `fheos-server`, `threshold-network`)
- [`deep-dive/data-flows/`](../fhenix-docs/deep-dive/data-flows/) — all four flows

## AI Agent Prompt
> "Act as a Fhenix Core Developer. Trace an encrypted transaction from client encryption (zkPoK) through TaskManager handle generation, offchain FHEOS computation, and Threshold Network MPC decryption, and explain how the 76-byte Dispatcher signature is verified onchain in `publishDecryptResult`."
