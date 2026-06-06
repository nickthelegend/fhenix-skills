// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { FHE, euint64, InEuint64 } from "@fhenixprotocol/cofhe-contracts/FHE.sol";

contract Counter {
    address public owner;
    euint64 public count;
    euint64 private delta;

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call");
        _;
    }

    constructor() {
        owner = msg.sender;
        count = FHE.asEuint64(0);
        FHE.allowThis(count);
        FHE.allow(count, msg.sender);

        delta = FHE.asEuint64(1);
        FHE.allowThis(delta);
    }

    function increment() external {
        count = FHE.add(count, delta);
        FHE.allowThis(count);
        FHE.allow(count, msg.sender);
        FHE.allow(count, tx.origin);
    }

    function reset(InEuint64 calldata value) external onlyOwner {
        count = FHE.asEuint64(value);
        FHE.allowThis(count);
        FHE.allow(count, msg.sender);
    }

    function allowPublicly() external onlyOwner {
        FHE.allowPublic(count);
    }

    function reveal(uint64 decryptedVal, bytes calldata signature) external {
        FHE.publishDecryptResult(count, decryptedVal, signature);
    }
}
