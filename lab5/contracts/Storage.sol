// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * Пример смарт-контракта с переменной и двумя методами (get/set)
 */
contract Storage {
    uint256 private storedValue;

    event ValueChanged(uint256 oldValue, uint256 newValue);

    constructor(uint256 _initialValue) {
        storedValue = _initialValue;
    }

    function get() public view returns (uint256) {
        return storedValue;
    }

    function set(uint256 _value) public {
        uint256 old = storedValue;
        storedValue = _value;
        emit ValueChanged(old, _value);
    }
}
