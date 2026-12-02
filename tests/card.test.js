const {JSDOM}=require('jsdom');
const dom=new JSDOM('<!doctype html><body></body>',{url:'http://ha.local/'});
const w=dom.window;Object.assign(global,{window:w,document:w.document,HTMLElement:w.HTMLElement,customElements:w.customElements,CustomEvent:w.CustomEvent,history:w.history});
w.loadCardHelpers=async()=>({createCardElement:async c=>{const e=w.document.createElement('div');e.textContent=c.type;return e}});
let src=require('fs').readFileSync(require('path').join(__dirname,'..','dist','apartment-3d-card.js'),'utf8').replace(/import\.meta\.url/g,"'http://ha.local/local/apartment-3d-card/apartment-3d-card.js'");
new Function(src)();
const a=require('assert');
const mkHass=(extra)=>Object.assign({states:{
  'sensor.x':{state:'5',attributes:{unit_of_measurement:'°C'}},'switch.y':{state:'on',attributes:{}},
  'sensor.dorm_thermo_temperature':{state:'20.4',attributes:{unit_of_measurement:'°C'}},
  'light.kitchen_light':{state:'on',attributes:{supported_color_modes:['onoff']}},
  'sensor.ebusd_boiler_lwt_temp':{state:'56',attributes:{}},
  'weather.forecast_home':{state:'cloudy',attributes:{temperature:-1.2,humidity:78,wind_speed:14,wind_speed_unit:'km/h',wind_bearing:315}}},
  callService:(...x)=>calls.push(x),formatEntityState:s=>s.state+(s.attributes.unit_of_measurement||''),
  connection:{subscribeMessage:(cb,msg)=>{subs.push(msg);const d=new Date();const fc=[0,1,2,3,4,5,6].map(k=>{const t=new Date(d);t.setDate(d.getDate()+k);return{datetime:t.toISOString(),condition:k%2?'rainy':'sunny',temperature:2+k,templow:-3+k,precipitation:k}});setTimeout(()=>cb({type:'daily',forecast:fc}),0);return Promise.resolve(()=>{unsubs++})}}},extra||{});
