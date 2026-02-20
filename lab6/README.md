# Лабораторная работа 6 — ERC20-токен

**Курс:** Blockchain: Tools and Technologies

## Описание

Создание собственного ERC20-токена, деплой на dev-ноду Ethereum, перевод токенов между адресами, проверка балансов и работа с `approve`/`transferFrom`.

## Задания

### Задание 1 — Создание и деплой ERC20 (`contracts/MyToken.sol`)

Полная реализация стандарта ERC20 без внешних зависимостей.

**Контракт StudentToken (STK) включает:**
- `name`, `symbol`, `decimals`, `totalSupply` — метаданные
- `balanceOf(address)` — баланс адреса
- `transfer(address, uint256)` — прямой перевод
- `approve(address, uint256)` — разрешение на списание
- `allowance(address, address)` — проверка разрешения
- `transferFrom(address, address, uint256)` — перевод от имени
- `event Transfer`, `event Approval` — события

**Параметры токена при деплое:**
- Название: `StudentToken`
- Символ: `STK`
- Decimals: `18`
- Начальная эмиссия: `1,000,000 STK` (все на счёт создателя)

### Задание 2 — Перевод токенов (`task1_deploy_token.js`)

**Что делает скрипт:**
1. Компилирует контракт через solc
2. Деплоит на Ganache dev-ноду
3. Выводит метаданные токена
4. Переводит 1000 STK от владельца к получателю через `transfer()`
5. Проверяет балансы обоих адресов
6. Демонстрирует `approve()` + `transferFrom()`:
   - Владелец одобряет 500 STK
   - Получатель забирает 200 STK через `transferFrom`
7. Выводит итоговые балансы

### Задание 3 — Metamask интеграция

**Ручные шаги:**
1. Подключить Metamask к локальной ноде (localhost:8545) или testnet
2. Импортировать токен по адресу контракта (символ STK, decimals 18)
3. Проверить баланс в кошельке

### Задание 4 — Деплой в testnet

**Ручные шаги:**
1. Изменить провайдер на Sepolia/Goerli RPC URL
2. Использовать приватный ключ с тестовым ETH
3. Задеплоить, попросить одногруппника добавить токен

## Запуск

```bash
# Всё сразу
./run.sh

# Только скрипт
node task1_deploy_token.js
```

## Структура проекта

```
lab6/
├── contracts/
│   └── MyToken.sol          # ERC20 контракт
├── task1_deploy_token.js    # Деплой + переводы + проверка
└── run.sh                   # Скрипт запуска
```

## Зависимости

| Пакет | Назначение |
|---|---|
| `web3` | Web3.js — взаимодействие с Ethereum |
| `solc` (0.8.24) | Компилятор Solidity |
| `ganache` | Встроенная dev Ethereum-нода |

## Стандарт ERC20

Реализованные методы по стандарту [EIP-20](https://eips.ethereum.org/EIPS/eip-20):

| Метод | Тип | Описание |
|---|---|---|
| `totalSupply()` | view | Общая эмиссия |
| `balanceOf(address)` | view | Баланс адреса |
| `transfer(to, value)` | tx | Прямой перевод |
| `approve(spender, value)` | tx | Разрешение на списание |
| `allowance(owner, spender)` | view | Текущее разрешение |
| `transferFrom(from, to, value)` | tx | Перевод от имени |
