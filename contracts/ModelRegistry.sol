// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract ModelRegistry is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum ValidationStatus {
        Pending,
        InProgress,
        Validated,
        Rejected,
        Disputed
    }

    struct Model {
        uint256 id;
        uint256 timestamp;
        uint256 submissionFee;
        ValidationStatus status;
        address submitter;
        address assignedValidator;
        string ipfsHash;
        string name;
        string description;
    }

    IERC20 public paymentToken;
    address public validationContract;
    uint256 public submissionFee = 10 * 1e18; // 10 tokens
    uint256 public modelCounter;

    mapping(uint256 => Model) public models;
    mapping(address => uint256[]) public userModels;

    // Pending models tracking
    uint256[] public pendingModels;
    mapping(uint256 => uint256) private pendingModelIndex;

    // Events
    event ModelSubmitted(uint256 indexed modelId, address indexed submitter, string ipfsHash, string name);
    event ModelStatusUpdated(uint256 indexed modelId, ValidationStatus status);
    event ValidatorAssigned(uint256 indexed modelId, address indexed validator);

    modifier onlyValidationContract() {
        require(msg.sender == validationContract, "Only validation contract can call this");
        _;
    }

    // --- Admin functions ---
    function setValidationContract(address _validationContract) external onlyOwner {
        validationContract = _validationContract;
    }

    function setPaymentToken(address _paymentToken) external onlyOwner {
        paymentToken = IERC20(_paymentToken);
    }

    function setSubmissionFee(uint256 _submissionFee) external onlyOwner {
        submissionFee = _submissionFee;
    }

    function withdrawFees() external onlyOwner nonReentrant {
        require(address(paymentToken) != address(0), "Payment token not set");
        uint256 balance = paymentToken.balanceOf(address(this));
        paymentToken.safeTransfer(owner(), balance);
    }

    // --- User functions ---
    function submitModel(
        string memory ipfsHash,
        string memory name,
        string memory description
    ) external nonReentrant {
        require(address(paymentToken) != address(0), "Payment token not set");
        paymentToken.safeTransferFrom(msg.sender, address(this), submissionFee);

        require(bytes(ipfsHash).length > 0, "IPFS hash cannot be empty");
        require(bytes(name).length > 0, "Model name cannot be empty");

        modelCounter++;

        models[modelCounter] = Model({
            id: modelCounter,
            timestamp: block.timestamp,
            submissionFee: submissionFee,
            status: ValidationStatus.Pending,
            submitter: msg.sender,
            assignedValidator: address(0),
            ipfsHash: ipfsHash,
            name: name,
            description: description
        });

        userModels[msg.sender].push(modelCounter);

        // Add to pending models
        pendingModels.push(modelCounter);
        pendingModelIndex[modelCounter] = pendingModels.length - 1;

        emit ModelSubmitted(modelCounter, msg.sender, ipfsHash, name);
    }

    // --- Validation functions ---
    function assignValidator(uint256 modelId, address validator) external onlyValidationContract {
        Model storage m = models[modelId];
        require(m.id != 0, "Model does not exist");
        require(m.status == ValidationStatus.Pending, "Model not pending validation");

        m.assignedValidator = validator;
        m.status = ValidationStatus.InProgress;

        _removePendingModel(modelId);

        emit ValidatorAssigned(modelId, validator);
        emit ModelStatusUpdated(modelId, ValidationStatus.InProgress);
    }

    function updateModelStatus(uint256 modelId, ValidationStatus status) external onlyValidationContract {
        Model storage m = models[modelId];
        require(m.id != 0, "Model does not exist");

        // Optional: restrict invalid transitions
        require(
            (m.status == ValidationStatus.Pending && status == ValidationStatus.InProgress) ||
            (m.status == ValidationStatus.InProgress && (status == ValidationStatus.Validated || status == ValidationStatus.Rejected || status == ValidationStatus.Disputed)) ||
            (m.status == ValidationStatus.Rejected && status == ValidationStatus.Pending),
            "Invalid status transition"
        );

        ValidationStatus oldStatus = m.status;
        m.status = status;

        if (status == ValidationStatus.Pending && oldStatus != ValidationStatus.Pending) {
            pendingModels.push(modelId);
            pendingModelIndex[modelId] = pendingModels.length - 1;
        }

        emit ModelStatusUpdated(modelId, status);
    }

    // --- View functions ---
    function getModel(uint256 modelId) external view returns (Model memory) {
        require(models[modelId].id != 0, "Model does not exist");
        return models[modelId];
    }

    function getUserModels(address user) external view returns (uint256[] memory) {
        return userModels[user];
    }

    function getPendingModels() external view returns (uint256[] memory) {
        return pendingModels;
    }

    // --- Internal ---
    function _removePendingModel(uint256 modelId) internal {
        uint256 index = pendingModelIndex[modelId];
        uint256 lastModelId = pendingModels[pendingModels.length - 1];
        pendingModels[index] = lastModelId;
        pendingModelIndex[lastModelId] = index;
        pendingModels.pop();
        delete pendingModelIndex[modelId];
    }
}
