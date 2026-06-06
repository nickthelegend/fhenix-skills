# Fhenix AI Agents - v1.0 Advanced Configuration

This repository is a production-grade knowledge base optimized for AI agents developing on Fhenix.

## Advanced Patterns for Agents

### Pattern 1: Refactor Public Contract to Fhenix CoFHE
**Prompt**: "Use the `fhenix-solidity-migration` skill to identify all sensitive state in this contract. Refactor the logic to use `euint` types and `FHE.select` for branchless logic. Change user input structures to use `InEuintXX` types and add proper `FHE.allowThis()` and `FHE.allow()` calls to persist permissions."

### Pattern 2: Implement On-Chain Decryption Flow
**Prompt**: "I need to publish the final decrypted state of a private variable on-chain. Use the `fhenix-client-sdk-decryption-tx` and `fhenix-on-chain-decryption` skills to implement an asynchronous decryption workflow: calling `FHE.allowPublic()` on the ciphertext handle, fetching the result and Threshold signature off-chain using the SDK, and submitting it to `FHE.publishDecryptResult` or verifying it using `FHE.verifyDecryptResult` on-chain."

### Pattern 3: Configure Hardhat Mock Environment
**Prompt**: "Set up the Fhenix CoFHE testing environment for my project. Use the `fhenix-hardhat-plugin` and `fhenix-testing-and-mocks` skills to configure `hardhat.config.ts` with the `@fhenixprotocol/cofhe-hardhat-plugin` and write a typescript test using `mock_expectPlaintext` to assert expected state values."

## Agent Rules
1. **Always** include `FHE.allowThis(handle)` whenever state variables containing encrypted Handles are updated, otherwise the contract loses access.
2. **Never** use traditional `if (cleartext)` or `require(encryptedCondition)` blocks with FHE types; always use `FHE.select` and handle conditions off-chain.
3. **Always** remember that Fhenix has removed direct on-chain `FHE.decrypt()`; decryption must follow the asynchronous off-chain dispatcher signature recovery flow.
