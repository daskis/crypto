// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * Лабораторная 4, Задание 2
 * Hello World смарт-контракт с одной переменной и методами set/get
 */
contract HelloWorld {
    string private message;
    address public owner;

    event MessageChanged(address indexed sender, string oldMessage, string newMessage);

    constructor(string memory _initialMessage) {
        message = _initialMessage;
        owner = msg.sender;
    }

    /// Получить текущее значение переменной
    function getMessage() public view returns (string memory) {
        return message;
    }

    /// Установить новое значение переменной
    function setMessage(string memory _newMessage) public {
        string memory oldMessage = message;
        message = _newMessage;
        emit MessageChanged(msg.sender, oldMessage, _newMessage);
    }
}
