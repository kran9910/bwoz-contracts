import { ethers } from "hardhat";
import { keccak256, toUtf8Bytes } from "ethers";

async function main() {
  const bwozAddr = process.env.BWOZ_ADDRESS!;
  const oracle   = process.env.ORACLE_ADDR!;
  const custodian= process.env.CUSTODIAN_ADDR!;
  const pauser   = process.env.PAUSER_ADDR!;

  if (!bwozAddr || !oracle || !custodian || !pauser) {
    throw new Error("Set BWOZ_ADDRESS, ORACLE_ADDR, CUSTODIAN_ADDR, PAUSER_ADDR in env");
  }

  const bwoz = await ethers.getContractAt("BWOZ", bwozAddr);

  const ORACLE_ROLE    = keccak256(toUtf8Bytes("ORACLE_ROLE"));
  const CUSTODIAN_ROLE = keccak256(toUtf8Bytes("CUSTODIAN_ROLE"));
  const PAUSER_ROLE    = keccak256(toUtf8Bytes("PAUSER_ROLE"));

  const tx1 = await bwoz.grantRole(ORACLE_ROLE, oracle);
  await tx1.wait();
  console.log("Granted ORACLE_ROLE ->", oracle);

  const tx2 = await bwoz.grantRole(CUSTODIAN_ROLE, custodian);
  await tx2.wait();
  console.log("Granted CUSTODIAN_ROLE ->", custodian);

  const tx3 = await bwoz.grantRole(PAUSER_ROLE, pauser);
  await tx3.wait();
  console.log("Granted PAUSER_ROLE ->", pauser);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
