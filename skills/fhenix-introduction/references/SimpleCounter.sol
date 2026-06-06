// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { FHE, euint64, InEuint64 } from "@fhenixprotocol/cofhe-contracts/FHE.sol";

contract SimpleCounter {
    address public owner;
    euint64 private counter;
    euint64 private delta;

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call");
        _;
    }

    constructor(uint64 initialValue) {
        owner = msg.sender;
        counter = FHE.asEuint64(initialValue);
        FHE.allowThis(counter);
        FHE.allow(counter, msg.sender);

        delta = FHE.asEuint64(1);
        FHE.allowThis(delta);
    }

    function increment() external onlyOwner {
        counter = FHE.add(counter, delta);
        FHE.allowThis(counter);
        FHE.allow(counter, msg.sender);
    }

    function getCounterHandle() external view returns (euint64) {
        return counter;
    }
}
