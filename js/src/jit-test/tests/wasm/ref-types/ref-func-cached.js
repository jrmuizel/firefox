// |jit-test| test-also=--wasm-compiler=optimizing; test-also=--wasm-compiler=baseline

// ref.func must return the same function object whether or not it has been
// created before, and that object must be the exported function.
let { exports } = wasmEvalText(`(module
  (func $f (export "f") (result i32) (i32.const 42))
  (func $g (result i32) (i32.const 7))
  (func $h (result i32) (i32.const 3))
  (elem declare func $f $g $h)
  (func (export "refF") (result funcref) (ref.func $f))
  (func (export "refG") (result funcref) (ref.func $g))
  (func (export "refHTwice") (result funcref funcref) (ref.func $h) (ref.func $h))
)`);

let [h1, h2] = exports.refHTwice();
assertEq(h1, h2);
assertEq(h1(), 3);

let g = exports.refG();
assertEq(g(), 7);
for (let i = 0; i < 100; i++) {
  assertEq(exports.refG(), g);
  assertEq(exports.refF(), exports.f);
  let [a, b] = exports.refHTwice();
  assertEq(a, h1);
  assertEq(b, h1);
}
