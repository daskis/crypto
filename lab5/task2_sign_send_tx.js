/**
 * Лабораторная 5, Задание 2
 * Подключение к Ethereum-ноде через Web3, создание, подписание приватным ключом
 * и отправка транзакции перевода Ether
 */
const { Web3 } = require('web3');

async function main() {
  console.log('=== Ethereum: Создание и подписание транзакции приватным ключом ===\n');

  const ganache = require('ganache');
  const provider = ganache.provider({
    logging: { quiet: true },
    wallet: {
      accounts: [
        { secretKey: '0x4c0883a69102937d6231471b5dbb6204fe512961708279f0457e6a28b1e11e4e', balance: '0x56BC75E2D63100000' },
        { secretKey: '0x6370fd033278c143179d81c5526140625662b8daa446c22ee2d73db3707e620c', balance: '0x56BC75E2D63100000' },
      ]
    }
  });
  const web3 = new Web3(provider);

  const privateKey = '0x4c0883a69102937d6231471b5dbb6204fe512961708279f0457e6a28b1e11e4e';
  const account = web3.eth.accounts.privateKeyToAccount(privateKey);

  console.log('Отправитель:', account.address);

  // Получаем второй аккаунт
  const accounts = await web3.eth.getAccounts();
  const recipient = accounts[1];
  console.log('Получатель:', recipient);

  const balanceBefore = await web3.eth.getBalance(account.address);
  console.log('Баланс отправителя:', web3.utils.fromWei(balanceBefore, 'ether'), 'ETH');

  // Создаём транзакцию
  const nonce = await web3.eth.getTransactionCount(account.address);
  const gasPrice = await web3.eth.getGasPrice();

  const txObject = {
    from: account.address,
    to: recipient,
    value: web3.utils.toWei('2.5', 'ether'),
    gas: 21000,
    gasPrice: gasPrice,
    nonce: nonce,
  };

  console.log('\n=== Объект транзакции ===');
  console.log(JSON.stringify({
    ...txObject,
    value: web3.utils.fromWei(txObject.value, 'ether') + ' ETH',
    gasPrice: web3.utils.fromWei(txObject.gasPrice, 'gwei') + ' Gwei',
    nonce: txObject.nonce.toString(),
  }, null, 2));

  // Подписываем транзакцию приватным ключом
  console.log('\nПодписание транзакции приватным ключом...');
  const signedTx = await web3.eth.accounts.signTransaction(txObject, privateKey);

  console.log('\n=== Подписанная транзакция ===');
  console.log('Raw Transaction:', signedTx.rawTransaction.substring(0, 80) + '...');
  console.log('Transaction Hash:', signedTx.transactionHash);
  console.log('V:', signedTx.v);
  console.log('R:', signedTx.r);
  console.log('S:', signedTx.s);

  // Отправляем подписанную транзакцию
  console.log('\nОтправка подписанной транзакции...');
  const receipt = await web3.eth.sendSignedTransaction(signedTx.rawTransaction);

  console.log('\n=== Квитанция (Receipt) ===');
  console.log('Hash:', receipt.transactionHash);
  console.log('Статус:', receipt.status ? 'Успех' : 'Неудача');
  console.log('Блок:', receipt.blockNumber.toString());
  console.log('Газ:', receipt.gasUsed.toString());

  // Информация о блоке
  const block = await web3.eth.getBlock(receipt.blockNumber);
  console.log('\n=== Блок ===');
  console.log('Hash:', block.hash);
  console.log('Timestamp:', new Date(Number(block.timestamp) * 1000).toISOString());
  console.log('Транзакций:', block.transactions.length);

  // Итоговые балансы
  const balance1 = await web3.eth.getBalance(account.address);
  const balance2 = await web3.eth.getBalance(recipient);
  console.log('\nИтоговые балансы:');
  console.log(`  Отправитель: ${web3.utils.fromWei(balance1, 'ether')} ETH`);
  console.log(`  Получатель:  ${web3.utils.fromWei(balance2, 'ether')} ETH`);

  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