const calls=[],subs=[],sent=[];let unsubs=0;
// 1) vechile chips + hide_chips devin rânduri de câte 3
const card=w.document.createElement('apartment-3d-card');w.document.body.appendChild(card);
card.setConfig({chips:[{entity:'sensor.x',name:'Afară',icon:'mdi:sun'},{entity:'switch.y',tap_action:'toggle'}],cards:[{type:'tile'}],hide_chips:['power']});
card.hass=mkHass();
const sr=card.shadowRoot;
setTimeout(()=>{
  const rows=[...sr.querySelectorAll('.xrow')];
  a.deepStrictEqual(rows.map(r=>r.children.length),[3,2],'legacy chips → rows of 3');
  const chips=[...sr.querySelectorAll('.xchip')];
  a.ok(/1 lumină/.test(chips[1].textContent),'lights builtin: '+chips[1].textContent);
  a.ok(/Tur 56°/.test(chips[2].textContent),'boiler builtin: '+chips[2].textContent);
  chips[4].click();a.deepStrictEqual(calls.pop(),['homeassistant','toggle',{entity_id:'switch.y'}]);
  a.strictEqual(sr.querySelector('.xcards').textContent,'tile');
  a.deepStrictEqual(card._state().hide,['weather','indoor','lights','boiler','power'],'scene draws no chips');
  card.layout='grid';a.strictEqual(card.style.getPropertyValue('--a3d-h'),'100%','grid layout fills cell');
  card._onMsg({source:card._frame.contentWindow,origin:'http://ha.local',data:{src:'a3d-scene',type:'hdr',left:74,top:200}});
  a.strictEqual(sr.querySelector('.xtra').style.top,'208px');
  // vremea: panou cu 5 zile din abonament
  a.strictEqual(subs[0].type,'weather/subscribe_forecast');a.strictEqual(subs[0].entity_id,'weather.forecast_home');
  const wx=sr.querySelector('.wx');a.ok(!wx.hidden,'weather panel visible');
  a.strictEqual(wx.querySelectorAll('.wxf').length,0,'no multi-day forecast');
  a.ok(/max 2° \/ min -3°/.test(wx.querySelector('.wxs').textContent),'today high/low: '+wx.querySelector('.wxs').textContent);
  a.ok(/-1,2°/.test(wx.querySelector('.wxt').textContent),'current temp: '+wx.querySelector('.wxt').textContent);
  a.ok(/NV/.test(wx.querySelector('.wxd').textContent),'wind direction');
  let mi=null;card.addEventListener('hass-more-info',e=>mi=e.detail.entityId);wx.querySelector('.wxp').click();a.strictEqual(mi,'weather.forecast_home');
  console.log('legacy chips + weather OK');
},80);
// 2) chip_rows: card la atingere, entitate deschisă, încorporate
setTimeout(()=>{
  const c=w.document.createElement('apartment-3d-card');w.document.body.appendChild(c);
  c.setConfig({weather_panel:false,chip_rows:[['indoor','lights','boiler'],[{name:'Dormitor',entity:'sensor.dorm_thermo_temperature',icon:'mdi:bed',tap:'card',card:{type:'custom:thermostat-card',entity:'climate.bedroom_radiator'}},{entity:'sensor.x',tap_entity:'climate.y'},'power'],['nope','power','x','y']]});
  c.hass=mkHass();
  const r=c.shadowRoot;
  a.deepStrictEqual([...r.querySelectorAll('.xrow')].map(x=>x.children.length),[3,3,1],'max 3 per row, unknown builtins skipped');
  a.ok(r.querySelector('.wx').hidden,'weather panel can be turned off');
  let opened=null;c._openPopup=(id,cfg)=>{opened=[id,cfg]};
  const ch=[...r.querySelectorAll('.xchip')];
  a.ok(/20.4°C/.test(ch[3].textContent)&&/Dormitor/.test(ch[3].textContent));
  ch[3].click();a.strictEqual(opened[1].entity,'climate.bedroom_radiator');
  let mi=null;c.addEventListener('hass-more-info',e=>mi=e.detail.entityId);ch[4].click();a.strictEqual(mi,'climate.y');
  ch[2].click();a.strictEqual(opened[0],'boiler');
  c._toScene=(m)=>sent.push(m);ch[1].click();a.deepStrictEqual(sent.pop(),{type:'sheet',id:'__on'});
  console.log('chip rows OK');
},160);
// 3) editorul: rânduri, adăugare chip, YAML card doar la tap=card
setTimeout(()=>{
  const ed=w.document.createElement('apartment-3d-card-editor');let out;ed.addEventListener('config-changed',e=>out=e.detail.config);
  ed.setConfig({type:'custom:apartment-3d-card',chips:[{entity:'sensor.x'}],hide_chips:['power']});ed.hass=mkHass();
  const rowsEl=ed.querySelector('details.a3de');a.ok(rowsEl,'rows section rendered');
  a.strictEqual(rowsEl.querySelectorAll('.row').length,2);
  const addBtn=[...rowsEl.querySelectorAll('.row')[1].querySelectorAll('button.btn')].find(b=>/Adaugă chip/.test(b.textContent));addBtn.click();
  const forms=ed.querySelectorAll('details.a3de .row ha-form');a.strictEqual(forms.length,1,'new chip opens its form');
  a.ok(!forms[0].schema.some(x=>x.name==='card'),'no card box unless tap=card');
  forms[0].dispatchEvent(new w.CustomEvent('value-changed',{detail:{value:{tap:'card',name:'Dorm',entity:'sensor.dorm_thermo_temperature'}}}));
  a.ok(forms[0].schema.some(x=>x.name==='card'),'card box appears for tap=card');
  forms[0].dispatchEvent(new w.CustomEvent('value-changed',{detail:{value:{tap:'card',name:'Dorm',entity:'sensor.dorm_thermo_temperature',card:{type:'tile',entity:'climate.z'}}}}));
  a.deepStrictEqual(out.chip_rows,[['indoor','lights','boiler'],[{entity:'sensor.x'},{name:'Dorm',entity:'sensor.dorm_thermo_temperature',tap:'card',card:{type:'tile',entity:'climate.z'}}]]);
  a.ok(!('chips' in out)&&!('hide_chips' in out),'legacy keys removed');
  // HA trimite înapoi aceeași configurație: editorul nu se redesenează (focus păstrat)
  const before=ed.querySelector('details.a3de .row ha-form');ed.setConfig(out);a.strictEqual(ed.querySelector('details.a3de .row ha-form'),before);
  // rând nou + mutare chip în rândul nou
  [...rowsEl.querySelectorAll('button.btn')].find(b=>/Rând nou/.test(b.textContent)).click();
  a.strictEqual(rowsEl.querySelectorAll('.row').length,3);
  const r2=rowsEl.querySelectorAll('.row')[1];[...r2.querySelectorAll('.chip')][0].querySelector('button[aria-label="Mută în rândul de dedesubt"]').click();
  a.deepStrictEqual(out.chip_rows.map(r=>r.length),[3,1,1]);
  // power e liber: apare în lista de încorporate
  const sel=rowsEl.querySelectorAll('.row')[2].querySelector('select');a.ok(sel&&/Consum/.test(sel.textContent));
  sel.value='power';sel.dispatchEvent(new w.Event('change'));a.deepStrictEqual(out.chip_rows[2],[{entity:'sensor.x'},'power']);
  console.log('rows editor OK');
},240);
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
