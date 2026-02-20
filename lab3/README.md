# Лабораторная работа 3 — Bitcoin Core и JSON-RPC API

**Курс:** Blockchain: Tools and Technologies

## Описание

Работа с полной нодой Bitcoin Core: установка, настройка, управление кошельком и создание транзакций через JSON-RPC API.

## Предварительная настройка

### 1. Установка Bitcoin Core

```bash
# Ubuntu/Debian
sudo apt install bitcoind bitcoin-cli

# Или скачать с https://bitcoin.org/en/download
```

### 2. Конфигурация

```bash
mkdir -p ~/.bitcoin
cp bitcoin.conf ~/.bitcoin/
```

Файл `bitcoin.conf` настроен на:
- Testnet сеть
- RPC сервер (порт 18332)
- Prune = 1000 МБ (экономия диска)
- Логин/пароль: `student`/`studentpass123`

### 3. Запуск ноды

```bash
bitcoind -testnet -daemon
# Проверка: bitcoin-cli -testnet getblockchaininfo
```

## Задания

### Задание 1 — Настройка и баланс (`task1_setup_and_balance.js`)

Подключение к Bitcoin Core, создание кошелька, получение адреса и проверка баланса.

**RPC-вызовы:**
- `getblockchaininfo` — информация о сети
- `getnetworkinfo` — версия, подключения
- `createwallet` / `loadwallet` — управление кошельком
- `getnewaddress` — генерация адреса
- `getbalance` — баланс кошелька

### Задание 2 — Сумма UTXO (`task2_utxo_sum.js`)

Вычисление суммы неизрасходованных транзакций (UTXO) для адреса.

**RPC-вызовы:**
- `listunspent` — список UTXO с фильтрацией по адресу

**Fallback:** если Bitcoin Core недоступен, использует Blockstream публичный API.

### Задание 3 — Создание транзакции (`task3_create_transaction.js`)

Полный цикл создания транзакции через JSON-RPC.

**RPC-вызовы:**
1. `listunspent` — выбор UTXO для входа
2. `createrawtransaction` — создание сырой транзакции
3. `signrawtransactionwithwallet` — подписание
4. `decoderawtransaction` — декодирование для проверки
5. `sendrawtransaction` — broadcast в сеть
6. `gettransaction` — получение информации после отправки

### Модуль RPC клиента (`rpc_client.js`)

Общий модуль для JSON-RPC вызовов с настройкой через переменные окружения.

## Запуск

```bash
# Все задания
./run.sh

# С указанием адреса для задания 2
./run.sh tb1q_ваш_адрес

# Отдельные задания
node task1_setup_and_balance.js
node task2_utxo_sum.js [адрес]
node task3_create_transaction.js

# С настройкой RPC
RPC_USER=myuser RPC_PASS=mypass RPC_PORT=18332 node task1_setup_and_balance.js
```

## Переменные окружения

| Переменная | По умолчанию | Описание |
|---|---|---|
| `RPC_USER` | `student` | Логин RPC |
| `RPC_PASS` | `studentpass123` | Пароль RPC |
| `RPC_HOST` | `127.0.0.1` | Хост ноды |
| `RPC_PORT` | `18332` | Порт RPC (testnet) |

## Зависимости

| Пакет | Назначение |
|---|---|
| `axios` | HTTP-запросы (JSON-RPC, fallback API) |

## Полезные ссылки

- Bitcoin Core RPC: https://en.bitcoin.it/wiki/API_reference_(JSON-RPC)
- Developer Reference: https://bitcoin.org/en/developer-reference
