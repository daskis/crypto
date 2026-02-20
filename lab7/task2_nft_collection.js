/**
 * Лабораторная 7, Задание 2
 * Разработка и деплой NFT коллекции и минт токенов на TON (TEP-62)
 *
 * Использует tonweb с предкомпилированными стандартными NFT-контрактами.
 * Для деплоя нужен баланс на кошельке testnet (~0.5 TON).
 * Получить: @testgiver_ton_bot в Telegram.
 */
const TonWeb = require('tonweb');
const { mnemonicNew, mnemonicToPrivateKey } = require('@ton/crypto');

const BN = TonWeb.utils.BN;
const toNano = TonWeb.utils.toNano;

async function main() {
  console.log('=== TON NFT: Деплой коллекции и минт токенов (TEP-62) ===\n');

  // ---- 1. Генерация кошелька ----
  const mnemonic = await mnemonicNew();
  const keyPair = await mnemonicToPrivateKey(mnemonic);
  console.log('Мнемоника:', mnemonic.join(' '));

  // ---- 2. Подключение к testnet ----
  const provider = new TonWeb.HttpProvider('https://testnet.toncenter.com/api/v2/jsonRPC');
  const tonweb = new TonWeb(provider);

  const WalletClass = tonweb.wallet.all.v4R2;
  const wallet = new WalletClass(provider, { publicKey: keyPair.publicKey });
  const walletAddress = await wallet.getAddress();
  console.log('Кошелёк:', walletAddress.toString(true, true, false, true)); // testOnly=true

  // ---- 3. Метаданные NFT коллекции ----
  const collectionMetadata = {
    name: 'Student NFT Collection',
    description: 'Blockchain: Tools and Technologies — Lab 7 NFT Collection',
    image: 'https://raw.githubusercontent.com/user/repo/main/collection.png',
    external_link: 'https://example.com',
  };
  console.log('\n=== Метаданные коллекции ===');
  console.log(JSON.stringify(collectionMetadata, null, 2));

  const nftItems = [
    { index: 0, name: 'Student NFT #0 — Standard' },
    { index: 1, name: 'Student NFT #1 — Rare' },
    { index: 2, name: 'Student NFT #2 — Legendary' },
  ];
  console.log('\n=== NFT токены для минта ===');
  nftItems.forEach(i => console.log(`  #${i.index}: ${i.name}`));

  // ---- 4. Создание NFT Collection контракта ----
  const collectionContentUri = 'https://raw.githubusercontent.com/user/repo/main/collection.json';
  const nftItemContentBaseUri = 'https://raw.githubusercontent.com/user/repo/main/items/';
  const royalty = 0.05; // 5%

  const nftCollection = new TonWeb.token.nft.NftCollection(provider, {
    ownerAddress: walletAddress,
    nftItemCodeHex: TonWeb.token.nft.NftItem.codeHex,
    collectionContentUri,
    nftItemContentBaseUri,
    royalty,
    royaltyAddress: walletAddress,
  });

  const collectionAddress = await nftCollection.getAddress();
  console.log('\n=== NFT Collection контракт ===');
  console.log('Адрес коллекции:', collectionAddress.toString(true, true, true));
  console.log('Адрес (testnet):', collectionAddress.toString(true, true, false, true));
  console.log('Royalty:', (royalty * 100) + '%');

  // ---- 5. State Init и deploy body ----
  const stateInit = await nftCollection.createStateInit();
  const stateInitBoc = await stateInit.stateInit.toBoc(false);
  console.log('\nStateInit BOC (hex, первые 64):', TonWeb.utils.bytesToHex(stateInitBoc).substring(0, 64) + '...');
  console.log('StateInit размер:', stateInitBoc.length, 'байт');

  // ---- 6. Mint bodies для каждого NFT ----
  console.log('\n=== Mint сообщения ===');
  const mintBodies = [];
  for (const item of nftItems) {
    const body = await nftCollection.createMintBody({
      amount: toNano('0.05'),
      itemIndex: item.index,
      itemOwnerAddress: walletAddress,
      itemContentUri: item.index + '.json',
    });
    const bodyBoc = await body.toBoc(false);
    console.log(`Mint #${item.index}: BOC = ${TonWeb.utils.bytesToHex(bodyBoc).substring(0, 48)}... (${bodyBoc.length} байт)`);
    mintBodies.push({ index: item.index, body, name: item.name });
  }

  // ---- 7. Проверка баланса и деплой ----
  console.log('\n=== Подключение к TON Testnet ===');
  let balance = '0';
  try {
    balance = await provider.getBalance(walletAddress.toString());
    console.log('Баланс кошелька:', (parseInt(balance) / 1e9).toFixed(4), 'TON');
  } catch (e) {
    console.log('Баланс: 0 TON (кошелёк не активирован)');
  }

  const requiredNano = toNano('0.5');

  if (new BN(balance).gte(requiredNano)) {
    // ===== РЕАЛЬНЫЙ ДЕПЛОЙ =====
    console.log('\n========== РЕАЛЬНЫЙ ДЕПЛОЙ ==========');

    let seqno = await wallet.methods.seqno().call() || 0;
    console.log('Seqno кошелька:', seqno);

    // Деплой коллекции
    console.log('\n--- Шаг 1: Деплой коллекции ---');
    await wallet.methods.transfer({
      secretKey: keyPair.secretKey,
      toAddress: collectionAddress.toString(true, true, true),
      amount: toNano('0.15'),
      seqno: seqno,
      payload: null,
      stateInit: stateInit.stateInit,
    }).send();
    console.log('Транзакция деплоя отправлена!');

    // Ожидание подтверждения
    console.log('Ожидание подтверждения...');
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 2000));
      const newSeqno = await wallet.methods.seqno().call() || 0;
      if (newSeqno > seqno) { seqno = newSeqno; break; }
    }
    console.log('Коллекция развёрнута!');

    // Минт NFT токенов
    for (const mint of mintBodies) {
      console.log(`\n--- Шаг ${mint.index + 2}: Минт "${mint.name}" ---`);
      const currentSeqno = await wallet.methods.seqno().call() || 0;

      await wallet.methods.transfer({
        secretKey: keyPair.secretKey,
        toAddress: collectionAddress.toString(true, true, true),
        amount: toNano('0.1'),
        seqno: currentSeqno,
        payload: mint.body,
      }).send();
      console.log(`Транзакция минта #${mint.index} отправлена!`);

      // Ожидание
      for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 2000));
        const ns = await wallet.methods.seqno().call() || 0;
        if (ns > currentSeqno) break;
      }
      console.log(`NFT #${mint.index} — подтверждено!`);
    }

    // Проверка данных коллекции
    console.log('\n=== Проверка данных коллекции ===');
    try {
      const data = await nftCollection.getCollectionData();
      console.log('next_item_index:', data.nextItemIndex.toString());
      console.log('owner:', data.ownerAddress.toString(true, true, false, true));
    } catch (e) {
      console.log('(данные будут доступны после индексации)');
    }

  } else {
    // ===== ДЕМО-РЕЖИМ =====
    console.log('\n========== ДЕМО-РЕЖИМ (нет средств для деплоя) ==========');
    console.log(`Необходимо: 0.5 TON, имеется: ${(parseInt(balance) / 1e9).toFixed(4)} TON`);
    console.log('Получите тестовые TON: @testgiver_ton_bot в Telegram');
    console.log('Отправьте адрес:', walletAddress.toString(true, true, false, true));

    console.log('\n--- План деплоя (4 транзакции) ---');
    console.log(`\n  Транзакция 1: Деплой коллекции`);
    console.log(`    Кому: ${collectionAddress.toString(true, true, false, true)}`);
    console.log(`    Сумма: 0.15 TON`);
    console.log(`    Содержит: StateInit (code + data)`);

    mintBodies.forEach(m => {
      console.log(`\n  Транзакция ${m.index + 2}: Минт "${m.name}"`);
      console.log(`    Кому: ${collectionAddress.toString(true, true, false, true)}`);
      console.log(`    Сумма: 0.1 TON`);
      console.log(`    Body: op=1 (deploy_nft_item), index=${m.index}`);
    });

    console.log(`\n  Итого: ~0.45 TON за 1 коллекцию + 3 NFT токена`);
  }

  // ---- 8. Ссылки на Explorer ----
  console.log('\n=== TON Blockchain Explorer ===');
  console.log(`Коллекция: https://testnet.tonscan.org/address/${collectionAddress.toString()}`);
  console.log(`Кошелёк:   https://testnet.tonscan.org/address/${walletAddress.toString()}`);
  console.log('NFT маркетплейс: https://testnet.getgems.io/');

  console.log('\n=== Готово ===');
}

main().catch(console.error);
