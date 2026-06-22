---
name: fhenix-confidential-auction
description: Build a sealed-bid auction with FHE — encrypted euint64 highestBid + eaddress highestBidder, branchless updates via FHE.gt/max/select, allowThis on every new handle, and the close→allowPublic→decryptForTx→publishDecryptResult reveal. Complete reference contract included.
category: FHERC20 Suite
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Confidential Auction

## Overview
A fully confidential auction: bids stay encrypted during bidding (no one can see or react to the current high bid), and the winner is revealed only after close via the decrypt-with-proof flow. Demonstrates encrypted inputs, encrypted comparison/selection, ACL, and on-chain decryption together.

## Pattern
- **State:** `euint64 highestBid`, `eaddress highestBidder` (both encrypted).
- **Bid:** encrypt, compare with `FHE.gt`, update with `FHE.max` + branchless `FHE.select`, then `FHE.allowThis` both new handles.
- **Close:** auctioneer calls `FHE.allowPublic(highestBid)` and `FHE.allowPublic(highestBidder)`.
- **Reveal:** client `decryptForTx(...).withoutPermit()` each handle off-chain → submit to `revealWinner` which `FHE.publishDecryptResult`s both.

## Reference contract
```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.19 <0.9.0;
import "@fhenixprotocol/cofhe-contracts/FHE.sol";

contract AuctionExample {
    address private auctioneer;
    euint64 private highestBid;
    eaddress private highestBidder;
    uint64 public winningBid; address public winningBidder; bool public auctionClosed;

    modifier onlyAuctioneer() { require(msg.sender == auctioneer, "Only auctioneer"); _; }

    constructor() {
        auctioneer = msg.sender;
        highestBid = FHE.asEuint64(0);
        highestBidder = FHE.asEaddress(address(0));
        FHE.allowThis(highestBid); FHE.allowThis(highestBidder); // persist access
    }

    function bid(uint256 amount) external {
        require(!auctionClosed, "Auction is closed");
        euint64 emount = FHE.asEuint64(amount);
        ebool isHigher = FHE.gt(emount, highestBid);
        highestBid = FHE.max(emount, highestBid);
        highestBidder = FHE.select(isHigher, FHE.asEaddress(msg.sender), highestBidder);
        FHE.allowThis(highestBid); FHE.allowThis(highestBidder);  // re-grant after each update
    }

    function closeBidding() external onlyAuctioneer {
        require(!auctionClosed, "Already closed");
        FHE.allowPublic(highestBid); FHE.allowPublic(highestBidder);
        auctionClosed = true;
    }

    function revealWinner(
        euint64 bidCtHash, uint64 bidPlaintext, bytes calldata bidSig,
        eaddress bidderCtHash, address bidderPlaintext, bytes calldata bidderSig
    ) external {
        require(auctionClosed, "Auction isn't closed");
        FHE.publishDecryptResult(bidCtHash, bidPlaintext, bidSig);
        FHE.publishDecryptResult(bidderCtHash, bidderPlaintext, bidderSig);
        winningBid = bidPlaintext; winningBidder = bidderPlaintext;
    }
}
```
> This example takes the bid amount as plaintext `uint256` for clarity (the amount is then trivially encrypted, so it's public). For truly sealed bids, accept an `InEuint64` and convert with `FHE.asEuint64` so the amount is encrypted client-side.

## Client reveal
```typescript
const bidResult    = await client.decryptForTx(await auction.highestBid()).withoutPermit().execute();
const bidderResult = await client.decryptForTx(await auction.highestBidder()).withoutPermit().execute();
await auction.revealWinner(
  bidResult.ctHash, bidResult.decryptedValue, bidResult.signature,
  bidderResult.ctHash, bidderResult.decryptedValue, bidderResult.signature
);
```

## Key takeaways
- Never branch on the encrypted high bid — `FHE.max`/`FHE.select` keep it hidden.
- Every new encrypted handle needs `FHE.allowThis` (constructor *and* each `bid`).
- `publishDecryptResult` verifies the Threshold-Network signature; invalid → revert.

## Source docs
- [`fhe-library/examples/auction-example.mdx`](../fhenix-docs/fhe-library/examples/auction-example.mdx)
- Related: `fhenix-encrypted-comparisons`, `fhenix-encrypted-conditionals`, `fhenix-on-chain-decryption`, `fhenix-access-control`. Reference contract also in `references/AuctionExample.sol`.

## AI Agent Prompt
> "Write a sealed-bid auction accepting `InEuint64` bids: compare with `FHE.gt`, update `highestBid`/`highestBidder` via `FHE.max`/`FHE.select`, `allowThis` each new handle, then a close+reveal flow using `allowPublic` and `publishDecryptResult`."
