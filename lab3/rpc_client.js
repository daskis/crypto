/**
 * Модуль Bitcoin Core JSON-RPC клиента
 */
const axios = require('axios');

const RPC_USER = process.env.RPC_USER || 'student';
const RPC_PASS = process.env.RPC_PASS || 'studentpass123';
const RPC_HOST = process.env.RPC_HOST || '127.0.0.1';
const RPC_PORT = process.env.RPC_PORT || 18332;

const rpcUrl = `http://${RPC_HOST}:${RPC_PORT}`;

let requestId = 0;

async function rpcCall(method, params = []) {
  requestId++;
  const body = {
    jsonrpc: '2.0',
    id: requestId,
    method,
    params,
  };

  try {
    const resp = await axios.post(rpcUrl, body, {
      auth: { username: RPC_USER, password: RPC_PASS },
      headers: { 'Content-Type': 'application/json' },
    });

    if (resp.data.error) {
      throw new Error(`RPC Error: ${JSON.stringify(resp.data.error)}`);
    }

    return resp.data.result;
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      throw new Error(`Не удалось подключиться к Bitcoin Core на ${rpcUrl}. Убедитесь, что bitcoind запущен.`);
    }
    throw error;
  }
}

module.exports = { rpcCall };
