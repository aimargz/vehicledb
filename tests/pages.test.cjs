const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const load=(context,file)=>vm.runInContext(fs.readFileSync(require.resolve('../'+file),'utf8'),context);
function element(){return {value:'',textContent:'',innerHTML:'',hidden:false,handlers:{},children:[],style:{},dataset:{},attributes:{},
 addEventListener(t,h){this.handlers[t]=h;},append(child){this.children.push(child);},focus(){this.focused=true;},scrollIntoView(){},
 setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];},getAttribute(k){return this.attributes[k];},
 classList:{values:new Set(),add(v){this.values.add(v);},remove(v){this.values.delete(v);},contains(v){return this.values.has(v);},toggle(v){if(this.values.has(v)){this.values.delete(v);return false;}this.values.add(v);return true;}}};}

test('mobile menu closes on Escape, navigation and outside clicks',()=>{
 const button=element(),nav=element(),handlers={};nav.contains=t=>t===nav;button.contains=t=>t===button;
 const context=vm.createContext({document:{querySelector:s=>s==='.nav'?nav:button,addEventListener:(t,h)=>{handlers[t]=h;}}});
 load(context,'common.js');handlers.DOMContentLoaded();
 button.handlers.click();assert.equal(button.attributes['aria-expanded'],'true');
 handlers.keydown({key:'Escape'});assert.equal(button.attributes['aria-expanded'],'false');assert.equal(button.focused,true);
 button.handlers.click();nav.handlers.click({target:{closest:()=>({})}});assert.equal(nav.classList.contains('open'),false);
 button.handlers.click();handlers.click({target:{}});assert.equal(nav.classList.contains('open'),false);
});

test('guide sections handle deep links, malformed hashes, filters and keyboard tabs',()=>{
 const nodes=new Map(),events={};const get=s=>{if(!nodes.has(s))nodes.set(s,element());return nodes.get(s);};
 const tabs=['tasks','parts','resources'].map(tab=>{const e=element();e.dataset.tab=tab;return e;});
 const nav=tabs.map(tab=>{const e=element();e.attributes.href='guides.html#'+tab.dataset.tab;return e;});
 const context=vm.createContext({document:{querySelector:get,querySelectorAll:s=>s==='.tabs button'?tabs:s.startsWith('nav a')?nav:[],getElementById:get},window:{addEventListener:(t,h)=>{events[t]=h;},scrollTo(){}},location:{hash:'#parts'},history:{replaceState(){}},esc:String,setTimeout:h=>h()});
 load(context,'guidedata.js');load(context,'guides.js');
 assert.equal(get('#parts').hidden,false);assert.equal(get('#tasks').hidden,true);
 assert.equal(nav[1].attributes['aria-current'],'page');
 context.location.hash='#%';events.hashchange();assert.equal(get('#parts').hidden,false);
 context.location.hash='#tasks';events.hashchange();assert.equal(get('#tasks').hidden,false);
 context.document.activeElement=tabs[0];tabs[1].click=()=>tabs[1].handlers.click();
 get('.tabs').handlers.keydown({key:'ArrowRight',preventDefault(){}});
 assert.equal(tabs[1].focused,true);assert.equal(get('#parts').hidden,false);
 get('#local-q').value='no matching reference';get('#local-q').handlers.input({target:get('#local-q')});assert.equal(get('#none').hidden,false);
 assert.match(get('#task-grid').innerHTML,/^$/);
});

test('owner-tip page creates a local text-only preview with a consistent rating',()=>{
 const nodes=new Map();const get=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};
 const context=vm.createContext({document:{getElementById:get,querySelector:get,createElement:element}});
 load(context,'data.js');load(context,'guidedata.js');load(context,'share.js');
 assert.equal(get('vehicle-options').children.length,30);assert.equal(get('rating').children.length,10);
 assert.equal(get('.rating-feedback').textContent,'5 out of 10');
 get('first-name').value='Test';get('last-initial').value='g';get('vehicle').value='Toyota Camry';
 get('task').selectedOptions=[{textContent:'Draft guide'}];get('tools').selectedOptions=[];get('notes').value='<img src=x onerror=bad()> text';
 get('tip-form').handlers.submit({preventDefault(){}});
 assert.equal(get('tip-preview').hidden,false);assert.equal(get('preview-heading').focused,true);
 assert.equal(get('pv-notes').textContent,get('notes').value);assert.equal(get('pv-notes').innerHTML,'');
 assert.equal(get('pv-byline').textContent,'Test G.');
});
