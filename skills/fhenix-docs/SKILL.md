---
name: fhenix-docs
description: Complete offline mirror of the official Fhenix CoFHE developer documentation (108 pages). The single source of truth that every other fhenix-* skill links into. Load this when you need authoritative detail on CoFHE architecture, the FHE.sol Solidity library, the Client SDK (@cofhe/sdk) and legacy cofhejs, Hardhat/Foundry plugins, FHERC20 confidential tokens, ACL/permits, encryption & decryption flows, gas benchmarks, error codes, or step-by-step tutorials.
category: Reference
difficulty: All Levels
version: "0.1.2"
---

# Fhenix Developer Docs (Full Reference Mirror)

This skill vendors the **entire official Fhenix documentation** as `.mdx` files so an
AI agent has authoritative, offline access to every detail of building on Fhenix CoFHE.
All other `fhenix-*` skills cite files inside this folder (paths like
`../../fhenix-docs/<section>/<page>.mdx`) — this is where that content actually lives.

## How to use this skill
1. Find the topic in the map below.
2. Open the referenced `.mdx` file directly (each is full prose + code, not a stub).
3. For task-shaped guidance (e.g. "write an FHERC20"), pair this with the matching
   focused skill (e.g. `fhenix-confidential-erc20`) which curates the relevant pages.

Diagrams referenced inside the docs live under `images/`.

## Documentation Map

### Get Started — `get-started/`
- `introduction/fhenix.mdx` — what Fhenix is
- `introduction/what-is-cofhe.mdx` — CoFHE coprocessor model
- `introduction/compatibility.mdx` — supported chains / tooling
- `introduction/support-and-feedback.mdx`
- `builder-support/get-funded.mdx` — grants / funding
- `build-with-ai/build-with-ai.mdx`, `build-with-ai/ai-assistant.mdx` — using AI agents with Fhenix

### Client SDK (`@cofhe/sdk`) — `client-sdk/`
- `introduction/` — `overview`, `mental-model`, `installation`, `migrating-from-cofhejs`
- `quick-start/` — `javascript`, `hardhat`, `foundry`, `react`
- `guides/` — `client-setup`, `encrypting-inputs`, `writing-encrypted-data`, `permits`,
  `decrypt-to-view`, `decrypt-to-tx`, `writing-decrypt-result`, `error-handling`
- `hardhat-plugin/` — `getting-started`, `client`, `mock-contracts`, `logging`, `testing`
- `foundry-plugin/` — `getting-started`, `cofhe-test`, `cofhe-client`, `testing`
- `examples/` — `end-to-end`, `templates`
- `reference/` — `sdk-reference`, `hardhat-reference`, `foundry-reference`

### cofhejs (legacy SDK, superseded by Client SDK) — `cofhejs/`
- `introduction/` — `overview`, `mental-model`, `installation`
- `guides/` — `encryption`, `permits-management`, `sealing-unsealing`, `error-handling`
- `examples/end-to-end.mdx`, `resources/templates.mdx`

### FHE Library (FHE.sol — Solidity) — `fhe-library/`
- `introduction/` — `overview`, `quick-start`, `best-practices`
- `core-concepts/` — `inputs`, `trivial-encryption`, `data-evaluation`,
  `encrypted-operations`, `conditions`, `require`, `access-control`,
  `decryption-operations`, `randomness`, `gas-and-benchmarks`, `common-errors`
- `confidential-contracts/fherc20/` — `overview`, `core-features`, `operators`,
  `transfer-callbacks`, `fherc20-wrapper`, `best-practices`
- `examples/auction-example.mdx`
- `reference/fhe-sol/` — `overview`, `type-conversion`, `arithmetic`, `bitwise`,
  `comparison`, `decryption`, `access-control`, `utility`, `bindings`
- `reference/cofhe-errors.mdx`, `reference/cofhe-errors-reference.mdx`

### Tutorials — `tutorials/`
- `overview`, `migrating-from-fhe-decrypt`, `your-first-fhe-contract`,
  `adding-fhe-to-existing-contract`, `acl-usage-examples`

### Deep Dive (architecture internals) — `deep-dive/`
- `cofhe-components/` — `overview`, `task-manager`, `acl`, `slim-listener`,
  `result-processor`, `plaintext-storage`, `ct-registry`, `commitment-registry`,
  `zk-verifier`, `fheos-server`, `threshold-network`
- `data-flows/` — `encryption-request-flow`, `fhe-operation-request-flow`,
  `decryption-request-flow`, `off-chain-decryption-flow`
- `research/` — `future-plans`, `research-in-fhenix`

### API Reference — `api-reference/`
- `introduction.mdx`, `endpoint/` — `create`, `get`, `delete`, `webhook`

## AI Agent Prompt
> "You have the full Fhenix docs mounted under this skill. Before answering or writing
> CoFHE code, open the exact `.mdx` page for the API/concept involved and follow its
> rules verbatim (especially ACL `allowThis`/`allow`, branchless `FHE.select`, and the
> async off-chain decryption flow). Do not rely on memory when the page exists here."
