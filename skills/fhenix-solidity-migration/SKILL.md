---
name: fhenix-solidity-migration
description: Production-grade v0.1.2 elite guide to migrating smart contracts to Fhenix CoFHE.
category: Migration & Gas
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Solidity Migration Guide

## Overview
This skill outlines how to migrate legacy FHEVM contracts (which used direct `FHE.decrypt` calls) to Fhenix CoFHE, and how to introduce confidentiality into existing transparent Solidity projects.

## Migration Steps
1. **Remove `FHE.decrypt`**: Direct on-chain decryption is no longer supported. Decryption is strictly off-chain.
2. **Implement Off-Chain Decryption Flow**:
   - Grant permission on-chain: `FHE.allowPublic(handle)`.
   - Call `decryptForTx` off-chain to get signature + plaintext.
   - Verify/Publish on-chain using `FHE.publishDecryptResult` or `FHE.verifyDecryptResult`.
3. **Change Mappings and Logic**: Convert variables to FHE handles, use `FHE.select` for branching, and add `FHE.allowThis()` calls to persist handles.

## AI Agent Prompt
> "Act as a Fhenix Migration Expert. Rewrite this legacy Solidity contract that performs direct FHE.decrypt calls into the modern CoFHE asynchronous decryption signature verification flow."
