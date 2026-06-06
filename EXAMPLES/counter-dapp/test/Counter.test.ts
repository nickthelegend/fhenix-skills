import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";
import { Encryptable, FheTypes } from "@cofhe/sdk";

describe("Counter DApp Tests", function () {
  async function deployCounterFixture() {
    const [owner, bob] = await ethers.getSigners();
    const CounterFactory = await ethers.getContractFactory("Counter");
    const counter = await CounterFactory.deploy();
    return { counter, owner, bob };
  }

  it("Should increment counter and support private view decryption", async function () {
    const { counter, owner, bob } = await loadFixture(deployCounterFixture);

    // Initial check using mock provider helper
    let countHandle = await counter.count();
    await mock_expectPlaintext(owner.provider, countHandle, 0n);

    // Increment
    await counter.connect(bob).increment();

    // Fetch new handle
    countHandle = await counter.count();
    await mock_expectPlaintext(owner.provider, countHandle, 1n);

    // Initialize client
    const client = await hre.cofhe.createClientWithBatteries(bob);

    // Decrypt privately using permit
    const decryptedResult = await client
      .decryptForView(countHandle, FheTypes.Uint64)
      .withPermit()
      .execute();

    expect(decryptedResult).to.equal(1n);
  });
});
