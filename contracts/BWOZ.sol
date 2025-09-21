// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * Bret Woods Ounce (BWOZ)
 * - ERC20 with EIP-2612 Permit
 * - Role-gated mint/burn (Custodian)
 * - Pausable transfers (Pauser)
 * - Proof-of-Reserves anchor (Merkle root + URI)
 * - Non-upgradeable v1 for trust minimization
 * 
 * 1 token = 1 troy ounce (18 decimals for fractional claims)
 */

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Permit} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";

contract BWOZ is ERC20, ERC20Permit, AccessControl, Pausable {
    // --- Roles ---
    bytes32 public constant CUSTODIAN_ROLE = keccak256("CUSTODIAN_ROLE"); // vault ops: mint/burn
    bytes32 public constant PAUSER_ROLE    = keccak256("PAUSER_ROLE");     // emergency pause
    bytes32 public constant ORACLE_ROLE    = keccak256("ORACLE_ROLE");     // updates PoR anchor

    // --- Proof-of-Reserves anchor ---
    bytes32 public reservesRoot;  // Merkle root for current inventory list
    string  public reservesURI;   // e.g., ipfs://CID or https://... manifest with bar list + attestation

    event ReservesRootUpdated(bytes32 indexed oldRoot, bytes32 indexed newRoot, string uri);
    event Minted(address indexed to, uint256 amount, string ref);   // ref = vault receipt / lot id
    event Burned(address indexed from, uint256 amount, string ref); // ref = redemption ticket id

    constructor(address admin)
        ERC20("Bret Woods Ounce", "BWOZ")
        ERC20Permit("Bret Woods Ounce")
    {
        require(admin != address(0), "admin=0");
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(CUSTODIAN_ROLE, admin);
        _grantRole(PAUSER_ROLE, admin);
        _grantRole(ORACLE_ROLE, admin);
    }

    // --- Pausing ---
    function pause() external onlyRole(PAUSER_ROLE) { _pause(); }
    function unpause() external onlyRole(PAUSER_ROLE) { _unpause(); }

    // --- Proof-of-Reserves admin function ---
    function updateReserves(bytes32 newRoot, string calldata newURI)
        external
        onlyRole(ORACLE_ROLE)
    {
        emit ReservesRootUpdated(reservesRoot, newRoot, newURI);
        reservesRoot = newRoot;
        reservesURI  = newURI;
    }

    // --- Mint: only when new physical ounces are allocated in vault ---
    function mint(address to, uint256 amount, string calldata ref)
        external
        onlyRole(CUSTODIAN_ROLE)
        whenNotPaused
    {
        require(to != address(0), "to=0");
        require(amount > 0, "amount=0");
        _mint(to, amount);
        emit Minted(to, amount, ref);
    }

    // --- Burn: called by holder when redeeming ounces physically ---
    function burn(uint256 amount, string calldata ref)
        external
        whenNotPaused
    {
        require(amount > 0, "amount=0");
        _burn(_msgSender(), amount);
        emit Burned(_msgSender(), amount, ref);
    }

    // Gate transfers on pause (mint/burn already guarded)
    function _update(address from, address to, uint256 value)
        internal
        override(ERC20)
        whenNotPaused
    {
        super._update(from, to, value);
    }

    // 18 decimals (default); 1.00 token = 1.00 troy ounce
    function decimals() public pure override returns (uint8) {
        return 18;
    }
}
