/**
 * Лабораторная 1, Задание 3
 * Получение баланса Bitcoin-адреса через публичный API (JSON)
 */
const axios = require('axios');

// Примеры известных testnet адресов для демонстрации
const DEMO_ADDRESSES = [
  'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx',  // Bech32 testnet
  'mipcBbFg9gMiCh81Kj8tqqdgoZub1ZJRfn',            // Legacy testnet
];

async function getBalanceBlockCypher(address) {
  console.log(`\n=== BlockCypher API: Баланс адреса ${address} ===`);
  try {
    const url = `https://api.blockcypher.com/v1/btc/test3/addrs/${address}/balance`;
    console.log('URL запроса:', url);
    const resp = await axios.get(url);
    console.log('\nОтвет (JSON):');
    console.log(JSON.stringify(resp.data, null, 2));
    return resp.data;
  } catch (error) {
    console.log('Ошибка:', error.response?.data?.error || error.message);
    return null;
  }
}

async function getAddressInfo(address) {
  console.log(`\n=== BlockCypher API: Полная информация об адресе ${address} ===`);
  try {
    const url = `https://api.blockcypher.com/v1/btc/test3/addrs/${address}`;
    console.log('URL запроса:', url);
    const resp = await axios.get(url);
    console.log('\nОтвет (JSON):');
    console.log(JSON.stringify(resp.data, null, 2));
    return resp.data;
  } catch (error) {
    console.log('Ошибка:', error.response?.data?.error || error.message);
    return null;
  }
}

async function getBalanceBlockstream(address) {
  console.log(`\n=== Blockstream API: Баланс адреса ${address} ===`);
  try {
    const url = `https://blockstream.info/testnet/api/address/${address}`;
    console.log('URL запроса:', url);
    const resp = await axios.get(url);
    console.log('\nОтвет (JSON):');
    console.log(JSON.stringify(resp.data, null, 2));

    const stats = resp.data.chain_stats;
    const balanceBTC = (stats.funded_txo_sum - stats.spent_txo_sum) / 1e8;
    console.log(`\nИтоговый баланс: ${balanceBTC} BTC`);
    return resp.data;
  } catch (error) {
    console.log('Ошибка:', error.response?.data || error.message);
    return null;
  }
}

async function main() {
  // Можно передать адрес через аргумент командной строки
  const address = process.argv[2] || DEMO_ADDRESSES[0];

  console.log('=== Программа получения баланса Bitcoin-адреса ===');
  console.log('Адрес:', address);

  // Запрашиваем баланс через два разных API
  await getBalanceBlockCypher(address);
  await getBalanceBlockstream(address);
  await getAddressInfo(address);
}

main().catch(console.error);
