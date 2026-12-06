// Handler-level checks; these do not replace a browser layout/focus review.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('search UI supports browsing, pagination, filters, URL restoration and reset', () => {
  const nodes=new Map(), windowEvents={};
  let context;
  function node(selector) {
    if (!nodes.has(selector)) nodes.set(selector, {
      innerHTML:'',textContent:'',value:'',hidden:selector==='#adv',handlers:{},dataset:{},
      focus(){this.focused=true;},scrollIntoView(){},setAttribute(){},
      addEventListener(event,handler){this.handlers[event]=handler;},
      querySelectorAll(){return [];}
    });
    return nodes.get(selector);
  }
  const location={search:'',pathname:'/index.html'};
  context=vm.createContext({
    window:{addEventListener:(type,handler)=>{windowEvents[type]=handler;}},
    document:{querySelector:node,querySelectorAll:()=>[]},location,URLSearchParams,
    history:{replaceState(_a,_b,url){location.search=url.startsWith('?')?url:'';}},
    esc:String,console
  });
  for (const file of ['data.js','guidedata.js','engine.js']) vm.runInContext(fs.readFileSync(require.resolve('../'+file),'utf8'),context);
  context.window.vehicleCard=v=>`<article class="vcard">${v.id}</article>`;
  vm.runInContext(fs.readFileSync(require.resolve('../app.js'),'utf8'),context);
  vm.runInContext('window.startSearch(VEHICLES)',context);
  const fire=(selector,type,event={})=>node(selector).handlers[type]({preventDefault(){},target:node(selector),currentTarget:node(selector),...event});
  const cards=()=> (node('#vgrid').innerHTML.match(/class="vcard"/g)||[]).length;
  fire('#browse-all','click');
  assert.equal(node('#count').textContent,'1983 configurations');
  assert.equal(cards(),24);assert.equal(node('#more').hidden,false);
  fire('#more button','click');assert.equal(cards(),48);
  node('#q').value='toyota camry year:2010';fire('#q','input');
  assert.match(location.search,/q=/);assert.ok(cards()>0 && cards()<=24);
  node('#sort').value='hp-desc';fire('#sort','change');
  fire('#clear-all-2','click');assert.equal(node('#q').value,'');assert.equal(node('#sort').value,'year-desc');assert.equal(node('#browse').hidden,false);
  node('#f-make').value='Toyota';fire('#f-make','input');
  node('#f-model').value='Camry';fire('#f-model','input');
  node('#f-make').value='Honda';fire('#f-make','input');
  assert.ok(!location.search.includes('model='));
  node('#sort').value='hp-desc';fire('#sort','change');
  fire('#active','click',{target:{dataset:{clear:'make'}}});
  assert.equal(node('#sort').value,'hp-desc');
  location.search='?make=Toyota&model=Camry&yFrom=2010&yTo=2010';windowEvents.popstate();
  assert.equal(node('#f-make').value,'Toyota');assert.equal(node('#adv').hidden,false);
  assert.ok(cards()>0);
  location.search='?sort=invalid';windowEvents.popstate();assert.equal(node('#sort').value,'year-desc');
  fire('#clear-all','click');fire('#search-form','submit');
  assert.equal(node('#count').textContent,'1983 configurations');
  node('#q').value='a-vehicle-that-does-not-exist';fire('#q','input');
  assert.equal(node('#count').textContent,'0 configurations');assert.equal(node('#more').hidden,true);
  fire('#adv-toggle','click');assert.equal(node('#adv').hidden,true);
});
