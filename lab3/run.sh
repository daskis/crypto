#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

echo "============================================"
echo " Лабораторная 3 — Bitcoin Core и JSON-RPC"
echo "============================================"

# --- Установка зависимостей ---
echo ""
echo "[1/5] Установка зависимостей..."
if [ ! -d "node_modules" ]; then
  npm install
else
  echo "  node_modules уже существует, пропуск."
fi

# --- Проверка Bitcoin Core ---
echo ""
echo "[2/5] Проверка Bitcoin Core..."
if command -v bitcoind &>/dev/null; then
  echo "  bitcoind найден: $(bitcoind --version | head -1)"
else
  echo "  bitcoind НЕ найден."
  echo "  Установите Bitcoin Core: https://bitcoin.org/en/download"
  echo "  После установки скопируйте конфиг:"
  echo "    mkdir -p ~/.bitcoin"
  echo "    cp bitcoin.conf ~/.bitcoin/"
  echo "  Запустите: bitcoind -testnet -daemon"
  echo ""
  echo "  Скрипты будут работать с fallback на публичные API."
fi

# --- Задание 1: Настройка и баланс ---
echo ""
echo "[3/5] Задание 1: Подключение к Bitcoin Core, создание кошелька, баланс"
echo "----------------------------------------------------------------------"
echo "  RPC конфиг: RPC_USER=${RPC_USER:-student} RPC_PORT=${RPC_PORT:-18332}"
node task1_setup_and_balance.js

# --- Задание 2: Сумма UTXO ---
echo ""
echo "[4/5] Задание 2: Сумма UTXO адреса через JSON-RPC"
echo "--------------------------------------------------"
ADDRESS="${1:-(адрес кошелька)}"
node task2_utxo_sum.js "$ADDRESS"

# --- Задание 3: Создание транзакции ---
echo ""
echo "[5/5] Задание 3: Создание и broadcast транзакции через JSON-RPC"
echo "---------------------------------------------------------------"
node task3_create_transaction.js

echo ""
echo "============================================"
echo " Лабораторная 3 завершена"
echo "============================================"
