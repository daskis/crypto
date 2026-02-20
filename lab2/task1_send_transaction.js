/**
 * Лабораторная 2, Задание 1
 * Формирование, подписание и отправка Bitcoin testnet транзакции
 */
const bitcoin = require('bitcoinjs-lib');
const ecc = require('tiny-secp256k1');
const { ECPairFactory } = require('ecpair');
const axios = require('axios');

const ECPair = ECPairFactory(ecc);
const network = bitcoin.networks.testnet;

// === НАСТРОЙКИ ===
const SENDER_WIF = process.env.SENDER_WIF || 'cMpQNtVrvRQR4x63mTTZytmJmUJwcP545JUz1TscPaxMfvxzXGPE';
const RECIPIENT_ADDRESS = process.env.RECIPIENT_ADDRESS || 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx';
const AMOUNT_SATOSHI = 1000n;
const FEE_SATOSHI = 300n;

async function getUtxos(address) {
  console.log(`Получение UTXO для адреса: ${address}`);
  const url = `https://blockstream.info/testnet/api/address/${address}/utxo`;
  const resp = await axios.get(url);
  console.log(`Найдено UTXO: ${resp.data.length}`);
  return resp.data;
}

async function broadcastTransaction(txHex) {
  console.log('\nОтправка транзакции в сеть...');
  const url = 'https://blockstream.info/testnet/api/tx';
  const resp = await axios.post(url, txHex, { headers: { 'Content-Type': 'text/plain' } });
  return resp.data;
}

function getP2wpkhScript(keyPair) {
  return bitcoin.payments.p2wpkh({ pubkey: Buffer.from(keyPair.publicKey), network }).output;
}

async function createAndSendTransaction() {
  console.log('=== Создание и отправка Bitcoin Testnet транзакции ===\n');

  const keyPair = ECPair.fromWIF(SENDER_WIF, network);
  const { address: senderAddress } = bitcoin.payments.p2wpkh({
    pubkey: Buffer.from(keyPair.publicKey),
    network,
  });
  console.log('Адрес отправителя:', senderAddress);
  console.log('Адрес получателя:', RECIPIENT_ADDRESS);
  console.log(`Сумма: ${AMOUNT_SATOSHI} сатоши, Комиссия: ${FEE_SATOSHI} сатоши\n`);

  const utxos = await getUtxos(senderAddress);
  if (utxos.length === 0) {
    console.log('Нет UTXO! Отправьте тестовые BTC на адрес:', senderAddress);
    console.log('Faucet: https://coinfaucet.eu/en/btc-testnet/');
    console.log('\n--- Демонстрация создания транзакции (без отправки) ---\n');
    demonstrateTransaction(keyPair, senderAddress);
    return;
  }

  let totalInput = 0n;
  const selectedUtxos = [];
  for (const utxo of utxos) {
    selectedUtxos.push(utxo);
    totalInput += BigInt(utxo.value);
    if (totalInput >= AMOUNT_SATOSHI + FEE_SATOSHI) break;
  }

  if (totalInput < AMOUNT_SATOSHI + FEE_SATOSHI) {
    console.log(`Недостаточно средств! Баланс: ${totalInput} сат`);
    return;
  }

  const change = totalInput - AMOUNT_SATOSHI - FEE_SATOSHI;
  console.log(`Вход: ${totalInput} сат, Сдача: ${change} сат\n`);

  const psbt = new bitcoin.Psbt({ network });
  const script = Uint8Array.from(getP2wpkhScript(keyPair));

  for (const utxo of selectedUtxos) {
    psbt.addInput({
      hash: utxo.txid,
      index: utxo.vout,
      witnessUtxo: { script, value: BigInt(utxo.value) },
    });
  }

  psbt.addOutput({ address: RECIPIENT_ADDRESS, value: AMOUNT_SATOSHI });
  if (change > 546n) {
    psbt.addOutput({ address: senderAddress, value: change });
  }

  for (let i = 0; i < selectedUtxos.length; i++) {
    psbt.signInput(i, keyPair);
  }

  psbt.finalizeAllInputs();
  const tx = psbt.extractTransaction();
  const txHex = tx.toHex();

  console.log('Transaction ID:', tx.getId());
  console.log('Transaction Hex:', txHex);
  console.log(`Размер: ${txHex.length / 2} байт`);

  try {
    const broadcastTxId = await broadcastTransaction(txHex);
    console.log('\nТранзакция отправлена! TXID:', broadcastTxId);
    console.log(`Blockchain Explorer: https://blockstream.info/testnet/tx/${broadcastTxId}`);
  } catch (error) {
    console.log('\nОшибка отправки:', error.response?.data || error.message);
    console.log('Для ручной отправки: https://blockstream.info/testnet/tx/push');
  }
}

function demonstrateTransaction(keyPair, senderAddress) {
  const psbt = new bitcoin.Psbt({ network });
  const dummyTxId = 'a'.repeat(64);
  const inputValue = 10000n;
  const script = Uint8Array.from(getP2wpkhScript(keyPair));

  psbt.addInput({
    hash: dummyTxId,
    index: 0,
    witnessUtxo: { script, value: inputValue },
  });

  psbt.addOutput({ address: RECIPIENT_ADDRESS, value: AMOUNT_SATOSHI });
  psbt.addOutput({ address: senderAddress, value: inputValue - AMOUNT_SATOSHI - FEE_SATOSHI });

  psbt.signInput(0, keyPair);
  psbt.finalizeAllInputs();

  const tx = psbt.extractTransaction();
  console.log('Демо Transaction ID:', tx.getId());
  console.log('Демо Transaction Hex:', tx.toHex());
  console.log(`Размер: ${tx.toHex().length / 2} байт`);
  console.log('\nЭто демо-транзакция (фиктивный UTXO, не может быть отправлена в сеть).');
}

createAndSendTransaction().catch(console.error);
