const test = require("node:test");
const assert = require("node:assert/strict");
const { products, sections, publicationMedia } = require("../product-content-v1.js");

test("each product has all five sections and an Argentine document", () => {
  assert.equal(sections.length, 5);
  assert.equal(new Set(sections.map(s => s[0])).size, 5);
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


test("groups advice and closing, and usage and FAQs", () => {
  assert.deepEqual(sections.map(s => s[0]), ["publish", "advice", "faq", "docs", "about"]);
});
