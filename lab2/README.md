# Лабораторная работа 2 — Bitcoin-транзакции программно

**Курс:** Blockchain: Tools and Technologies

## Описание

Программное формирование, подписание и отправка Bitcoin-транзакций в тестовой сети. Работа с PSBT (Partially Signed Bitcoin Transactions) и мультиподписными транзакциями.

## Задания

### Задание 1 — Отправка транзакции (`task1_send_transaction.js`)

Формирование транзакции отправки BTC из кошелька получателю.

**Что делает скрипт:**
- Получает UTXO отправителя через Blockstream API
- Создаёт PSBT (Partially Signed Bitcoin Transaction)
- Добавляет входы (UTXO) и выходы (получатель + сдача)
- Подписывает транзакцию приватным ключом
- Отправляет (broadcast) через Blockstream API
- Если UTXO нет — создаёт демо-транзакцию для демонстрации

**Настройка через переменные окружения:**
```bash
SENDER_WIF=cXXX...         # приватный ключ (WIF testnet)
RECIPIENT_ADDRESS=tb1q...  # адрес получателя
```

### Задание 2 (бонусное) — Multisig транзакция (`task2_multisig_transaction.js`)

Генерация 2-of-2 мультиподписного адреса и создание транзакции с двумя подписями.

**Что делает скрипт:**
- Генерирует 2 ключевые пары (два участника)
- Создаёт P2WSH multisig адрес (2-of-2)
- Формирует транзакцию с двумя выходами
- Подписывает обоими участниками
- Демонстрирует процесс двойной подписи

## Запуск

```bash
# Все задания
./run.sh

# Отдельные задания
node task1_send_transaction.js
node task2_multisig_transaction.js

# С настройкой ключей
SENDER_WIF=cXXX RECIPIENT_ADDRESS=tb1qXXX node task1_send_transaction.js
```

## Зависимости

| Пакет | Назначение |
|---|---|
| `bitcoinjs-lib` | PSBT, построение транзакций |
| `ecpair` | Ключевые пары, подписание |
| `tiny-secp256k1` | Криптография secp256k1 |
| `axios` | HTTP-запросы (UTXO, broadcast) |

## Важно

Для реальной отправки транзакций кошелёк должен иметь баланс в testnet.
Получите тестовые BTC: https://coinfaucet.eu/en/btc-testnet/
