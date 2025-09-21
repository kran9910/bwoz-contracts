import fs from "fs";
import crypto from "crypto";

function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

// Build Merkle tree recursively
function buildMerkle(leaves) {
  if (leaves.length === 1) return leaves[0];
  const next = [];
  for (let i = 0; i < leaves.length; i += 2) {
    if (i + 1 < leaves.length) {
      next.push(sha256(leaves[i] + leaves[i + 1]));
    } else {
      next.push(leaves[i]); // odd leaf promoted
    }
  }
  return buildMerkle(next);
}

// Load inventory
const data = JSON.parse(fs.readFileSync("oracle/inventory.json", "utf8"));

// Leaves = sha256 of each entry
const leaves = data.map((entry) => sha256(JSON.stringify(entry)));

// Merkle root
const root = buildMerkle(leaves);

console.log("Merkle Root:", root);
