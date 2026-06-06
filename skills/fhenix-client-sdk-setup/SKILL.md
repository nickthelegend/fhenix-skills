---
name: fhenix-client-sdk-setup
description: Production-grade v0.1.2 elite guide to Fhenix Client SDK installation and initialization.
category: Foundation
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Client SDK Setup

## Overview
This skill outlines how to install, configure, and initialize the Fhenix Client SDK (`@cofhe/sdk`) to interact with Fhenix CoFHE networks.

## Installation
```bash
pnpm add @cofhe/sdk
```

## Client Initialization
Use `createClientWithBatteries` to initialize a connected client automatically detecting the environment (mock vs testnet):

```typescript
import { createClientWithBatteries } from "@cofhe/sdk";
import { ethers } from "ethers";

// Get signer from provider
const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();

// Initialize client (automatically sets up permit managers and network configs)
const client = await createClientWithBatteries(signer);
```

## AI Agent Prompt
> "Act as a frontend DApp developer. Write a React hook to initialize the @cofhe/sdk client using an ethers.js signer, handling loading and error states."
