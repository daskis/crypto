/**
 * Лабораторная 5, Задание 3
 * Компиляция solc, деплой контракта, вызов get, подписанная транзакция для set
 */
const { Web3 } = require('web3');
const solc = require('solc');
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('=== Компиляция, деплой и взаимодействие со смарт-контрактом ===\n');

  // Шаг 1: Компиляция контракта с помощью solc
  console.log('--- Шаг 1: Компиляция контракта с помощью solc ---');
  const contractPath = path.join(__dirname, 'contracts', 'Storage.sol');
  const source = fs.readFileSync(contractPath, 'utf8');

  const input = {
    language: 'Solidity',
    sources: { 'Storage.sol': { content: source } },
    settings: {
      outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } }
    }
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input)));

  if (output.errors) {
    output.errors.forEach(err => {
      if (err.severity === 'error') {
        console.error('Ошибка компиляции:', err.message);
        process.exit(1);
      }
      console.warn('Предупреждение:', err.message);
    });
  }

  const contract = output.contracts['Storage.sol']['Storage'];
  const abi = contract.abi;
  const bytecode = '0x' + contract.evm.bytecode.object;

  console.log('Компиляция успешна!');
  console.log('ABI методы:', abi.map(a => a.name || a.type).join(', '));
  console.log('Bytecode (первые 64 символа):', bytecode.substring(0, 66) + '...');
  console.log('Размер bytecode:', bytecode.length / 2, 'байт');

  // Шаг 2: Подключение к ноде (Ganache)
  console.log('\n--- Шаг 2: Подключение к Ethereum-ноде (Ganache dev) ---');
  const ganache = require('ganache');
  const provider = ganache.provider({
    logging: { quiet: true },
    wallet: {
      accounts: [
        { secretKey: '0x4c0883a69102937d6231471b5dbb6204fe512961708279f0457e6a28b1e11e4e', balance: '0x56BC75E2D63100000' },
      ]
    }
  });
  const web3 = new Web3(provider);

  const privateKey = '0x4c0883a69102937d6231471b5dbb6204fe512961708279f0457e6a28b1e11e4e';
  const account = web3.eth.accounts.privateKeyToAccount(privateKey);
  web3.eth.accounts.wallet.add(account);

  console.log('Подключено. Аккаунт:', account.address);
  console.log('Баланс:', web3.utils.fromWei(await web3.eth.getBalance(account.address), 'ether'), 'ETH');

  // Шаг 3: Деплой контракта
  console.log('\n--- Шаг 3: Деплой контракта ---');
  const Contract = new web3.eth.Contract(abi);
  const deployTx = Contract.deploy({
    data: bytecode,
    arguments: [42],  // initialValue = 42
  });

  const gasEstimate = await deployTx.estimateGas({ from: account.address });
  console.log('Оценка газа для деплоя:', gasEstimate.toString());

  const deployed = await deployTx.send({
    from: account.address,
    gas: gasEstimate.toString(),
  });

  const contractAddress = deployed.options.address;
  console.log('Контракт развёрнут по адресу:', contractAddress);

  // Шаг 4: Вызов метода get() (чтение — call, без транзакции)
  console.log('\n--- Шаг 4: Вызов get() (чтение) ---');
  const currentValue = await deployed.methods.get().call();
  console.log('get() вернул:', currentValue.toString());

  // Шаг 5: Подписанная транзакция для set()
  console.log('\n--- Шаг 5: Отправка подписанной транзакции set(100) ---');
  const setData = deployed.methods.set(100).encodeABI();
  console.log('Encoded ABI data:', setData);

  const nonce = await web3.eth.getTransactionCount(account.address);
  const gasPrice = await web3.eth.getGasPrice();
  const setGas = await deployed.methods.set(100).estimateGas({ from: account.address });

  const txObject = {
    from: account.address,
    to: contractAddress,
    data: setData,
    gas: setGas.toString(),
    gasPrice: gasPrice.toString(),
    nonce: nonce,
  };

  const signedTx = await web3.eth.accounts.signTransaction(txObject, privateKey);
  console.log('Транзакция подписана. Hash:', signedTx.transactionHash);

  const receipt = await web3.eth.sendSignedTransaction(signedTx.rawTransaction);
  console.log('Транзакция отправлена!');
  console.log('  Hash:', receipt.transactionHash);
  console.log('  Статус:', receipt.status ? 'Успех' : 'Неудача');
  console.log('  Блок:', receipt.blockNumber.toString());
  console.log('  Газ использован:', receipt.gasUsed.toString());

  // Шаг 6: Повторный get() для проверки
  console.log('\n--- Шаг 6: Проверка значения после set ---');
  const newValue = await deployed.methods.get().call();
  console.log('get() вернул:', newValue.toString());

  // Шаг 7: Информация о блоке транзакции
  const block = await web3.eth.getBlock(receipt.blockNumber);
  console.log('\n--- Информация о блоке ---');
  console.log('Номер:', block.number.toString());
  console.log('Hash:', block.hash);
  console.log('Timestamp:', new Date(Number(block.timestamp) * 1000).toISOString());
  console.log('Транзакций в блоке:', block.transactions.length);

  console.log('\n=== Готово ===');
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
