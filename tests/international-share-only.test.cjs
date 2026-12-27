const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const ids = ['collagen/es','lumispa-collagen/es','collagen/pt','collagen/it','lumispa/it','lumispa-boost/ar'];
let collection, preview;
const data = {};
for (const id of ids) {
  const url = id === 'lumispa-boost/ar' ? '/api/lumispa-boost-assets/1/1' : '/api/international-assets/demo/1/1';
  data[id+'/1'] = [{type:'image',src:url},{type:'video',src:url}];
}
const doc = {
  body:{dataset:{},append(){}}, head:{append(){}}, addEventListener(){},
  createElement(){return {}},
  getElementById(id){return id==='view-europa'?{isConnected:true}:id==='openEuropeBtn'?{}:null}
};
const win = {
  addEventListener(){}, NuInternationalLibraryData:data,
  NuContentCalendar:{cached:()=>({day:1})},
  NuProductContent:{openCollection(config){collection=config}},
  openMediaPreview(items,index,day,options){preview={items,index,day,options}}
};
vm.runInNewContext(fs.readFileSync('biblioteca-internacional-iris.js','utf8'),
  {window:win,document:doc,activateMainView(){},console,Event});
for(const id of ids){
  assert.equal(win.NuInternationalContent.open(id),true);
  collection.openGallery(1,0);
  assert.equal(preview.items.length,2);
  for(const item of preview.items){
    assert.equal(typeof item.prepareShare,'function',`${id} conserva compartir`);
    assert.equal(item.download,undefined,`${id} no muestra descargar`);
  }
  assert.equal(preview.options.productStyle,true);
}
console.log('Todas las galerías internacionales conservan compartir sin descarga.');
