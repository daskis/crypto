#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

echo "========================================================"
echo " Лабораторная 4 — Ethereum Hello World (Hardhat + Solidity)"
echo "========================================================"

# --- Установка зависимостей ---
echo ""
echo "[1/4] Установка зависимостей..."
if [ ! -d "node_modules" ]; then
  npm install
else
  echo "  node_modules уже существует, пропуск."
fi

# --- Компиляция контрактов ---
echo ""
echo "[2/4] Компиляция Solidity контракта..."
echo "--------------------------------------"
npx hardhat compile

# --- Запуск тестов ---
echo ""
echo "[3/4] Запуск тестов..."
echo "---------------------"
npx hardhat test

# --- Деплой и вызов методов ---
echo ""
echo "[4/4] Деплой контракта и вызов методов (локальная сеть Hardhat)..."
echo "-----------------------------------------------------------------"
npx hardhat run scripts/deploy.js

echo ""
echo "========================================================"
echo " Лабораторная 4 завершена"
echo "========================================================"
echo ""
echo "Для деплоя в testnet Sepolia:"
echo "  PRIVATE_KEY=0x... SEPOLIA_RPC_URL=https://... npx hardhat run scripts/deploy.js --network sepolia"
