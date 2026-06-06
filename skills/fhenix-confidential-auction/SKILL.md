---
name: fhenix-confidential-auction
description: Production-grade v0.1.2 elite guide to building confidential auction systems.
category: FHERC20 Suite
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Confidential Auction

## Overview
This skill demonstrates how to build a fully confidential auction system where bids remain encrypted during the bidding process. The winner is revealed after the auction closes by publishing the decrypted results on-chain.

## Architecture
```mermaid
graph TD
    Bidder[Bidder] -->|1. Submit Bid| Auction[Auction Contract]
    Auction -->|2. FHE.gt & FHE.max| State[Encrypted highestBid & highestBidder]
    Auctioneer[Auctioneer] -->|3. closeBidding / allowPublic| Auction
    Client[Client / SDK] -->|4. decryptForTx| MPC[MPC Threshold Network]
    Client -->|5. submit proofs| Auction
```

## Implementation Snippet
```solidity
function bid(uint256 amount) external {
    require(!auctionClosed, "Auction is closed");

    euint64 emount = FHE.asEuint64(amount);
    ebool isHigher = FHE.gt(emount, highestBid);
    highestBid = FHE.max(emount, highestBid);
    highestBidder = FHE.select(
        isHigher,
        FHE.asEaddress(msg.sender),
        highestBidder
    );

    // Persist permissions
    FHE.allowThis(highestBid);
    FHE.allowThis(highestBidder);
}
```

## AI Agent Prompt
> "Act as a Fhenix Core Developer. Write a complete Auction contract supporting encrypted bids, updating the encrypted winner details using branchless select, and supporting a secure public reveal phase."
