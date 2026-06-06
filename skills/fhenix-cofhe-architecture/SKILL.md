---
name: fhenix-cofhe-architecture
description: Production-grade v0.1.2 elite guide to Fhenix CoFHE architecture and components.
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix CoFHE Architecture

## Overview
This skill covers the detailed components of the Fhenix CoFHE architecture, including the Task Manager, FheOS Server, Dispatcher, and the Threshold Network.

## Components
1. **TaskManager**: The on-chain hub coordinating FHE operations, access control lists (ACL), and decryption requests.
2. **FheOS Server**: The off-chain execution engine performing FHE computations.
3. **Threshold Network**: An MPC network that verifies decryption requests and signs the plaintext results.
4. **Data Availability (DA) Layer**: Stores the full ciphertexts, referencing them on-chain via 128-bit handles.

## Architecture Flow
```mermaid
sequenceDiagram
    participant User as Client SDK
    participant Chain as TaskManager / EVM
    participant FheOS as FheOS Engine
    participant MPC as Threshold Network
    
    User->>Chain: Submit transaction with InEuint
    Chain->>FheOS: Emit symbolic FHE event
    FheOS->>FheOS: Perform FHE math and update DA
    User->>MPC: Request decryption of output handle
    MPC->>User: Return signature + plaintext
    User->>Chain: Submit signature to finalize tx
```

## AI Agent Prompt
> "Act as a Fhenix Core Developer. Describe the workflow of an encrypted transaction from submission to off-chain threshold decryption."
