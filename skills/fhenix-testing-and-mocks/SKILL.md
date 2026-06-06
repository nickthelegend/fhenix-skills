---
name: fhenix-testing-and-mocks
description: Production-grade v0.1.2 elite guide to testing Fhenix contracts with mock providers.
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Testing and Mocks

## Overview
This skill covers how to write unit tests using TypeScript and the Hardhat mock FHE provider. Mocking lets you run test iterations instantly without deploying to a live testnet.

## Mock Assertions
The plugin injects `mock_expectPlaintext` to check the actual value behind an encrypted handle handle:

```typescript
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

it("Should increment counter", async function () {
  const { counter, bob } = await loadFixture(deployCounterFixture);
  
  // Increment
  await counter.connect(bob).increment();
  
  // Query handle
  const countHandle = await counter.count();
  
  // Verify plaintext using mock helper
  await mock_expectPlaintext(bob.provider, countHandle, 1n);
});
```

## AI Agent Prompt
> "Act as a QA Engineer. Write a complete unit test using mocha and hardhat mock providers to assert that a private transfer successfully updates the sender's and receiver's balances."
