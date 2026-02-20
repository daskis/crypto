/**
 * Лабораторная 2, Задание 2 (Бонусное)
 * Генерация 2-of-2 multisig адреса и создание транзакции с двумя подписями
 */
const bitcoin = require('bitcoinjs-lib');
const ecc = require('tiny-secp256k1');
const { ECPairFactory } = require('ecpair');
const axios = require('axios');

const ECPair = ECPairFactory(ecc);
const network = bitcoin.networks.testnet;

function createMultisigAddress() {
  console.log('=== Шаг 1: Генерация 2-of-2 Multisig адреса ===\n');

  const user1 = ECPair.makeRandom({ network });
  const user2 = ECPair.makeRandom({ network });

  console.log('Пользователь 1:');
  console.log('  WIF:', user1.toWIF());
  console.log('  Public Key:', Buffer.from(user1.publicKey).toString('hex'));

  console.log('Пользователь 2:');
  console.log('  WIF:', user2.toWIF());
  console.log('  Public Key:', Buffer.from(user2.publicKey).toString('hex'));

  const pubkeys = [Buffer.from(user1.publicKey), Buffer.from(user2.publicKey)]
    .sort((a, b) => a.compare(b));

  const p2ms = bitcoin.payments.p2ms({ m: 2, pubkeys, network });
  const p2wsh = bitcoin.payments.p2wsh({ redeem: p2ms, network });

  console.log('\n=== Multisig 2-of-2 адрес ===');
  console.log('P2WSH адрес:', p2wsh.address);
  console.log('Witness Script (hex):', Buffer.from(p2ms.output).toString('hex'));

  console.log(`\nBlockchain Explorer: https://blockstream.info/testnet/address/${p2wsh.address}`);
  console.log('Отправьте тестовые BTC на этот адрес для продолжения.\n');

  return { user1, user2, p2ms, p2wsh, pubkeys };
}

async function createMultisigTransaction(multisigData) {
  console.log('=== Шаг 2: Создание транзакции с двумя подписями ===\n');

  const { user1, user2, p2ms, p2wsh } = multisigData;
  const multisigAddress = p2wsh.address;

  let utxos = [];
  try {
    const resp = await axios.get(`https://blockstream.info/testnet/api/address/${multisigAddress}/utxo`);
    utxos = resp.data;
  } catch (e) { /* no utxos */ }

  // Демонстрация с фиктивным UTXO (или реальным, если есть)
  const psbt = new bitcoin.Psbt({ network });
  const dummyTxId = 'b'.repeat(64);
  const inputAmount = 10000n;
  const sendAmount = 5000n;
  const fee = 500n;

  const useReal = utxos.length > 0;
  const txid = useReal ? utxos[0].txid : dummyTxId;
  const vout = useReal ? utxos[0].vout : 0;
  const value = useReal ? BigInt(utxos[0].value) : inputAmount;

  console.log(useReal ? 'Используем реальный UTXO' : 'Демонстрация с фиктивным UTXO');

  psbt.addInput({
    hash: txid,
    index: vout,
    witnessUtxo: {
      script: Uint8Array.from(p2wsh.output),
      value,
    },
    witnessScript: Uint8Array.from(p2ms.output),
  });

  const recipientAddress = 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx';
  const actualSend = useReal ? value / 2n : sendAmount;
  const actualFee = fee;
  const change = value - actualSend - actualFee;

  psbt.addOutput({ address: recipientAddress, value: actualSend });
  if (change > 546n) {
    psbt.addOutput({ address: multisigAddress, value: change });
  }

  console.log('Подписание пользователем 1...');
  psbt.signInput(0, user1);
  console.log('Подписание пользователем 2...');
  psbt.signInput(0, user2);

  psbt.finalizeAllInputs();
  const tx = psbt.extractTransaction();

  console.log('\nTransaction ID:', tx.getId());
  console.log('Transaction Hex:', tx.toHex());
  console.log(`Размер: ${tx.toHex().length / 2} байт`);
  console.log('\nТранзакция подписана обоими участниками (2-of-2 multisig).');

  if (useReal) {
    try {
      const resp = await axios.post('https://blockstream.info/testnet/api/tx', tx.toHex(), {
        headers: { 'Content-Type': 'text/plain' },
      });
      console.log('Транзакция отправлена! TXID:', resp.data);
      console.log(`Explorer: https://blockstream.info/testnet/tx/${resp.data}`);
    } catch (error) {
      console.log('Ошибка отправки:', error.response?.data || error.message);
    }
  } else {
    console.log('(фиктивный UTXO — для реальной отправки пополните multisig адрес)');
  }
}

async function main() {
  const multisigData = createMultisigAddress();
  await createMultisigTransaction(multisigData);
}

main().catch(console.error);
