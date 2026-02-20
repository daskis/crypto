# Лабораторная работа 1 — Bitcoin-кошелёк и API

**Курс:** Blockchain: Tools and Technologies

## Описание

Знакомство с Bitcoin: создание кошельков, работа с Blockchain Explorer и получение данных через публичные API.

## Задания

### Задание 1 — Создание Bitcoin-кошелька (`task1_create_wallet.js`)

Создание Bitcoin testnet кошелька программным способом (аналог Copay).

**Что делает скрипт:**
- Генерирует мнемоническую фразу (BIP39, 12 слов)
- Выводит приватный ключ (WIF), публичный ключ
- Создаёт два типа адресов: Legacy (P2PKH) и SegWit (P2WPKH)
- Проверяет баланс через BlockCypher API
- Выводит ссылки на Blockchain Explorer

**Используемый путь деривации:** `m/44'/1'/0'/0/0` (BIP44, testnet)

### Задание 2 — Multisig кошелёк (`task2_multisig_wallet.js`)

Создание мультиподписного (multisignature) кошелька 2-of-3.

**Что делает скрипт:**
- Генерирует 3 ключевые пары (имитация 3 участников)
- Сортирует публичные ключи по BIP67
- Создаёт P2SH multisig адрес (2-of-3)
- Создаёт P2WSH (SegWit) multisig адрес
- Выводит Redeem Script

### Задание 3 — Получение баланса через API (`task3_get_balance.js`)

Программа для получения баланса Bitcoin-адреса в формате JSON через публичные веб-сервисы.

**Что делает скрипт:**
- Запрашивает баланс через BlockCypher API (`/v1/btc/test3/addrs/{addr}/balance`)
- Запрашивает баланс через Blockstream API (`/testnet/api/address/{addr}`)
- Выводит полную информацию об адресе (UTXO, транзакции)

**Принимает аргумент:** адрес Bitcoin (по умолчанию — известный testnet адрес)

## Запуск

```bash
# Все задания сразу
./run.sh

# С указанием адреса для задания 3
./run.sh tb1q_ваш_адрес

# Отдельные задания
node task1_create_wallet.js
node task2_multisig_wallet.js
node task3_get_balance.js [адрес]
```

## Зависимости

| Пакет | Назначение |
|---|---|
| `bitcoinjs-lib` | Работа с Bitcoin транзакциями и адресами |
| `ecpair` | Генерация ключевых пар |
| `tiny-secp256k1` | Эллиптическая криптография secp256k1 |
| `bip32` | HD-кошельки (иерархическая детерминированная деривация) |
| `bip39` | Мнемонические фразы |
| `axios` | HTTP-запросы к API |

## Полезные ссылки

- Blockchain Explorer: https://blockstream.info/testnet/
- Mempool Explorer: https://mempool.space/testnet/
- BlockCypher API: https://www.blockcypher.com/dev/bitcoin/
- Testnet Faucet: https://coinfaucet.eu/en/btc-testnet/
