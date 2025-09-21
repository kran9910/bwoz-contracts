const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const BWOZ = await ethers.getContractFactory("BWOZ");
  const bwoz = await BWOZ.deploy(deployer.address);
  await bwoz.waitForDeployment();

  console.log("BWOZ deployed to:", await bwoz.getAddress());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

