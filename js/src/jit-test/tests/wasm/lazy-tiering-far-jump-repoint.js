// |jit-test| --write-protect-code=off; -P wasm_lazy_tiering; -P wasm_lazy_tiering_synchronous; -P wasm_lazy_tiering_level=9; -P wasm_direct_inlining=false; skip-if: wasmCompileMode() != "baseline+ion" || !getPrefValue("wasm_lazy_tiering")

// Each function tiers up on its first call, so callers are optimized while
// their callees still only have baseline code. Calls through the far jump
// islands of the callers must keep working once the callees tier up and the
// islands are re-pointed.

const N = 20;
let funcs = "";
for (let i = 0; i < N; i++) {
  const next = i + 1 < N ? `(call $f${i + 1} (i32.add (local.get 0) (i32.const ${i})))`
                         : `(local.get 0)`;
  funcs += `(func $f${i} (param i32) (result i32) ${next})\n`;
  const tail = i + 1 < N ? `(return_call $t${i + 1} (i32.add (local.get 0) (i32.const ${i})))`
                         : `(local.get 0)`;
  funcs += `(func $t${i} (param i32) (result i32) ${tail})\n`;
}

const { exports } = wasmEvalText(`(module
  ${funcs}
  (func (export "call") (param i32) (result i32) (call $f0 (local.get 0)))
  (func (export "tail") (param i32) (result i32) (call $t0 (local.get 0)))
)`);

const added = ((N - 1) * (N - 2)) / 2;
for (let iter = 0; iter < 200; iter++) {
  assertEq(exports.call(iter), iter + added);
  assertEq(exports.tail(iter), iter + added);
}
