# Лабораторная работа 4 — Ethereum, Metamask и Remix IDE

**Курс:** Blockchain: Tools and Technologies

## Описание

Разработка первого смарт-контракта на Solidity, деплой в тестовую сеть Ethereum, вызов методов контракта. Используется Hardhat как локальная среда разработки (аналог Remix IDE).

## Задания

### Задание 1 — Metamask и тестовый Ether

**Ручные шаги:**
1. Установить Metamask: https://metamask.io/
2. Переключиться на Sepolia testnet
3. Получить тестовый ETH: https://sepoliafaucet.com/
4. Обменяться ETH с одногруппником

### Задание 2 — Hello World смарт-контракт (`contracts/HelloWorld.sol`)

Смарт-контракт с одной строковой переменной и методами `getMessage()` / `setMessage()`.

**Контракт включает:**
- `string private message` — хранимая переменная
- `address public owner` — адрес создателя
- `getMessage()` — чтение (view, без газа)
- `setMessage(string)` — запись (транзакция, тратит газ)
- `event MessageChanged` — событие при изменении

### Задание 3 — Тестирование методов (`test/HelloWorld.test.js`)

5 тестов:
1. Возврат начального сообщения
2. Установка владельца
3. Обновление сообщения
4. Эмиссия события `MessageChanged`
5. Доступ для любого пользователя

### Скрипт деплоя (`scripts/deploy.js`)

- Деплоит контракт в локальную сеть Hardhat
- Вызывает `getMessage()` и `setMessage()` несколько раз
- Выводит информацию о транзакциях (hash, газ, блок)
- Показывает эмитированные события

## Запуск

```bash
# Всё сразу: компиляция → тесты → деплой
./run.sh

# Отдельные шаги
npx hardhat compile                     # компиляция
npx hardhat test                        # тесты
npx hardhat run scripts/deploy.js       # деплой (локально)

# Деплой в Sepolia testnet
PRIVATE_KEY=0x... SEPOLIA_RPC_URL=https://rpc.sepolia.org \
  npx hardhat run scripts/deploy.js --network sepolia
```

## Структура проекта

```
lab4/
├── contracts/
│   └── HelloWorld.sol       # Solidity контракт
├── scripts/
│   └── deploy.js            # Скрипт деплоя
├── test/
│   └── HelloWorld.test.js   # Тесты (Chai + Hardhat)
├── hardhat.config.js        # Конфигурация Hardhat
└── run.sh                   # Скрипт запуска
```

## Зависимости

| Пакет | Назначение |
|---|---|
| `hardhat` (v2) | Среда разработки Ethereum |
| `@nomicfoundation/hardhat-toolbox` | Ethers.js, Chai, Solidity coverage |
| `ethers` | Взаимодействие с Ethereum |

## Полезные ссылки

- Remix IDE: https://remix.ethereum.org/
- Solidity Docs: https://docs.soliditylang.org/
- Hardhat Docs: https://hardhat.org/docs
- Sepolia Explorer: https://sepolia.etherscan.io/
