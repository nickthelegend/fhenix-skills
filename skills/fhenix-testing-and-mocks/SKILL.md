---
name: fhenix-testing-and-mocks
description: Write FHE contract tests against CoFHE mocks in Hardhat (TS) and Foundry (Solidity). Covers the encrypt→store→decrypt loop, plaintext assertions (expectPlaintext/getPlaintext), per-user permits/clients, the decryptForTx 3-step public-reveal flow, and deny-path tests.
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Testing and Mocks

## Overview
CoFHE mocks (`@cofhe/mock-contracts`) simulate the full coprocessor on a local chain so tests run instantly — no off-chain FHE engine, no real ZK proving. `MockTaskManager` stores plaintext **on-chain**, so tests can assert values directly with **no permit**. The same test code runs unchanged against real CoFHE on testnet. Use with `fhenix-hardhat-plugin` or `fhenix-foundry-plugin`.

## Core loop: encrypt → store → decrypt (Hardhat)
```typescript
import hre from 'hardhat';
import { Encryptable, FheTypes } from '@cofhe/sdk';
import { expect } from 'chai';

let cofheClient;
before(async () => {
  const [signer] = await hre.ethers.getSigners();
  cofheClient = await hre.cofhe.createClientWithBatteries(signer); // connects + pre-creates a self-permit
});

const [enc] = await cofheClient.encryptInputs([Encryptable.uint32(100n)]).execute();
await (await testContract.setValue(enc)).wait();
const ctHash = await testContract.storedValue();
expect(await cofheClient.decryptForView(ctHash, FheTypes.Uint32).execute()).to.equal(100n);
```

## Assert plaintext directly (preferred for state checks)
Bypass the SDK/permit path — read what the mock stored:
```typescript
// Hardhat
const v = await hre.cofhe.mocks.getPlaintext(ctHash);   // bigint
await hre.cofhe.mocks.expectPlaintext(ctHash, 100n);    // chai assertion
```
```solidity
// Foundry (typed overloads per encrypted type)
expectPlaintext(counter.count(), uint32(42), "after increment");
uint32 v = getPlaintext(counter.count());
```
⚠️ Only works on the mock network (Hardhat in-process / Foundry mocks) — throws on `localcofhe`/real networks. Reserve `decryptForView` for tests where the SDK path itself is under test.

## Permits & multiple users
`createClientWithBatteries` pre-generates a self-permit, so `decryptForView` / `decryptForTx().withPermit()` work immediately. For named permits or multiple signers:
```typescript
// Hardhat
const permit = await cofheClient.permits.createSelf({ issuer: signer.address, name: 'Test Permit' });
cofheClient.permits.selectActivePermit(PermitUtils.getHash(permit));
// or a client per signer:
const [bob, alice] = await hre.ethers.getSigners();
const bobClient = await hre.cofhe.createClientWithBatteries(bob);
```
```solidity
// Foundry: one CofheClient per scenario address
CofheClient bob = createCofheClient(); bob.connect(0xB0B);
vm.prank(bob.account());
counter.reset(bob.createInEuint32(2000));   // match prank to the client that made the input
```

## Public reveal: the decryptForTx 3-step flow
When the contract calls `FHE.allowPublic(handle)` then `FHE.publishDecryptResult`:
```typescript
// Hardhat
const result = await cofheClient.decryptForTx(publicCtHash).withoutPermit().execute();
expect(result.decryptedValue).to.equal(55n);
await myContract.revealValue(result.ctHash, result.decryptedValue, result.signature);
```
```solidity
// Foundry
vm.prank(bob.account()); counter.allowCounterPublicly();          // FHE.allowPublic
bytes32 ctHash = euint32.unwrap(counter.count());
(, uint256 plaintext, bytes memory sig) = bob.decryptForTx_withoutPermit(ctHash);
counter.revealCounter(uint32(plaintext), sig);                    // FHE.verifyDecryptResult
```

## Deny path (Foundry): assert "Alice cannot decrypt Bob's value"
`decryptForView` reverts on a non-ACL caller; to assert it, drop to the mock:
```solidity
Permission memory alicePermit = alice.permit_createSelf();
(bool allowed, string memory err, ) = mockThresholdNetwork.querySealOutput(uint256(ctHash), block.chainid, alicePermit);
assertFalse(allowed); assertEq(err, "NotAllowed");
```

## Common pitfalls
- **Forgetting `FHE.allowThis`** in the contract — a later op reverts `ACLNotAllowed`. Toggle `enableLogs()` (Foundry) / `logMocks` (Hardhat) to see missing grants.
- **Stale handles** — re-fetch the handle after each state change.
- **Wrong prank/client pairing** — fails ZK verification.

## Source docs
- [`client-sdk/hardhat-plugin/testing.mdx`](../fhenix-docs/client-sdk/hardhat-plugin/testing.mdx) · [`mock-contracts.mdx`](../fhenix-docs/client-sdk/hardhat-plugin/mock-contracts.mdx)
- [`client-sdk/foundry-plugin/testing.mdx`](../fhenix-docs/client-sdk/foundry-plugin/testing.mdx) · [`cofhe-test.mdx`](../fhenix-docs/client-sdk/foundry-plugin/cofhe-test.mdx)

## AI Agent Prompt
> "Write a full test suite for a confidential `Counter` in both Hardhat (TS, `hre.cofhe.mocks.expectPlaintext`) and Foundry (`CofheTest` + `expectPlaintext`), covering encrypt→store→assert, the `decryptForTx` public-reveal 3-step flow, and a deny-path test."
