import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("Counter Mock Tests", function () {
  async function deployFixture() {
    const [owner, bob] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("SimpleCounter");
    const counter = await Factory.deploy(10n);
    return { counter, owner, bob };
  }

  it("should increment counter successfully", async function () {
    const { counter, owner } = await loadFixture(deployFixture);

    // Call state-changing function
    await counter.connect(owner).increment();

    // Query handle
    const handle = await counter.getCounterHandle();

    // Assert using injected mock provider helper
    await mock_expectPlaintext(owner.provider, handle, 11n);
  });
});
