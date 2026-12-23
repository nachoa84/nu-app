const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

class Element {
  constructor(tag = "div") { this.tag = tag; this.children = []; this.innerHTML = ""; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(key, value) { this[key] = value; }
  querySelector(selector) {
    if (selector === "[data-npc-guide-resources]" && this.innerHTML.includes("data-npc-guide-resources")) {
      return this.resources = new Element();
    }
    return null;
  }
}
function setup() {
  const root = new Element();
  const document = {
    readyState: "loading", getElementById: () => root, createElement: tag => new Element(tag), addEventListener() {}
  };
  const context = {
    document, console, URL, Map, window: null, addEventListener() {}, scrollTo() {}, activateMainView() {},
    getRoutineDays: () => ({5: {blocks: [{resourceKind:"document", label:"Preguntas frecuentes.pdf", url:"/api/routine-assets/faq.pdf"}]}})
  };
  context.window = context;
  vm.createContext(context);
  for (const file of ["product-guides-data-v1.js", "product-content-v1.js", "product-guides-v1.js"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), context, {filename:file});
  }
  return {context, root};
}
function descendants(element) {
  return [element, ...(element.children || []).flatMap(descendants)];
}
test("product landing pages expose four sections without extra guide tiles", () => {
  const {context, root} = setup();
  for (const id of ["collagen-30","lumispa-10","wellspa-10","galvanicspa-10"]) {
    assert.equal(context.NuProductContent.openSection(id), true);
    assert.equal((root.innerHTML.match(/data-npc="section:/g) || []).length, 4);
    assert.doesNotMatch(root.innerHTML, /Guía ampliada|Más del producto/);
  }
});
test("legacy links open the corresponding product section", () => {
  const {context, root} = setup();
  for (const id of ["como-usar-lumispa","asesorar-lumispa","como-usar-wellspa","box-colageno","galvanic-usage"]) {
    assert.equal(context.NuProductGuides.open(id, "iris"), true);
  }
  context.NuProductGuides.open("asesorar-lumispa", "iris");
  assert.ok(root.resources);
  assert.ok(descendants(root.resources).some(node => node.tag === "textarea"));
  context.NuProductGuides.open("como-usar-wellspa", "iris");
  const nodes = descendants(root.resources);
  assert.equal(nodes.filter(node => node.tag === "img").length, 6);
});
test("Galvanic FAQ document is available alongside technical sheets", () => {
  const {context, root} = setup();
  context.NuProductContent.openSection("galvanicspa-10", "docs");
  assert.match(root.innerHTML, /Galvanic Spa · Preguntas frecuentes/);
  assert.match(root.innerHTML, /\/api\/routine-assets\/faq.pdf/);
});
