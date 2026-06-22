# Fhenix Skills — The Ultimate Master Collection (30 Skills)

[![NPM Version](https://img.shields.io/npm/v/@nickthelegend/fhenix-skills)](https://www.npmjs.com/package/@nickthelegend/fhenix-skills)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Category](https://img.shields.io/badge/category-Fhenix_CoFHE-blue)](#)

The definitive reference repository for building end-to-end encrypted DApps on Ethereum using Fhenix Fully Homomorphic Encryption (FHE) with CoFHE. Specifically designed to assist AI coding agents and senior web3 engineers.

**Install with Agent Skills CLI:**
```bash
npx skills add nickthelegend/fhenix-skills
```

---

## 📚 Full Documentation Reference

- **[fhenix-docs](skills/fhenix-docs/SKILL.md)**: A complete offline mirror of the official Fhenix CoFHE developer documentation (108 `.mdx` pages). Every skill below links into this folder, so an AI agent always has the authoritative source text for any API, concept, or flow. Start at [`skills/fhenix-docs/SKILL.md`](skills/fhenix-docs/SKILL.md) for the full navigation map.

---

## 🏛️ Comprehensive Skills Directory (30 Total)

### 🏗️ Foundation & Setup (11 Skills)
1. **[fhenix-introduction](skills/fhenix-introduction/SKILL.md)**: Intro to CoFHE, security zones, and on-chain handle mapping.
2. **[fhenix-cofhe-architecture](skills/fhenix-cofhe-architecture/SKILL.md)**: Under-the-hood components (TaskManager, FheOS Server, Threshold MPC Network).
3. **[fhenix-client-sdk-setup](skills/fhenix-client-sdk-setup/SKILL.md)**: Installing and initializing `@cofhe/sdk` using `createClientWithBatteries`.
4. **[fhenix-client-sdk-encryption](skills/fhenix-client-sdk-encryption/SKILL.md)**: Encrypting user inputs off-chain via `Encryptable` wrappers.
5. **[fhenix-client-sdk-permits](skills/fhenix-client-sdk-permits/SKILL.md)**: Authenticated state queries using cryptographically signed Permits.
6. **[fhenix-client-sdk-decryption-view](skills/fhenix-client-sdk-decryption-view/SKILL.md)**: Private off-chain viewing decryption using `decryptForView` + Permits.
7. **[fhenix-client-sdk-decryption-tx](skills/fhenix-client-sdk-decryption-tx/SKILL.md)**: Asynchronous public decryption via `decryptForTx`.
8. **[fhenix-client-sdk-error-handling](skills/fhenix-client-sdk-error-handling/SKILL.md)**: Catching and intercepting typed `CofheError` and permit validation checkups.
9. **[fhenix-hardhat-plugin](skills/fhenix-hardhat-plugin/SKILL.md)**: Integration, task scripting, and mock configurations in Hardhat.
10. **[fhenix-foundry-plugin](skills/fhenix-foundry-plugin/SKILL.md)**: Writing Solidity tests and configuring local FHE environments in Foundry.
11. **[fhenix-testing-and-mocks](skills/fhenix-testing-and-mocks/SKILL.md)**: Formulating TypeScript tests, loads fixtures, and asserts using `mock_expectPlaintext`.

### 🔢 Core FHE Operations (11 Skills)
12. **[fhenix-best-practices](skills/fhenix-best-practices/SKILL.md)**: Security rules, branchless math, timing leakages, and division-by-zero protection.
13. **[fhenix-encrypted-types](skills/fhenix-encrypted-types/SKILL.md)**: Mapping FHE compute wrappers (`euint8` to `euint128`, `ebool`, `eaddress`) to handles.
14. **[fhenix-encrypted-inputs](skills/fhenix-encrypted-inputs/SKILL.md)**: Unpacking type-specific input structures (`InEuint8`, etc.) from transactions on-chain.
15. **[fhenix-trivial-encryption](skills/fhenix-trivial-encryption/SKILL.md)**: Initializing ciphertexts from public parameters on-chain using `FHE.asEuintXX()`.
16. **[fhenix-encrypted-arithmetic](skills/fhenix-encrypted-arithmetic/SKILL.md)**: Arithmetic functions (`add`, `sub`, `mul`, `div`, `rem`, `square`) with library bindings.
17. **[fhenix-encrypted-bitwise](skills/fhenix-encrypted-bitwise/SKILL.md)**: Performing bitwise logic, shifts (`shl`, `shr`), and rotations (`rol`, `ror`) on encrypted integers.
18. **[fhenix-encrypted-comparisons](skills/fhenix-encrypted-comparisons/SKILL.md)**: Relational FHE operations (`eq`, `ne`, `gt`, `gte`, `lt`, `lte`, `min`, `max`) returning encrypted booleans.
19. **[fhenix-encrypted-conditionals](skills/fhenix-encrypted-conditionals/SKILL.md)**: Writing branchless ternary selectors using `FHE.select`.
20. **[fhenix-access-control](skills/fhenix-access-control/SKILL.md)**: Access control management (`allowThis`, `allowSender`, `allow`, `allowPublic`, `allowTransient`).
21. **[fhenix-on-chain-decryption](skills/fhenix-on-chain-decryption/SKILL.md)**: Verifying Threshold signatures and publishing plaintexts via `FHE.publishDecryptResult`.
22. **[fhenix-on-chain-errors](skills/fhenix-on-chain-errors/SKILL.md)**: Decoding Solidity custom FHE errors using `@fhenixprotocol/cofhe-errors` CLI tool.

### 💰 FHERC20 & DeFi Applications (6 Skills)
23. **[fhenix-encrypted-randomness](skills/fhenix-encrypted-randomness/SKILL.md)**: Secure on-chain random number generators (`FHE.randomEuint8` to `FHE.randomEuint128`).
24. **[fhenix-confidential-erc20](skills/fhenix-confidential-erc20/SKILL.md)**: Building privacy-preserving tokens (ERC-7984 standard) with balance indicators.
25. **[fhenix-confidential-erc20-operators](skills/fhenix-confidential-erc20-operators/SKILL.md)**: Delegating spent assets using time-based operators (`setOperator`).
26. **[fhenix-confidential-erc20-callbacks](skills/fhenix-confidential-erc20-callbacks/SKILL.md)**: Executing atomic swaps and transfers via `confidentialTransferAndCall` and receivers.
27. **[fhenix-confidential-erc20-wrapper](skills/fhenix-confidential-erc20-wrapper/SKILL.md)**: Shielding transparent ERC20 or native ETH/WETH through wrappers and claims.
28. **[fhenix-confidential-auction](skills/fhenix-confidential-auction/SKILL.md)**: Implementing blind bid bidding auctions with private high-bid update and reveal flows.

### ⚡ Optimization & Migration (2 Skills)
29. **[fhenix-solidity-migration](skills/fhenix-solidity-migration/SKILL.md)**: Upgrading legacy FHE contracts (migrating from direct `FHE.decrypt`) to modern CoFHE.
30. **[fhenix-gas-optimization](skills/fhenix-gas-optimization/SKILL.md)**: Optimization strategies, constant caching, and batch signature validations to lower gas.

---

## 🚀 Working Examples
Check the [/EXAMPLES](file:///d:/Project/skills/fhenix-skills/EXAMPLES/) directory for:
- 🔢 **Counter DApp**: Demonstrates Fhenix basic setup, permits, `decryptForView`, and `decryptForTx` publishing.
- 🪙 **FHERC20 DApp**: A fully private ERC-7984 compliant token with time-based operators and transfers.

## 🤝 Community & Support
- **Issue Tracker**: [Report bugs or request skills](https://github.com/nickthelegend/fhenix-skills/issues)
- **Contributing**: Read [CONTRIBUTING.md](CONTRIBUTING.md) to join the Fhenix skills roadmap.

---
*© 2026 nickthelegend. Built with Fhenix CoFHE.*
