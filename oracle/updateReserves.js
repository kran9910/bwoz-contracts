import { ethers } from "hardhat";
import fs from "fs";
import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config();

const BWOZ_ADDR = process.env.BWOZ_ADDRESS;

function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}
function buildMerkle(leaves) {
  if (leaves.length === 1) return leaves[0];
  const next = [];
  for (let i = 0; i < leaves.length; i += 2) {
    if (i + 1 < leaves.length) {
      next.push(sha256(leaves[i] + leaves[i + 1]));
    } else {
      next.push(leaves[i]);
    }
  }
  return buildMerkle(next);
}

async function main() {
  if (!BWOZ_ADDR) throw new Error("Set BWOZ_ADDRESS in .env");

  const bwoz = await ethers.getContractAt("BWOZ", BWOZ_ADDR);

  // Load file
  const data = JSON.parse(fs.readFileSync("oracle/inventory.json", "utf8"));
  const leaves = data.map((e) => sha256(JSON.stringify(e)));
  const root = buildMerkle(leaves);

  // Pick URI (for demo, use raw GitHub link or localhost)
  const uri = "https://raw.githubusercontent.com/<your-repo>/main/oracle/inventory.json";

  console.log("Updating reserves...");
  const tx = await bwoz.updateReserves("0x" + root, uri);
  await tx.wait();
  console.log("Done! Tx:", tx.hash);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
