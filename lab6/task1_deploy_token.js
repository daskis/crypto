/**
 * Лабораторная 6, Задания 1-2
 * Создание ERC20 токена, деплой на dev-ноду, перевод токенов, проверка баланса
 */
const { Web3 } = require('web3');
const solc = require('solc');
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('=== ERC20 Token: Деплой и перевод токенов ===\n');

  // Компиляция
  console.log('--- Компиляция ERC20 контракта ---');
  const source = fs.readFileSync(path.join(__dirname, 'contracts', 'MyToken.sol'), 'utf8');
  const input = {
    language: 'Solidity',
    sources: { 'MyToken.sol': { content: source } },
    settings: { outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } } }
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input)));
  if (output.errors) {
    const errors = output.errors.filter(e => e.severity === 'error');
    if (errors.length > 0) {
      errors.forEach(e => console.error(e.message));
      process.exit(1);
    }
  }

  const compiled = output.contracts['MyToken.sol']['MyToken'];
  const abi = compiled.abi;
  const bytecode = '0x' + compiled.evm.bytecode.object;
  console.log('Компиляция успешна! ABI:', abi.length, 'элементов');

  // Подключение к Ganache
  console.log('\n--- Подключение к dev-ноде ---');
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

  const pk1 = '0x4c0883a69102937d6231471b5dbb6204fe512961708279f0457e6a28b1e11e4e';
  const pk2 = '0x6370fd033278c143179d81c5526140625662b8daa446c22ee2d73db3707e620c';
  const account1 = web3.eth.accounts.privateKeyToAccount(pk1);
  const account2 = web3.eth.accounts.privateKeyToAccount(pk2);
  web3.eth.accounts.wallet.add(account1);
  web3.eth.accounts.wallet.add(account2);

  console.log('Аккаунт 1 (владелец):', account1.address);
  console.log('Аккаунт 2 (получатель):', account2.address);

  // Задание 1: Деплой ERC20 токена
  console.log('\n--- Задание 1: Деплой ERC20 токена ---');
  const Contract = new web3.eth.Contract(abi);
  const deployTx = Contract.deploy({
    data: bytecode,
    arguments: ['StudentToken', 'STK', 18, 1000000],
  });

  const gas = await deployTx.estimateGas({ from: account1.address });
  const token = await deployTx.send({ from: account1.address, gas: gas.toString() });
  const tokenAddress = token.options.address;

  console.log('Токен развёрнут по адресу:', tokenAddress);
  console.log('Название:', await token.methods.name().call());
  console.log('Символ:', await token.methods.symbol().call());
  console.log('Decimals:', (await token.methods.decimals().call()).toString());
  console.log('Total Supply:', web3.utils.fromWei(await token.methods.totalSupply().call(), 'ether'), 'STK');

  // Проверка баланса до перевода
  console.log('\n--- Балансы до перевода ---');
  const balance1Before = await token.methods.balanceOf(account1.address).call();
  const balance2Before = await token.methods.balanceOf(account2.address).call();
  console.log(`Аккаунт 1: ${web3.utils.fromWei(balance1Before, 'ether')} STK`);
  console.log(`Аккаунт 2: ${web3.utils.fromWei(balance2Before, 'ether')} STK`);

  // Задание 2: Перевод токенов
  console.log('\n--- Задание 2: Перевод 1000 STK от Аккаунт 1 к Аккаунт 2 ---');
  const transferAmount = web3.utils.toWei('1000', 'ether');
  const transferTx = await token.methods.transfer(account2.address, transferAmount)
    .send({ from: account1.address, gas: '100000' });

  console.log('Транзакция перевода:', transferTx.transactionHash);
  console.log('Статус:', transferTx.status ? 'Успех' : 'Неудача');
  console.log('Газ использован:', transferTx.gasUsed.toString());

  // Проверка события Transfer
  if (transferTx.events && transferTx.events.Transfer) {
    const evt = transferTx.events.Transfer;
    console.log('\nСобытие Transfer:');
    console.log('  От:', evt.returnValues.from);
    console.log('  Кому:', evt.returnValues.to);
    console.log('  Сумма:', web3.utils.fromWei(evt.returnValues.value, 'ether'), 'STK');
  }

  // Балансы после перевода
  console.log('\n--- Балансы после перевода ---');
  const balance1After = await token.methods.balanceOf(account1.address).call();
  const balance2After = await token.methods.balanceOf(account2.address).call();
  console.log(`Аккаунт 1: ${web3.utils.fromWei(balance1After, 'ether')} STK`);
  console.log(`Аккаунт 2: ${web3.utils.fromWei(balance2After, 'ether')} STK`);

  // Дополнительно: approve + transferFrom
  console.log('\n--- Дополнительно: approve + transferFrom ---');
  const approveAmount = web3.utils.toWei('500', 'ether');
  await token.methods.approve(account2.address, approveAmount)
    .send({ from: account1.address, gas: '100000' });
  console.log(`Аккаунт 1 одобрил Аккаунту 2 тратить ${web3.utils.fromWei(approveAmount, 'ether')} STK`);

  const allowance = await token.methods.allowance(account1.address, account2.address).call();
  console.log('Allowance:', web3.utils.fromWei(allowance, 'ether'), 'STK');

  const transferFromAmount = web3.utils.toWei('200', 'ether');
  await token.methods.transferFrom(account1.address, account2.address, transferFromAmount)
    .send({ from: account2.address, gas: '100000' });
  console.log(`transferFrom: Аккаунт 2 забрал 200 STK у Аккаунта 1`);

  const balance1Final = await token.methods.balanceOf(account1.address).call();
  const balance2Final = await token.methods.balanceOf(account2.address).call();
  console.log(`\nИтоговые балансы:`);
  console.log(`  Аккаунт 1: ${web3.utils.fromWei(balance1Final, 'ether')} STK`);
  console.log(`  Аккаунт 2: ${web3.utils.fromWei(balance2Final, 'ether')} STK`);

  console.log('\n=== Информация для Metamask ===');
  console.log('Для добавления токена в Metamask:');
  console.log('  Адрес контракта:', tokenAddress);
  console.log('  Символ: STK');
  console.log('  Decimals: 18');

  console.log('\n=== Готово ===');
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
