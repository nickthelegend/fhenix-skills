---
name: fhenix-foundry-plugin
description: Configure @cofhe/foundry-plugin for FHE contract testing under Forge — the CofheTest base and CofheClient shim (no JS SDK). Covers foundry.toml/remappings setup, deployMocks, per-user clients, createInEuintN, expectPlaintext, and version pinning gotchas.
category: Foundation
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Foundry Plugin

## Overview
`@cofhe/foundry-plugin` is the Foundry counterpart to the Hardhat plugin. It ships two abstract Solidity contracts so you can test FHE contracts under `forge test` with **no JS SDK**:
- **`CofheTest`** — test base (inherits `forge-std/Test`); `deployMocks()` deploys the full CoFHE mock stack.
- **`CofheClient`** — per-"user" in-Solidity shim carrying a private key; produces encrypted inputs and signed permits like that user's frontend SDK.

> Shortcut: clone `FhenixProtocol/cofhe-foundry-starter` for a pre-configured project.

## Install
```bash
npm install -D @cofhe/foundry-plugin@^0.5.2 @cofhe/mock-contracts@^0.5.2 @fhenixprotocol/cofhe-contracts@^0.1.3 @openzeppelin/contracts
forge install foundry-rs/forge-std
```

## foundry.toml (required settings)
```toml
[profile.default]
src = "src"; out = "out"; test = "test"; script = "script"
libs = ["node_modules"]
solc_version = "0.8.25"     # matches @fhenixprotocol/cofhe-contracts
auto_detect_remappings = false
code_size_limit = 100000    # mocks exceed the EIP-170 24 KB ceiling
```
`evm_version = "cancun"` is **no longer required** as of `@cofhe/mock-contracts@0.5.0` (MockACL moved off transient storage).

## remappings.txt (two load-bearing shapes)
```text
forge-std/=node_modules/forge-std/src/
hardhat/=node_modules/forge-std/src/
@openzeppelin/contracts/=node_modules/@openzeppelin/contracts/
@fhenixprotocol/cofhe-contracts/=node_modules/@fhenixprotocol/cofhe-contracts/
@cofhe/mock-contracts/=node_modules/@cofhe/mock-contracts/
@cofhe/foundry-plugin/=node_modules/@cofhe/foundry-plugin/
```
- `@cofhe/mock-contracts/` points at the **package root**, not `…/contracts/` (the plugin's imports already include `contracts/`).
- `hardhat/=…/forge-std/src/` is required — `MockCoFHE.sol` imports `hardhat/console.sol`; dropping it breaks `forge build`.

## Minimal test
```solidity
import { CofheTest }   from "@cofhe/foundry-plugin/contracts/CofheTest.sol";
import { CofheClient } from "@cofhe/foundry-plugin/contracts/CofheClient.sol";
import { Counter }     from "../src/Counter.sol";

contract CounterTest is CofheTest {           // inherit CofheTest, NOT Test (redeclaration error)
    Counter counter; CofheClient bob;
    function setUp() public {
        deployMocks();
        bob = createCofheClient(); bob.connect(0xB0B);   // bob.account() == vm.addr(0xB0B)
        vm.prank(bob.account());
        counter = new Counter();
    }
    function test_Increments() public {
        vm.prank(bob.account());
        counter.increment();
        expectPlaintext(counter.count(), uint32(1));      // typed overload, no permit
    }
}
```

## Key APIs
- `deployMocks()` — once in `setUp()`; exposes `mockTaskManager`, `mockAcl`, `mockZkVerifier`, `mockThresholdNetwork`, signers. Fixed addresses: `MockZkVerifier 0x…5001`, `MockThresholdNetwork 0x…5002`.
- `createCofheClient()` then `client.connect(pkey)` — one client per scenario address.
- `bob.createInEuint32(v)` (and the other widths) — encrypted input bound to `bob`. Don't pass an account; it's bound at `connect`.
- `getPlaintext(handle)` / `expectPlaintext(handle, value[, "msg"])` — typed overloads for every encrypted type; read on-chain plaintext from `MockTaskManager`.
- `bob.decryptForTx_withoutPermit(ctHash)` → `(ctHash, plaintext, signature)` for the public-decrypt 3-step flow.
- `bob.permit_createSelf()` → `Permission` (auto-signs); `bob.decryptForView(ctHash, permit)` for permit-gated unseal.
- `enableLogs()` / `disableLogs()` — toggle per-op console logging (verbose).

## Common pitfalls
- **Wrong client for the prank** — `vm.prank(bob.account())` with an input from `alice.createInEuintN(...)` fails ZK verification.
- **Missing `FHE.allowThis` in the contract** — first op passes, a later op reverts `ACLNotAllowed`; `enableLogs()` reveals the missing grant.
- **Stale handle reads** — `euint32.unwrap(counter.count())` is the *current* handle; re-fetch after each state change.
- **Version drift** — pin the three CoFHE packages together (`0.5.2`/`0.5.2`/`0.1.3`) or you get `MockTaskManager should be marked as abstract`.
- **Old API** — `@cofhe/mock-contracts/foundry/CoFheTest.sol` is the pre-0.5 path; use `@cofhe/foundry-plugin/contracts/CofheTest.sol`. IDE LSP import errors are often false — **`forge` is authoritative**.

## Source docs
- [`client-sdk/foundry-plugin/getting-started.mdx`](../fhenix-docs/client-sdk/foundry-plugin/getting-started.mdx) · [`cofhe-test.mdx`](../fhenix-docs/client-sdk/foundry-plugin/cofhe-test.mdx) · [`cofhe-client.mdx`](../fhenix-docs/client-sdk/foundry-plugin/cofhe-client.mdx) · [`testing.mdx`](../fhenix-docs/client-sdk/foundry-plugin/testing.mdx)
- [`client-sdk/reference/foundry-reference.mdx`](../fhenix-docs/client-sdk/reference/foundry-reference.mdx)

## AI Agent Prompt
> "Write a Foundry test inheriting `CofheTest`: deploy mocks, create `bob`/`alice` clients, exercise an FHE `Counter` with `createInEuint32` + `vm.prank`, assert with `expectPlaintext`, and add a deny-path test that Alice cannot `decryptForView` Bob's value."
