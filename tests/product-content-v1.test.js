const test = require("node:test");
const assert = require("node:assert/strict");
const { products, sections, publicationMedia, dayWindow } = require("../product-content-v1.js");

test("each product has all four sections and an Argentine document", () => {
  assert.deepEqual(sections.map(s => s[0]), ["publish", "advice", "faq", "docs"]);
  assert.equal(Object.keys(products).length, 4);
  for (const product of Object.values(products)) {
    assert.ok(product.doc.endsWith(".pdf"));
    assert.equal(product.advice.length, product.messages.length);
    assert.equal(product.close.length, product.closeMessages.length);
  }
});
test("keeps publication order and excludes explicitly labeled tutorials", () => {
  const blocks = [
    {type:"media", src:"training.mp4", label:"Video tutorial"},
    {type:"text", content:"Publica el siguiente material"},
    {type:"media", src:"a.jpg", label:"1"},
    {type:"media", src:"b.mp4", label:"2"}
  ];
  assert.deepEqual(publicationMedia("lumispa-10", 1, blocks).map(b => b.src), ["a.jpg", "b.mp4"]);
  assert.deepEqual(publicationMedia("collagen-30", 2, blocks).map(b => b.src), ["a.jpg", "b.mp4"]);
});
test("does not infer day-one publications without a publishing boundary", () => {
  assert.deepEqual(publicationMedia("wellspa-10", 1, [{type:"media", src:"unknown.mp4"}]), []);
  assert.deepEqual(publicationMedia("wellspa-10", 1, null), []);
});
test("day selector stays within the collection and includes the selected day", () => {
  assert.deepEqual(dayWindow(1, 30), [1,2,3,4,5]);
  assert.deepEqual(dayWindow(15, 30), [13,14,15,16,17]);
  assert.deepEqual(dayWindow(30, 30), [26,27,28,29,30]);
  assert.deepEqual(dayWindow(2, 3), [1,2,3]);
  assert.deepEqual(dayWindow(1, 0), []);
});
