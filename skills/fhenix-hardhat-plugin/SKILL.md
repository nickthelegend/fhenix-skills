---
name: fhenix-hardhat-plugin
description: Production-grade v0.1.2 elite guide to Hardhat integration with Fhenix.
category: Foundation
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Hardhat Plugin

## Overview
This skill covers configuring a Hardhat environment to use `@fhenixprotocol/cofhe-hardhat-plugin` for deploying mock contracts, running tests, and executing custom tasks.

## Setup
In `hardhat.config.ts`, import the plugin:
```typescript
import "@fhenixprotocol/cofhe-hardhat-plugin";
import { HardhatUserConfig } from "hardhat/config";

const config: HardhatUserConfig = {
  solidity: "0.8.25",
  // network settings, etc.
};
export default config;
```

## Creating Tasks
```typescript
import { task } from "hardhat/config";

task("increment", "Increment counter")
  .setAction(async (_, hre) => {
    const [signer] = await hre.ethers.getSigners();
    const client = await hre.cofhe.createClientWithBatteries(signer);
    // interact with contract here...
  });
```

## AI Agent Prompt
> "Act as a DevOps Lead. Set up a hardhat.config.ts file that configures network RPCs for Base Sepolia, Arbitrum Sepolia, and Fhenix local mock network using the cofhe-hardhat-plugin."
