// Map and Set iterators allocated by JIT code.

function testMap(m) {
  var keys = 0, values = 0, entries = 0, forOf = 0;
  for (var k of m.keys()) keys += k;
  for (var v of m.values()) values += v;
  for (var [k, v] of m.entries()) entries += k * v;
  for (var [k, v] of m) forOf += k - v;
  return [keys, values, entries, forOf];
}

function testSet(s) {
  var values = 0, entries = 0, forOf = 0;
  for (var v of s.values()) values += v;
  for (var [a, b] of s.entries()) entries += a * b;
  for (var v of s) forOf += v;
  return [values, entries, forOf];
}

function testMutation() {
  var m = new Map([[1, 1], [2, 2], [3, 3]]);
  var seen = [];
  for (var [k] of m) {
    seen.push(k);
    if (k === 1) {
      m.delete(2);
      m.set(4, 4);
    }
  }
  assertEq(seen.join(), "1,3,4");

  var s = new Set([1, 2, 3]);
  seen = [];
  for (var v of s) {
    seen.push(v);
    if (v === 1) {
      s.clear();
      s.add(5);
    }
  }
  assertEq(seen.join(), "1,5");
}

var otherGlobal = newGlobal({sameCompartmentAs: this});
var otherMap = new otherGlobal.Map([[1, 2], [3, 4]]);
var otherSet = new otherGlobal.Set([1, 2, 3]);
var ourMapIterProto = Object.getPrototypeOf(new Map().entries());
var ourSetIterProto = Object.getPrototypeOf(new Set().values());

var m = new Map([[1, 2], [3, 4]]);
var s = new Set([1, 2, 3]);
for (var i = 0; i < 2000; i++) {
  assertEq(testMap(m).join(), "4,6,14,-2");
  assertEq(testSet(s).join(), "6,14,6");
  testMutation();

  // Iterators keep using the prototype from the table's realm.
  var t = i % 100 === 99 ? otherMap : m;
  var it = Map.prototype.entries.call(t);
  assertEq(Object.getPrototypeOf(it) === ourMapIterProto, t === m);
  assertEq(testMap(t).join(), "4,6,14,-2");

  var u = i % 100 === 99 ? otherSet : s;
  var it2 = Set.prototype.values.call(u);
  assertEq(Object.getPrototypeOf(it2) === ourSetIterProto, u === s);
  assertEq(testSet(u).join(), "6,14,6");

  if (i % 500 === 0) {
    minorgc();
  }
}
