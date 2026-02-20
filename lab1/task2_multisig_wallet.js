/**
 * Лабораторная 1, Задание 2
 * Создание мультиподписного (multisignature) Bitcoin-кошелька (2-of-3)
 */
const bitcoin = require('bitcoinjs-lib');
const ecc = require('tiny-secp256k1');
const { ECPairFactory } = require('ecpair');

const ECPair = ECPairFactory(ecc);
const network = bitcoin.networks.testnet;

function createMultisigWallet() {
  console.log('=== Создание Multisig (2-of-3) Bitcoin Testnet Кошелька ===\n');

  // Генерация 3 ключевых пар (имитируем 3 участников)
  const keyPairs = [];
  for (let i = 0; i < 3; i++) {
    const kp = ECPair.makeRandom({ network });
    keyPairs.push(kp);
    console.log(`Участник ${i + 1}:`);
    console.log(`  Private Key (WIF): ${kp.toWIF()}`);
    console.log(`  Public Key (hex):  ${Buffer.from(kp.publicKey).toString('hex')}`);
  }

  // Сортируем публичные ключи (требование BIP67)
  const pubkeys = keyPairs
    .map(kp => Buffer.from(kp.publicKey))
    .sort((a, b) => a.compare(b));

  console.log('\nОтсортированные публичные ключи:');
  pubkeys.forEach((pk, i) => console.log(`  ${i + 1}: ${pk.toString('hex')}`));

  // Создание P2SH multisig адреса (2-of-3)
  const p2ms = bitcoin.payments.p2ms({
    m: 2,
    pubkeys,
    network,
  });

  const p2sh = bitcoin.payments.p2sh({
    redeem: p2ms,
    network,
  });

  console.log('\n=== Multisig адрес ===');
  console.log('Тип: 2-of-3 P2SH');
  console.log('Адрес:', p2sh.address);
  console.log('Redeem Script (hex):', p2sh.redeem.output.toString('hex'));

  // P2WSH (SegWit) multisig
  const p2wsh = bitcoin.payments.p2wsh({
    redeem: p2ms,
    network,
  });

  console.log('\nSegWit Multisig (P2WSH):');
  console.log('Адрес:', p2wsh.address);

  console.log('\n=== Информация для Blockchain Explorer ===');
  console.log(`Откройте: https://blockstream.info/testnet/address/${p2sh.address}`);
  console.log(`Или:      https://mempool.space/testnet/address/${p2sh.address}`);

  console.log('\nДля получения тестовых монет отправьте BTC testnet на адрес:', p2sh.address);
  console.log('Faucet: https://coinfaucet.eu/en/btc-testnet/');

  return {
    address: p2sh.address,
    redeemScript: p2sh.redeem.output.toString('hex'),
    keyPairs: keyPairs.map(kp => kp.toWIF()),
    pubkeys: pubkeys.map(pk => pk.toString('hex')),
  };
}

createMultisigWallet();
