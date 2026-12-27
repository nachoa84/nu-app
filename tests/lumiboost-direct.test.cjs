const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

async function main() {
  let finishRefresh;
  const refresh = new Promise(resolve => { finishRefresh = resolve; });
  const views = [];
  let collection;
  const doc = {
    body:{dataset:{activeView:'hoy'},append(){}}, head:{append(){}},
    getElementById(id) {
      if (id === 'view-europa') return {isConnected:true};
      if (id === 'openEuropeBtn') return {};
      return null;
    },
    createElement() { return {}; }, addEventListener() {}
  };
  function activateMainView(view) { views.push(view); doc.body.dataset.activeView=view; }
  const win = {
    addEventListener() {},
    NuRoutineReplayV1:{refresh:()=>refresh},
    NuContentCalendar:{cached:()=>({day:3})},
    NuProductContent:{openCollection(config) {
      collection=config; activateMainView('product-content');
    }}
  };
  vm.runInNewContext(fs.readFileSync('biblioteca-internacional-iris.js','utf8'),
    {window:win,document:doc,activateMainView,console,Event});

  win.openLumiBoostStrategy();
  assert.equal(collection.contentId,'lumispa-boost/ar');
  assert.equal(collection.totalDays,5);
  assert.equal(collection.initialDay,3);
  assert.deepEqual(views,['product-content'],'no intermediate Europa view while refresh is pending');
  collection.onBack();
  assert.deepEqual(views,['product-content','misrutinas']);
  finishRefresh(); await refresh; await Promise.resolve();
  assert.deepEqual(views,['product-content','misrutinas'],'refresh must not reopen a screen');
  console.log('LumiSpa + Boost opens directly and returns to Contenido.');
}
main().catch(error => { console.error(error); process.exitCode=1; });
