const { expect } = require("chai");
const { ethers } = require("hardhat");

const roleHash = (s) => ethers.keccak256(ethers.toUtf8Bytes(s));

describe("BWOZ", function () {
  it("deploys and sets admin roles", async () => {
    const [admin] = await ethers.getSigners();
    const BWOZ = await ethers.getContractFactory("BWOZ");
    const bwoz = await BWOZ.deploy(admin.address);
    await bwoz.waitForDeployment();

    expect(await bwoz.name()).to.eq("Bret Woods Ounce");
    expect(await bwoz.symbol()).to.eq("BWOZ");

    const DEFAULT_ADMIN_ROLE = await bwoz.DEFAULT_ADMIN_ROLE();
    expect(await bwoz.hasRole(DEFAULT_ADMIN_ROLE, admin.address)).to.eq(true);
    expect(await bwoz.hasRole(roleHash("CUSTODIAN_ROLE"), admin.address)).to.eq(true);
    expect(await bwoz.hasRole(roleHash("PAUSER_ROLE"), admin.address)).to.eq(true);
    expect(await bwoz.hasRole(roleHash("ORACLE_ROLE"), admin.address)).to.eq(true);
  });

  it("mints by custodian only & emits event", async () => {
    const [admin, alice] = await ethers.getSigners();
    const BWOZ = await ethers.getContractFactory("BWOZ");
    const bwoz = await BWOZ.deploy(admin.address);
    await bwoz.waitForDeployment();

    await expect(bwoz.connect(alice).mint(alice.address, 1n, "x"))
      .to.be.reverted; // no role

    const tx = await bwoz.mint(alice.address, ethers.parseEther("1"), "LOT-1");
    await expect(tx).to.emit(bwoz, "Minted").withArgs(alice.address, ethers.parseEther("1"), "LOT-1");
    expect(await bwoz.balanceOf(alice.address)).to.eq(ethers.parseEther("1"));
  });

  it("burns by holder & emits event", async () => {
    const [admin, alice] = await ethers.getSigners();
    const BWOZ = await ethers.getContractFactory("BWOZ");
    const bwoz = await BWOZ.deploy(admin.address);
    await bwoz.waitForDeployment();

    await bwoz.mint(alice.address, ethers.parseEther("2"), "LOT-2");
    await expect(bwoz.connect(alice).burn(ethers.parseEther("0.5"), "RED-1"))
      .to.emit(bwoz, "Burned").withArgs(alice.address, ethers.parseEther("0.5"), "RED-1");
    expect(await bwoz.balanceOf(alice.address)).to.eq(ethers.parseEther("1.5"));
  });

  it("pauses transfers", async () => {
    const [admin, alice, bob] = await ethers.getSigners();
    const BWOZ = await ethers.getContractFactory("BWOZ");
    const bwoz = await BWOZ.deploy(admin.address);
    await bwoz.waitForDeployment();

    await bwoz.mint(alice.address, ethers.parseEther("1"), "LOT-3");
    await expect(bwoz.connect(alice).transfer(bob.address, ethers.parseEther("0.2"))).to.not.be.reverted;

    await bwoz.pause();
    await expect(bwoz.connect(alice).transfer(bob.address, ethers.parseEther("0.2"))).to.be.reverted;
    await bwoz.unpause();
    await expect(bwoz.connect(alice).transfer(bob.address, ethers.parseEther("0.2"))).to.not.be.reverted;
  });

  it("updates PoR anchor by oracle only", async () => {
    const [admin, alice] = await ethers.getSigners();
    const BWOZ = await ethers.getContractFactory("BWOZ");
    const bwoz = await BWOZ.deploy(admin.address);
    await bwoz.waitForDeployment();

    await expect(bwoz.connect(alice).updateReserves(ethers.ZeroHash, "ipfs://x")).to.be.reverted;

    const tx = await bwoz.updateReserves(ethers.keccak256(ethers.toUtf8Bytes("root")), "ipfs://manifest");
    await expect(tx).to.emit(bwoz, "ReservesRootUpdated");
    expect(await bwoz.reservesURI()).to.eq("ipfs://manifest");
  });
});
