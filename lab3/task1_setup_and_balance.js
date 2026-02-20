/**
 * Лабораторная 3, Задание 1
 * Установка Bitcoin Core, создание кошелька, проверка баланса через CLI/RPC
 *
 * Предварительные шаги (выполнить вручную):
 *   1. Установить Bitcoin Core: https://bitcoin.org/en/download
 *   2. Скопировать bitcoin.conf в ~/.bitcoin/
 *   3. Запустить: bitcoind -testnet -daemon
 *   4. Дождаться синхронизации: bitcoin-cli -testnet getblockchaininfo
 */
const { rpcCall } = require('./rpc_client');

async function main() {
  console.log('=== Bitcoin Core Testnet: Настройка и проверка баланса ===\n');

  try {
    // Информация о блокчейне
    console.log('--- Информация о блокчейне ---');
    const blockchainInfo = await rpcCall('getblockchaininfo');
    console.log('Сеть:', blockchainInfo.chain);
    console.log('Блоков:', blockchainInfo.blocks);
    console.log('Заголовков:', blockchainInfo.headers);
    console.log('Синхронизация:', (blockchainInfo.verificationprogress * 100).toFixed(2) + '%');
    console.log('Pruned:', blockchainInfo.pruned);

    // Информация о сети
    console.log('\n--- Информация о сети ---');
    const networkInfo = await rpcCall('getnetworkinfo');
    console.log('Версия:', networkInfo.version);
    console.log('Подключений:', networkInfo.connections);

    // Создание или загрузка кошелька
    console.log('\n--- Кошелёк ---');
    let walletName = 'lab3wallet';
    try {
      const result = await rpcCall('createwallet', [walletName]);
      console.log('Кошелёк создан:', result.name);
    } catch (e) {
      if (e.message && e.message.includes('already exists')) {
        try {
          await rpcCall('loadwallet', [walletName]);
          console.log('Кошелёк загружен:', walletName);
        } catch (e2) {
          console.log('Кошелёк уже загружен:', walletName);
        }
      } else {
        console.log('Ошибка создания кошелька:', e.message);
      }
    }

    // Получение нового адреса
    console.log('\n--- Адреса ---');
    const address = await rpcCall('getnewaddress', ['lab3', 'bech32']);
    console.log('Новый адрес:', address);

    // Проверка баланса
    const balance = await rpcCall('getbalance');
    console.log('Баланс:', balance, 'BTC');

    const walletInfo = await rpcCall('getwalletinfo');
    console.log('Информация о кошельке:', JSON.stringify(walletInfo, null, 2));

    console.log('\nДля получения тестовых монет отправьте BTC testnet на адрес:', address);
    console.log('CLI команда для проверки баланса: bitcoin-cli -testnet getbalance');

  } catch (error) {
    console.log('Ошибка подключения к Bitcoin Core:', error.message);
    console.log('\n=== ИНСТРУКЦИЯ ===');
    console.log('1. Установите Bitcoin Core: https://bitcoin.org/en/download');
    console.log('2. Скопируйте bitcoin.conf в ~/.bitcoin/:');
    console.log('   cp bitcoin.conf ~/.bitcoin/');
    console.log('3. Запустите: bitcoind -testnet -daemon');
    console.log('4. Дождитесь синхронизации: bitcoin-cli -testnet getblockchaininfo');
    console.log('5. Повторно запустите этот скрипт: node task1_setup_and_balance.js');

    // Демонстрационный вывод
    console.log('\n=== Демонстрационный вывод (как выглядел бы результат) ===');
    console.log(JSON.stringify({
      chain: 'test',
      blocks: 2573000,
      headers: 2573000,
      verificationprogress: 0.9999,
      pruned: true,
      wallet: 'lab3wallet',
      balance: 0.001,
      address: 'tb1qexampleaddress...'
    }, null, 2));
  }
}

main();
