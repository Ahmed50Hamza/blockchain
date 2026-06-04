// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./RewardToken.sol";

contract DatasetRegistry {
    struct Dataset {
        string cid;
        string title;
        string description;
        address owner;
        string hash;
    }

    Dataset[] public datasets;
    RewardToken public rewardToken;
    uint256 public constant REWARD_AMOUNT = 10 * 10**18; // 10 DSR tokens (18 decimals)

    event DatasetRegistered(
        uint256 indexed id,
        string cid,
        string title,
        address indexed owner,
        string hash
    );

    constructor(address _rewardTokenAddress) {
        require(_rewardTokenAddress != address(0), "Invalid token address");
        rewardToken = RewardToken(_rewardTokenAddress);
    }

    /**
     * @dev Registers a new dataset in the registry and rewards the owner.
     * @param _cid The IPFS CID of the dataset.
     * @param _title The title of the dataset.
     * @param _description The description of the dataset.
     * @param _hash The SHA-256 hash of the dataset file.
     */
    function registerDataset(
        string memory _cid,
        string memory _title,
        string memory _description,
        string memory _hash
    ) external {
        require(bytes(_cid).length > 0, "IPFS CID cannot be empty");
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_hash).length > 0, "SHA-256 hash cannot be empty");

        datasets.push(Dataset({
            cid: _cid,
            title: _title,
            description: _description,
            owner: msg.sender,
            hash: _hash
        }));

        uint256 newId = datasets.length - 1;
        emit DatasetRegistered(newId, _cid, _title, msg.sender, _hash);

        // Attempt to mint reward tokens to the uploader.
        // It fails gracefully if the registry is not yet authorized in RewardToken.
        try rewardToken.mintReward(msg.sender, REWARD_AMOUNT) {
            // Reward minted successfully
        } catch {
            // Rollback is avoided to allow registration even if token reward minting fails
        }
    }

    /**
     * @dev Returns the total number of datasets registered.
     */
    function getDatasetCount() external view returns (uint256) {
        return datasets.length;
    }

    /**
     * @dev Returns the dataset at the given index.
     */
    function getDataset(uint256 _index) external view returns (
        string memory cid,
        string memory title,
        string memory description,
        address owner,
        string memory hash
    ) {
        require(_index < datasets.length, "Index out of bounds");
        Dataset memory d = datasets[_index];
        return (d.cid, d.title, d.description, d.owner, d.hash);
    }

    /**
     * @dev Returns all datasets in the registry.
     */
    function getAllDatasets() external view returns (Dataset[] memory) {
        return datasets;
    }
}
