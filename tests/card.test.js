const {JSDOM}=require('jsdom');
const dom=new JSDOM('<!doctype html><body></body>',{url:'http://ha.local/'});
const w=dom.window;Object.assign(global,{window:w,document:w.document,HTMLElement:w.HTMLElement,customElements:w.customElements,CustomEvent:w.CustomEvent,history:w.history});
w.loadCardHelpers=async()=>({createCardElement:async c=>{const e=w.document.createElement('div');e.textContent=c.type;return e}});
let src=require('fs').readFileSync(require('path').join(__dirname,'..','dist','apartment-3d-card.js'),'utf8').replace(/import\.meta\.url/g,"'http://ha.local/local/apartment-3d-card/apartment-3d-card.js'");
new Function(src)();
const card=w.document.createElement('apartment-3d-card');w.document.body.appendChild(card);
card.setConfig({chips:[{entity:'sensor.x',name:'Afară',icon:'mdi:sun'},{entity:'switch.y',tap_action:'toggle'}],cards:[{type:'tile'}],hide_chips:['power']});
const calls=[];
card.hass={states:{'sensor.x':{state:'5',attributes:{unit_of_measurement:'°C'}},'switch.y':{state:'on',attributes:{}}},callService:(...a)=>calls.push(a),formatEntityState:s=>s.state+(s.attributes.unit_of_measurement||'')};
const sr=card.shadowRoot;
setTimeout(()=>{
 const chips=[...sr.querySelectorAll('.xchip')];console.log('chips',chips.map(c=>c.textContent),chips.map(c=>c.className));
 chips[1].click();console.log('calls',JSON.stringify(calls));
 console.log('cards',sr.querySelector('.xcards').textContent);
 console.log('state hide',JSON.stringify(card._state().hide));
 console.log('h',card.style.getPropertyValue('--a3d-h'));card.layout='grid';console.log('h grid',card.style.getPropertyValue('--a3d-h'));
 card._ready=true;card._frame={contentWindow:card._frame.contentWindow};
 // hdr message
 card._onMsg({source:card._frame.contentWindow,origin:'http://ha.local',data:{src:'a3d-scene',type:'hdr',left:74,top:200}});
 console.log('xtra',sr.querySelector('.xtra').className,sr.querySelector('.xtra').style.top);
 // editor
 const ed=w.document.createElement('apartment-3d-card-editor');let out;ed.addEventListener('config-changed',e=>out=e.detail.config);
 ed.setConfig({type:'custom:apartment-3d-card'});ed.hass={states:{}};
 const d=ed._data();console.log('ed counter',d.entities.counter,'living',JSON.stringify(d.entities.living));
 d.entities.counter=undefined;d.entities.living='light.new';d.chips=[{entity:'sensor.z',tap_action:'more-info',name:'Z'}];d.title='Acasă';
 ed._changed(d);console.log(JSON.stringify({t:out.title,c:out.entities.counter,l:out.entities.living,chips:out.chips,hall:out.entities.hall}));
 card.setConfig(out);console.log('merged counter',JSON.stringify(card._config.entities.counter),'hall',card._config.entities.hall);
 console.log('schema groups',ed._schema().length);
},50);
setTimeout(()=>{
  const a=require('assert'),sr=card.shadowRoot;
  a.strictEqual(sr.querySelectorAll('.xchip').length,1,'chips rebuilt from editor config');
  a.strictEqual(card._config.entities.counter,'','cleared field stays empty');
  a.strictEqual(card._config.entities.hall,'switch.hallway_light','defaults kept');
  a.strictEqual(card.style.getPropertyValue('--a3d-h'),'100%','grid layout fills cell');
  console.log('card tests OK');
},200);
setTimeout(async()=>{
  const a=require('assert');
  const c2=w.document.createElement('apartment-3d-card');w.document.body.appendChild(c2);c2.setConfig({});
  c2.hass={states:{
    'climate.living_thermostat':{state:'heat',attributes:{hvac_action:'heating'}},
    'climate.evi_radiator':{state:'heat',attributes:{hvac_action:'idle'}},
    'climate.bedroom_radiator':{state:'heat',attributes:{current_temperature:19,temperature:21}},
    'climate.living_ac':{state:'cool',attributes:{hvac_action:'cooling'}},
    'climate.bedroom_ac':{state:'off',attributes:{}}},callService(){},formatEntityState:s=>s.state};
  const cl=c2._state().clim;
  a.deepStrictEqual([cl.rad_living.on,cl.rad_bed1.on,cl.rad_bed2.on,cl.ac_living.on,cl.ac_bed2.on],[true,false,true,true,false]);
  let opened=null;c2._openPopup=(id,cfg)=>{opened=cfg};w.customElements.define('thermostat-card',class extends w.HTMLElement{});
  c2._onMsg({source:c2._frame.contentWindow,origin:'http://ha.local',data:{src:'a3d-scene',type:'climate',id:'ac_bed2'}});
  a.strictEqual(opened.entity,'climate.bedroom_ac');a.strictEqual(opened.switches.length,3);
  console.log('climate tests OK');
},400);
setTimeout(()=>{const a=require('assert');
 const ed=w.document.createElement('apartment-3d-card-editor');let out;ed.addEventListener('config-changed',e=>out=e.detail.config);ed.setConfig({type:'x'});ed.hass={states:{}};
 const d=ed._data();a.strictEqual(d.popups.boiler.offset_entity,'number.heating_ebusd_boiler_z1_heat_offset_set');
 ed._changed(d);a.ok(!out.popups,'unchanged defaults not written');
 d.popups.rack={type:'custom:homelab-stats-card',entity:'sensor.x'};ed._changed(d);a.deepStrictEqual(Object.keys(out.popups),['rack']);
 console.log('popup editor tests OK')},600);
