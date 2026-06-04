// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract RewardToken is ERC20, Ownable {
    address public registryAddress;

    constructor() ERC20("Dataset Reward Token", "DSR") Ownable(msg.sender) {
        // Initial supply of 10,000 tokens for the contract deployer (to bootstrap or distribute manually)
        _mint(msg.sender, 10000 * 10**decimals());
    }

    /**
     * @dev Sets the authorized registry contract address allowed to mint reward tokens.
     * @param _registryAddress Address of the DatasetRegistry contract.
     */
    function setRegistryAddress(address _registryAddress) external onlyOwner {
        require(_registryAddress != address(0), "Invalid registry address");
        registryAddress = _registryAddress;
    }

    /**
     * @dev Mints reward tokens to users who register datasets.
     * Can only be called by the contract owner or the authorized registry contract.
     * @param to Address to receive the minted reward.
     * @param amount Amount of tokens to mint (including 18 decimals).
     */
    function mintReward(address to, uint256 amount) external {
        require(msg.sender == owner() || msg.sender == registryAddress, "Only owner or registry can mint");
        _mint(to, amount);
    }
}
