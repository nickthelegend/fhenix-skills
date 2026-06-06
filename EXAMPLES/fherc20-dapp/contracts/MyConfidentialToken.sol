// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import { FHERC20 } from "@fhenixprotocol/confidential-contracts/contracts/FHERC20/FHERC20.sol";

contract MyConfidentialToken is FHERC20 {
    constructor() FHERC20("My Confidential Token", "MCT", 6) {}

    // Mint confidential tokens (owner only in practice)
    function mint(address to, uint64 amount) external {
        _mint(to, amount);
    }
}
