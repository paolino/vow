// Runs a command of `vow.wasm` on texts. A module that crashed can't be used again, so each run has its own.
export async function run(module, ...request) {
  let memory;
  const text = (at, length) => new TextDecoder().decode(new Uint8Array(memory.buffer, at, length));
  const { exports } = await WebAssembly.instantiate(module, {
    env: {
      roc_panic: (at, length) => { throw new Error(text(at, length)); },
      debug: (at, length) => console.debug(text(at, length)),
    },
  });
  memory = exports.memory;
  const bytes = new TextEncoder().encode(request.join('\n=====\n'));
  const at = exports.input(bytes.length);
  new Uint8Array(memory.buffer, at, bytes.length).set(bytes);
  const answer = text(exports.run(bytes.length), exports.output_len());
  const end = answer.indexOf('\n');
  const [status, line, column] = answer.slice(0, end).split(' ');
  return { status, line: Number(line), column: Number(column), text: answer.slice(end + 1) };
}
