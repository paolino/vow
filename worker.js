import { run } from './vow.js';

const module = WebAssembly.compileStreaming(fetch('vow.wasm'));
onmessage = async ({ data }) => {
  try {
    postMessage(await run(await module, ...data));
  } catch (error) {
    postMessage({ status: 'crash', text: `The compiler crashed: ${error.message}` });
  }
};
