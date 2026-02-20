/**
 * Лабораторная 5, Задание 1
 * Подключение к Ethereum-ноде (Ganache dev), создание двух адресов,
 * перевод Ether, получение информации о транзакции и блоке
 */
const { Web3 } = require('web3');

async function main() {
  console.log('=== Ethereum: Перевод Ether между адресами ===\n');

  // Подключение к локальной dev ноде (Ganache)
  const ganache = require('ganache');
  const provider = ganache.provider({ logging: { quiet: true } });
  const web3 = new Web3(provider);

  const accounts = await web3.eth.getAccounts();
  const address1 = accounts[0];
  const address2 = accounts[1];

  console.log('Адрес 1:', address1);
  console.log('Адрес 2:', address2);

  const balance1Before = await web3.eth.getBalance(address1);
  const balance2Before = await web3.eth.getBalance(address2);
  console.log('\nБаланс до перевода:');
  console.log(`  Адрес 1: ${web3.utils.fromWei(balance1Before, 'ether')} ETH`);
  console.log(`  Адрес 2: ${web3.utils.fromWei(balance2Before, 'ether')} ETH`);

  // Перевод 1 ETH
  const amount = web3.utils.toWei('1', 'ether');
  console.log(`\nОтправляем 1 ETH от Адрес 1 -> Адрес 2...`);

  const receipt = await web3.eth.sendTransaction({
    from: address1,
    to: address2,
    value: amount,
    gas: 21000,
  });

  console.log('\n=== Информация о транзакции ===');
  console.log('Hash:', receipt.transactionHash);
  console.log('От:', receipt.from);
  console.log('Кому:', receipt.to);
  console.log('Статус:', receipt.status ? 'Успех' : 'Неудача');
  console.log('Газ использован:', receipt.gasUsed.toString());
  console.log('Номер блока:', receipt.blockNumber.toString());

  // Информация о транзакции
  const txInfo = await web3.eth.getTransaction(receipt.transactionHash);
  console.log('\n=== Детали транзакции (getTransaction) ===');
  console.log('Hash:', txInfo.hash);
  console.log('Nonce:', txInfo.nonce.toString());
  console.log('Значение:', web3.utils.fromWei(txInfo.value, 'ether'), 'ETH');
  console.log('Gas Price:', web3.utils.fromWei(txInfo.gasPrice, 'gwei'), 'Gwei');
  console.log('Gas Limit:', txInfo.gas.toString());

  // Информация о блоке
  const block = await web3.eth.getBlock(receipt.blockNumber);
  console.log('\n=== Информация о блоке ===');
  console.log('Номер:', block.number.toString());
  console.log('Hash:', block.hash);
  console.log('Parent Hash:', block.parentHash);
  console.log('Timestamp:', new Date(Number(block.timestamp) * 1000).toISOString());
  console.log('Количество транзакций:', block.transactions.length);
  console.log('Gas Used:', block.gasUsed.toString());
  console.log('Miner:', block.miner);

  // Балансы после
  const balance1After = await web3.eth.getBalance(address1);
  const balance2After = await web3.eth.getBalance(address2);
  console.log('\nБаланс после перевода:');
  console.log(`  Адрес 1: ${web3.utils.fromWei(balance1After, 'ether')} ETH`);
  console.log(`  Адрес 2: ${web3.utils.fromWei(balance2After, 'ether')} ETH`);

  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
