/**
 * Лабораторная 4, Задания 2-3
 * Деплой HelloWorld контракта и вызов методов
 */
const { ethers } = require("hardhat");

async function main() {
  console.log("=== Деплой HelloWorld смарт-контракта ===\n");

  const [deployer] = await ethers.getSigners();
  console.log("Деплоер:", deployer.address);
  console.log("Баланс:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");

  // Деплой контракта
  const HelloWorld = await ethers.getContractFactory("HelloWorld");
  const contract = await HelloWorld.deploy("Hello, Blockchain!");
  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  console.log("Контракт развёрнут по адресу:", contractAddress);
  console.log("Владелец контракта:", await contract.owner());

  // Задание 3: Вызов методов
  console.log("\n=== Тестирование методов контракта ===\n");

  // get
  let msg = await contract.getMessage();
  console.log("getMessage():", msg);

  // set
  console.log('\nВызываем setMessage("Привет из Hardhat!")...');
  const tx = await contract.setMessage("Привет из Hardhat!");
  const receipt = await tx.wait();
  console.log("Транзакция:", receipt.hash);
  console.log("Газ использован:", receipt.gasUsed.toString());
  console.log("Блок:", receipt.blockNumber);

  // get снова
  msg = await contract.getMessage();
  console.log("\ngetMessage() после set:", msg);

  // Ещё один set
  console.log('\nВызываем setMessage("Blockchain: Tools and Technologies")...');
  const tx2 = await contract.setMessage("Blockchain: Tools and Technologies");
  const receipt2 = await tx2.wait();
  console.log("Транзакция:", receipt2.hash);

  msg = await contract.getMessage();
  console.log("getMessage():", msg);

  // Вывод событий
  console.log("\n=== События (Events) ===");
  const filter = contract.filters.MessageChanged();
  const events = await contract.queryFilter(filter);
  events.forEach((event, i) => {
    console.log(`Event #${i + 1}: sender=${event.args.sender}, old="${event.args.oldMessage}", new="${event.args.newMessage}"`);
  });

  console.log("\n=== Готово ===");
}

main().catch(console.error);
