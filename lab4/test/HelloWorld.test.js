const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("HelloWorld", function () {
  let contract, owner, addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    const HelloWorld = await ethers.getContractFactory("HelloWorld");
    contract = await HelloWorld.deploy("Initial Message");
    await contract.waitForDeployment();
  });

  it("должен вернуть начальное сообщение", async function () {
    expect(await contract.getMessage()).to.equal("Initial Message");
  });

  it("должен установить владельца", async function () {
    expect(await contract.owner()).to.equal(owner.address);
  });

  it("должен обновить сообщение", async function () {
    await contract.setMessage("New Message");
    expect(await contract.getMessage()).to.equal("New Message");
  });

  it("должен эмитировать событие MessageChanged", async function () {
    await expect(contract.setMessage("Test"))
      .to.emit(contract, "MessageChanged")
      .withArgs(owner.address, "Initial Message", "Test");
  });

  it("любой пользователь может менять сообщение", async function () {
    await contract.connect(addr1).setMessage("From addr1");
    expect(await contract.getMessage()).to.equal("From addr1");
  });
});
