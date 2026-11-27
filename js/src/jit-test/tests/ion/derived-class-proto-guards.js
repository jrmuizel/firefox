// Shape guards on the prototype chain of an object being constructed must not
// be merged across calls that can change the prototypes.

var setterCalls = 0;
function maybeAddSetter(i) {
  if (i === 1500) {
    Object.defineProperty(Base.prototype, "c", {
      set(v) { setterCalls++; },
      configurable: true,
    });
  }
  return i;
}

class Base {}
class Derived extends Base {
  constructor(i) {
    super();
    this.a = 1;
    this.b = maybeAddSetter(i);
    this.c = 3;
    this.d = 4;
  }
}

for (var i = 0; i < 3000; i++) {
  var o = new Derived(i);
  assertEq(o.a, 1);
  assertEq(o.b, i);
  assertEq(o.d, 4);
  if (i < 1500) {
    assertEq(Object.getOwnPropertyDescriptor(o, "c").value, 3);
  } else {
    assertEq(Object.hasOwn(o, "c"), false);
  }
}
assertEq(setterCalls, 1500);

// Instances of derived classes get enough fixed slots for the properties of
// all classes in the chain.
class A { constructor() { this.a1 = 1; this.a2 = 2; } }
class B extends A { constructor() { super(); this.b1 = 1; this.b2 = 2; this.b3 = 3; } }
class C extends B { constructor() { super(); this.c1 = 1; this.c2 = 2; this.c3 = 3; this.c4 = 4; } }
for (var i = 0; i < 100; i++) {
  var c = new C();
  assertEq(Object.keys(c).join(), "a1,a2,b1,b2,b3,c1,c2,c3,c4");
}
