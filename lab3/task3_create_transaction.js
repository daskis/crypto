/**
 * Лабораторная 3, Задание 3
 * Создание и отправка (broadcast) транзакции через Bitcoin Core JSON RPC API
 */
const { rpcCall } = require('./rpc_client');

async function createAndBroadcastTransaction() {
  console.log('=== Создание и broadcast транзакции через Bitcoin Core JSON RPC ===\n');

  try {
    // Шаг 1: Получить адрес для отправки
    const recipientAddress = await rpcCall('getnewaddress', ['recipient', 'bech32']);
    console.log('Адрес получателя:', recipientAddress);

    // Шаг 2: Проверить баланс
    const balance = await rpcCall('getbalance');
    console.log('Текущий баланс:', balance, 'BTC');

    if (balance <= 0) {
      console.log('\nНедостаточно средств. Получите тестовые BTC из faucet.');
      return;
    }

    // Шаг 3: Получить UTXO
    const utxos = await rpcCall('listunspent', [1]);
    if (utxos.length === 0) {
      console.log('Нет подтверждённых UTXO');
      return;
    }

    console.log(`\nДоступно UTXO: ${utxos.length}`);
    const utxo = utxos[0];
    console.log(`Используем UTXO: txid=${utxo.txid}, vout=${utxo.vout}, amount=${utxo.amount} BTC`);

    // Шаг 4: Создать raw транзакцию
    const sendAmount = Math.min(0.0001, utxo.amount * 0.5);
    const fee = 0.00001;
    const changeAmount = +(utxo.amount - sendAmount - fee).toFixed(8);

    const changeAddress = await rpcCall('getnewaddress', ['change', 'bech32']);

    console.log(`\nОтправляем: ${sendAmount} BTC`);
    console.log(`Комиссия: ${fee} BTC`);
    console.log(`Сдача: ${changeAmount} BTC`);

    // createrawtransaction
    const inputs = [{ txid: utxo.txid, vout: utxo.vout }];
    const outputs = {};
    outputs[recipientAddress] = sendAmount;
    if (changeAmount > 0.00000546) {
      outputs[changeAddress] = changeAmount;
    }

    const rawTx = await rpcCall('createrawtransaction', [inputs, outputs]);
    console.log('\nRaw Transaction (hex):', rawTx.substring(0, 80) + '...');

    // Шаг 5: Подписать транзакцию
    const signedResult = await rpcCall('signrawtransactionwithwallet', [rawTx]);
    console.log('Подписание:', signedResult.complete ? 'Успешно' : 'Неудачно');
    console.log('Signed Tx:', signedResult.hex.substring(0, 80) + '...');

    // Шаг 6: Декодировать для проверки
    const decodedTx = await rpcCall('decoderawtransaction', [signedResult.hex]);
    console.log('\nДекодированная транзакция:');
    console.log('  txid:', decodedTx.txid);
    console.log('  size:', decodedTx.size, 'байт');
    console.log('  vsize:', decodedTx.vsize, 'vбайт');
    console.log('  Входов:', decodedTx.vin.length);
    console.log('  Выходов:', decodedTx.vout.length);
    decodedTx.vout.forEach((out, i) => {
      console.log(`  Выход #${i}: ${out.value} BTC -> ${out.scriptPubKey.address || out.scriptPubKey.type}`);
    });

    // Шаг 7: Broadcast транзакции
    const txid = await rpcCall('sendrawtransaction', [signedResult.hex]);
    console.log('\n=== Транзакция отправлена! ===');
    console.log('TXID:', txid);

    // Шаг 8: Получить информацию о транзакции
    const txInfo = await rpcCall('gettransaction', [txid]);
    console.log('\nИнформация о транзакции:');
    console.log('  Сумма:', txInfo.amount, 'BTC');
    console.log('  Комиссия:', txInfo.fee, 'BTC');
    console.log('  Подтверждений:', txInfo.confirmations);
    console.log('  Время:', new Date(txInfo.time * 1000).toISOString());

  } catch (error) {
    console.log('Ошибка:', error.message);

    console.log('\n=== Демонстрация JSON-RPC вызовов ===');
    console.log('Примеры RPC-вызовов, которые используются:');
    console.log('\n1. getblockchaininfo - информация о блокчейне');
    console.log('   bitcoin-cli -testnet getblockchaininfo');
    console.log('\n2. getnewaddress - получить новый адрес');
    console.log('   bitcoin-cli -testnet getnewaddress "label" "bech32"');
    console.log('\n3. listunspent - список UTXO');
    console.log('   bitcoin-cli -testnet listunspent');
    console.log('\n4. createrawtransaction - создать raw транзакцию');
    console.log('   bitcoin-cli -testnet createrawtransaction \'[{"txid":"...","vout":0}]\' \'{"addr":0.001}\'');
    console.log('\n5. signrawtransactionwithwallet - подписать транзакцию');
    console.log('   bitcoin-cli -testnet signrawtransactionwithwallet "hex"');
    console.log('\n6. sendrawtransaction - отправить транзакцию');
    console.log('   bitcoin-cli -testnet sendrawtransaction "hex"');
    console.log('\n7. gettransaction - информация о транзакции');
    console.log('   bitcoin-cli -testnet gettransaction "txid"');
  }
}

createAndBroadcastTransaction();
