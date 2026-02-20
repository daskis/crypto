# Лабораторная работа 7 — TON и NFT

**Курс:** Blockchain: Tools and Technologies

## Описание

Работа с блокчейном TON (The Open Network): создание кошелька, разработка и деплой NFT коллекции и токенов по стандарту TEP-62.

## Задания

### Задание 1 — TON кошелёк (`task1_ton_wallet.js`)

Создание кошелька TON в testnet для дальнейшей работы.

**Что делает скрипт:**
- Генерирует мнемоническую фразу (24 слова)
- Создаёт ключевую пару (Ed25519)
- Создаёт кошелёк WalletV4R2 (стандартный кошелёк TON)
- Выводит адреса: testnet non-bounceable, bounceable, raw
- Подключается к TON testnet и проверяет баланс
- Выводит ссылки на TON Explorer

**Для получения тестовых TON:** Telegram бот `@testgiver_ton_bot`

### Задание 2 — NFT коллекция (`task2_nft_collection.js`)

Подготовка данных для деплоя NFT коллекции по стандарту TEP-62.

**Что делает скрипт:**
- Определяет метаданные коллекции (name, description, image)
- Создаёт данные для 3 NFT токенов с атрибутами
- Формирует BOC (Bag of Cells) для каждого NFT Item
- Настраивает Royalty параметры (5%)
- Формирует Mint Body для отправки в коллекцию
- Выводит ссылки на TON Explorer и маркетплейсы

**Структура NFT коллекции:**
- Student NFT #1 — Standard
- Student NFT #2 — Rare
- Student NFT #3 — Legendary

### Задание 3 (бонус) — Деплой в mainnet

**Ручные шаги:**
1. Получить реальные TON
2. Изменить endpoint на mainnet
3. Задеплоить коллекцию
4. Добавить NFT в профиль vk.com

### Задание 4 (бонус) — Soulbound NFT

Soulbound NFT — непередаваемый токен (привязан к адресу навсегда).
Отличие от обычного NFT: метод `transfer` отключён или возвращает ошибку.

## Запуск

```bash
# Все задания
./run.sh

# Отдельные задания
node task1_ton_wallet.js
node task2_nft_collection.js
```

## Структура проекта

```
lab7/
├── task1_ton_wallet.js      # Создание TON кошелька
├── task2_nft_collection.js  # NFT коллекция и токены
└── run.sh                   # Скрипт запуска
```

## Зависимости

| Пакет | Назначение |
|---|---|
| `@ton/ton` | TON SDK — клиент, кошельки, контракты |
| `@ton/core` | Ядро — Cell, Builder, Address |
| `@ton/crypto` | Криптография — мнемоники, Ed25519 |

## Стандарты TON NFT

- **TEP-62** — NFT Standard (коллекция + отдельные токены)
- **TEP-64** — Token Data Standard (метаданные on-chain/off-chain)
- **TEP-66** — NFT Royalty (роялти при перепродаже)

## Полезные ссылки

- TON Docs: https://docs.ton.org/
- TON NFT Standard: https://github.com/ton-blockchain/TEPs/blob/master/text/0062-nft-standard.md
- Tonkeeper: https://tonkeeper.com/
- TON Testnet Explorer: https://testnet.tonscan.org/
- Testnet Faucet: Telegram бот `@testgiver_ton_bot`
- GetGems (NFT маркетплейс): https://getgems.io/
