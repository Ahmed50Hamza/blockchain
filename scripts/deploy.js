const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Deploy RewardToken
  console.log("Deploying RewardToken...");
  const RewardToken = await hre.ethers.getContractFactory("RewardToken");
  const rewardToken = await RewardToken.deploy();
  await rewardToken.waitForDeployment();
  const rewardTokenAddress = await rewardToken.getAddress();
  console.log("RewardToken deployed to:", rewardTokenAddress);

  // Deploy DatasetRegistry
  console.log("Deploying DatasetRegistry...");
  const DatasetRegistry = await hre.ethers.getContractFactory("DatasetRegistry");
  const datasetRegistry = await DatasetRegistry.deploy(rewardTokenAddress);
  await datasetRegistry.waitForDeployment();
  const datasetRegistryAddress = await datasetRegistry.getAddress();
  console.log("DatasetRegistry deployed to:", datasetRegistryAddress);

  // Set DatasetRegistry address in RewardToken to authorize reward minting
  console.log("Setting DatasetRegistry address in RewardToken...");
  const tx = await rewardToken.setRegistryAddress(datasetRegistryAddress);
  await tx.wait();
  console.log("DatasetRegistry address set in RewardToken successfully!");

  // Ensure frontend/src directory exists
  const configDir = path.join(__dirname, "..", "frontend", "src");
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }

  // Load ABIs from artifacts
  const rewardTokenArtifact = require(path.join(__dirname, "..", "artifacts", "contracts", "RewardToken.sol", "RewardToken.json"));
  const datasetRegistryArtifact = require(path.join(__dirname, "..", "artifacts", "contracts", "DatasetRegistry.sol", "DatasetRegistry.json"));

  // Export contract configuration to frontend
  const config = {
    rewardToken: {
      address: rewardTokenAddress,
      abi: rewardTokenArtifact.abi
    },
    datasetRegistry: {
      address: datasetRegistryAddress,
      abi: datasetRegistryArtifact.abi
    }
  };

  fs.writeFileSync(
    path.join(configDir, "contracts-config.json"),
    JSON.stringify(config, null, 2)
  );
  console.log("Contracts configuration successfully exported to frontend/src/contracts-config.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });
