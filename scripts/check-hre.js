import hre from "hardhat";

async function main() {
  console.log("HRE Keys:", Object.keys(hre));
  if (hre.ethers) {
    console.log("ethers is defined!");
  } else {
    console.log("ethers is NOT defined on hre!");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
