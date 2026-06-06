// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import { FHERC20 } from "@fhenixprotocol/confidential-contracts/contracts/FHERC20/FHERC20.sol";

contract ConfidentialERC20 is FHERC20 {
    constructor(
        string memory name,
        string memory symbol,
        uint8 decimals
    ) FHERC20(name, symbol, decimals) {}

    function mint(address to, uint64 amount) external {
        _mint(to, amount);
    }
}
