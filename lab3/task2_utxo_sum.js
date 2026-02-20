/**
 * Лабораторная 3, Задание 2
 * Вычисление суммы неизрасходованных транзакций (UTXO) адреса через Bitcoin Core JSON RPC API
 */
const { rpcCall } = require('./rpc_client');

async function calculateUtxoSum(address) {
  console.log('=== Сумма UTXO для адреса через Bitcoin Core JSON RPC ===\n');

  try {
    // Получаем список неизрасходованных выходов (UTXO)
    // Параметры: minconf, maxconf, addresses
    const utxos = await rpcCall('listunspent', [0, 9999999, [address]]);

    console.log(`Адрес: ${address}`);
    console.log(`Количество UTXO: ${utxos.length}\n`);

    let totalSum = 0;
    utxos.forEach((utxo, i) => {
      console.log(`UTXO #${i + 1}:`);
      console.log(`  txid: ${utxo.txid}`);
      console.log(`  vout: ${utxo.vout}`);
      console.log(`  amount: ${utxo.amount} BTC`);
      console.log(`  confirmations: ${utxo.confirmations}`);
      console.log(`  scriptPubKey: ${utxo.scriptPubKey}`);
      totalSum += utxo.amount;
    });

    console.log(`\n=== Итого UTXO сумма: ${totalSum.toFixed(8)} BTC ===`);
    console.log(`В сатоши: ${Math.round(totalSum * 1e8)} sat`);

    return { address, utxoCount: utxos.length, totalSum, utxos };

  } catch (error) {
    console.log('Ошибка:', error.message);
    console.log('\nУбедитесь, что Bitcoin Core запущен и адрес принадлежит вашему кошельку.');

    // Демонстрация с fallback через внешний API
    console.log('\n=== Fallback: Через публичный API (Blockstream) ===');
    const axios = require('axios');
    const demoAddress = address || 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx';

    try {
      const resp = await axios.get(`https://blockstream.info/testnet/api/address/${demoAddress}/utxo`);
      const utxos = resp.data;

      console.log(`Адрес: ${demoAddress}`);
      console.log(`Количество UTXO: ${utxos.length}\n`);

      let totalSum = 0;
      utxos.slice(0, 10).forEach((utxo, i) => {
        console.log(`UTXO #${i + 1}: txid=${utxo.txid.substring(0, 16)}... vout=${utxo.vout} value=${utxo.value} sat`);
        totalSum += utxo.value;
      });

      if (utxos.length > 10) {
        utxos.slice(10).forEach(u => totalSum += u.value);
        console.log(`... и ещё ${utxos.length - 10} UTXO`);
      }

      console.log(`\nИтого UTXO сумма: ${totalSum} сатоши (${(totalSum / 1e8).toFixed(8)} BTC)`);
    } catch (e) {
      console.log('Ошибка API:', e.message);
    }
  }
}

// Адрес из аргумента или адрес по умолчанию
const address = process.argv[2] || 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx';
calculateUtxoSum(address);
