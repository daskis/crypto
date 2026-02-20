/**
 * Лабораторная 7, Задание 1
 * Создание TON кошелька в тестовой сети, получение баланса
 */
const { mnemonicNew, mnemonicToPrivateKey } = require('@ton/crypto');
const { WalletContractV4, TonClient } = require('@ton/ton');

async function main() {
  console.log('=== TON: Создание кошелька в тестовой сети ===\n');

  // Генерация мнемонической фразы (24 слова)
  const mnemonic = await mnemonicNew();
  console.log('Мнемоническая фраза (СОХРАНИТЕ!):');
  console.log(mnemonic.join(' '));

  // Получение ключевой пары из мнемоники
  const keyPair = await mnemonicToPrivateKey(mnemonic);
  console.log('\nPublic Key:', Buffer.from(keyPair.publicKey).toString('hex'));
  console.log('Secret Key:', Buffer.from(keyPair.secretKey).toString('hex').substring(0, 32) + '...');

  // Создание кошелька V4R2
  const wallet = WalletContractV4.create({
    publicKey: keyPair.publicKey,
    workchain: 0,
  });

  const walletAddress = wallet.address.toString({ testOnly: true, bounceable: false });
  console.log('\nАдрес кошелька (testnet):', walletAddress);
  console.log('Адрес (bounceable):', wallet.address.toString({ testOnly: true, bounceable: true }));
  console.log('Raw адрес:', wallet.address.toRawString());

  // Подключение к testnet
  console.log('\n--- Подключение к TON testnet ---');
  const client = new TonClient({
    endpoint: 'https://testnet.toncenter.com/api/v2/jsonRPC',
  });

  try {
    const balance = await client.getBalance(wallet.address);
    console.log('Баланс:', balance.toString(), 'нанотон');
    console.log('Баланс:', (Number(balance) / 1e9).toFixed(4), 'TON');
  } catch (e) {
    console.log('Баланс: 0 TON (новый кошелёк)');
  }

  console.log('\n=== Получите тестовые TON ===');
  console.log('Telegram бот: @testgiver_ton_bot');
  console.log('Отправьте боту адрес:', walletAddress);
  console.log('\n=== TON Explorer ===');
  console.log(`https://testnet.tonscan.org/address/${walletAddress}`);
  console.log(`https://testnet.tonviewer.com/${walletAddress}`);
}

main().catch(console.error);
