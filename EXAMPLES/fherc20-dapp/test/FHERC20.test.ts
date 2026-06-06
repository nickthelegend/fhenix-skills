import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";
import { Encryptable, FheTypes } from "@cofhe/sdk";

describe("Confidential Token Tests", function () {
  async function deployTokenFixture() {
    const [owner, bob, alice] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("MyConfidentialToken");
    const token = await Factory.deploy();
    return { token, owner, bob, alice };
  }

  it("Should support minting, transfers, and operators", async function () {
    const { token, owner, bob, alice } = await loadFixture(deployTokenFixture);

    // Mint tokens
    await token.mint(bob.address, 1000);

    // Check indicator balance
    const indicator = await token.balanceOf(bob.address);
    expect(indicator).to.equal(7984n); // first interaction indicator

    // Initialize client for Bob
    const bobClient = await hre.cofhe.createClientWithBatteries(bob);

    // Verify Bob's private balance
    const encBalance = await token.confidentialBalanceOf(bob.address);
    const decryptedBalance = await bobClient
      .decryptForView(encBalance, FheTypes.Uint64)
      .withPermit()
      .execute();

    expect(decryptedBalance).to.equal(1000n);

    // Bob sets Alice as operator for 1 hour
    const deadline = Math.floor(Date.now() / 1000) + 3600;
    await token.connect(bob).setOperator(alice.address, deadline);

    // Verify operator status
    const isAliceOperator = await token.isOperator(bob.address, alice.address);
    expect(isAliceOperator).to.be.true;
  });
});
