/**
 * Лабораторная 1, Задание 1
 * Создание Bitcoin testnet кошелька и получение монет из faucet
 */
const bitcoin = require('bitcoinjs-lib');
const ecc = require('tiny-secp256k1');
const { ECPairFactory } = require('ecpair');
const { BIP32Factory } = require('bip32');
const bip39 = require('bip39');
const axios = require('axios');

const ECPair = ECPairFactory(ecc);
const bip32 = BIP32Factory(ecc);
const network = bitcoin.networks.testnet;

async function createWallet() {
  console.log('=== Создание Bitcoin Testnet Кошелька ===\n');

  // Генерация мнемонической фразы
  const mnemonic = bip39.generateMnemonic();
  console.log('Мнемоническая фраза (СОХРАНИТЕ!):', mnemonic);

  // Получение seed из мнемоники
  const seed = bip39.mnemonicToSeedSync(mnemonic);
  const root = bip32.fromSeed(seed, network);

  // Деривация ключа по BIP44 path для testnet: m/44'/1'/0'/0/0
  const path = "m/44'/1'/0'/0/0";
  const child = root.derivePath(path);
  const keyPair = ECPair.fromPrivateKey(child.privateKey, { network });

  // P2PKH адрес (Legacy)
  const { address: legacyAddress } = bitcoin.payments.p2pkh({
    pubkey: Buffer.from(keyPair.publicKey),
    network,
  });

  // P2WPKH адрес (SegWit / Bech32)
  const { address: segwitAddress } = bitcoin.payments.p2wpkh({
    pubkey: Buffer.from(keyPair.publicKey),
    network,
  });

  console.log('\nDerivation Path:', path);
  console.log('Private Key (WIF):', keyPair.toWIF());
  console.log('Public Key (hex):', Buffer.from(keyPair.publicKey).toString('hex'));
  console.log('Legacy адрес (P2PKH):', legacyAddress);
  console.log('SegWit адрес (P2WPKH):', segwitAddress);

  // Проверка баланса через BlockCypher API (testnet3)
  console.log('\n=== Проверка баланса ===');
  try {
    const resp = await axios.get(`https://api.blockcypher.com/v1/btc/test3/addrs/${legacyAddress}/balance`);
    console.log('Баланс (Legacy):', JSON.stringify(resp.data, null, 2));
  } catch (e) {
    console.log('Баланс пока 0 (адрес новый). Получите тестовые монеты из faucet:');
    console.log('  https://coinfaucet.eu/en/btc-testnet/');
    console.log('  https://bitcoinfaucet.uo1.net/');
    console.log('  https://testnet-faucet.mempool.co/');
  }

  console.log('\n=== Информация для Blockchain Explorer ===');
  console.log('Откройте в браузере для просмотра транзакций:');
  console.log(`  https://blockstream.info/testnet/address/${legacyAddress}`);
  console.log(`  https://blockstream.info/testnet/address/${segwitAddress}`);
  console.log(`  https://mempool.space/testnet/address/${legacyAddress}`);

  return { mnemonic, legacyAddress, segwitAddress, wif: keyPair.toWIF() };
}

createWallet().catch(console.error);
