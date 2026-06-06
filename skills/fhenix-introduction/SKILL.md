---
name: fhenix-introduction
description: Production-grade v0.1.2 elite guide to Fhenix CoFHE introduction and security zones.
category: Foundation
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Introduction

## Overview
This skill introduces the Fhenix blockchain and Collaborative Fully Homomorphic Encryption (CoFHE) paradigm. It explains how Fhenix enables secure, private computation on encrypted data within EVM smart contracts.

## Architecture
```mermaid
graph TD
    User[Client / UI] -->|1. Encrypted Inputs| EVM[EVM Contract / Arbitrum]
    EVM -->|2. Emit Symbolic Computation Event| FheOS[FheOS Compute Engine]
    FheOS -->|3. Perform FHE Operations| DA[Data Availability Layer]
    FheOS -->|4. Store Ciphertext & Return Handle| EVM
```

## Security Zones
All FHE operations happen inside the secure boundary of the FheOS compute engine. Ciphertexts are referenced on-chain using 128-bit handles.
- **On-chain**: Only handles are exposed and stored on the blockchain.
- **Off-chain**: The threshold network and FheOS store and process the actual encrypted data, maintaining complete privacy.

## Common Pitfalls
- **Confusing Handles with Data**: Working with `euint32` means manipulating a 128-bit pointer handle, not the actual value.

## AI Agent Prompt
> "Act as a Fhenix CoFHE Senior Architect. Explain how Fhenix achieves EVM compatibility while maintaining off-chain FHE computations via symbolic execution and ciphertext handles."
