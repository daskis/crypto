# Лабораторная работа 5 — Ethereum-нода, Web3 и solc

**Курс:** Blockchain: Tools and Technologies

## Описание

Работа с Ethereum-нодой в dev-режиме через Web3.js: переводы ETH, подписание транзакций приватным ключом, компиляция смарт-контрактов с помощью solc и программное взаимодействие с контрактом.

Вместо Geth используется Ganache (встроенная dev-нода) — функциональность идентична.

## Задания

### Задание 1 — Перевод Ether (`task1_transfer_ether.js`)

Базовый перевод ETH между двумя адресами с получением информации о транзакции и блоке.

**Что делает скрипт:**
- Запускает Ganache dev-ноду (10 аккаунтов по 1000 ETH)
- Переводит 1 ETH от Адрес 1 к Адрес 2
- Выводит детали транзакции: hash, газ, статус
- Выводит информацию о блоке: номер, hash, timestamp, miner
- Показывает балансы до и после

### Задание 2 — Подписание приватным ключом (`task2_sign_send_tx.js`)

Создание, подписание и отправка транзакции через `web3.eth.accounts.signTransaction`.

**Что делает скрипт:**
- Создаёт объект транзакции (from, to, value, gas, gasPrice, nonce)
- Подписывает приватным ключом → получает V, R, S компоненты
- Отправляет подписанную транзакцию через `sendSignedTransaction`
- Показывает raw transaction hex и receipt

### Задание 3 — Компиляция и деплой контракта (`task3_compile_deploy_contract.js`)

Полный цикл: компиляция solc → деплой → вызов get → подписанная транзакция set → проверка.

**Что делает скрипт:**
1. Компилирует `contracts/Storage.sol` с помощью `solc` (Solidity compiler)
2. Выводит ABI и bytecode
3. Деплоит контракт через `web3.eth.Contract.deploy()`
4. Вызывает `get()` через `.call()` (чтение, без газа)
5. Формирует ABI-encoded data для `set(100)`
6. Подписывает транзакцию приватным ключом
7. Отправляет через `sendSignedTransaction`
8. Проверяет новое значение через `get()`

### Смарт-контракт Storage (`contracts/Storage.sol`)

```solidity
contract Storage {
    uint256 private storedValue;
    function get() public view returns (uint256);
    function set(uint256 _value) public;
}
```

## Запуск

```bash
# Все задания
./run.sh

# Отдельные задания
node task1_transfer_ether.js
node task2_sign_send_tx.js
node task3_compile_deploy_contract.js
```

## Структура проекта

```
lab5/
├── contracts/
│   └── Storage.sol                  # Solidity контракт (get/set)
├── task1_transfer_ether.js          # Перевод ETH
├── task2_sign_send_tx.js            # Подписание транзакции
├── task3_compile_deploy_contract.js # Компиляция + деплой + взаимодействие
└── run.sh                           # Скрипт запуска
```

## Зависимости

| Пакет | Назначение |
|---|---|
| `web3` | Web3.js — взаимодействие с Ethereum |
| `solc` (0.8.24) | Компилятор Solidity |
| `ganache` | Встроенная dev Ethereum-нода |
