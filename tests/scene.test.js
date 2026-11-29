const THREE=require('three');
const noop=()=>{};
const ctx2d=new Proxy({},{get:(t,k)=>k in t?t[k]:(()=>({addColorStop:noop})),set:(t,k,v)=>(t[k]=v,true)});
function el(){return {style:{setProperty:noop},classList:{toggle:noop,add:noop,remove:noop,contains:()=>false},getBoundingClientRect:()=>({left:0,top:0,width:1200,height:800}),contains:()=>false,querySelector:()=>null,setAttribute:noop,append:noop,focus:noop,querySelector:()=>el(),appendChild:noop,addEventListener:noop,innerHTML:'',lastChild:{},getContext:()=>ctx2d,width:0,height:0}}
global.document={createElement:()=>el(),getElementById:()=>el(),querySelector:()=>el(),body:el()};
global.window=global;global.innerWidth=1200;global.innerHeight=800;global.devicePixelRatio=1;
global.H={};global.matchMedia=()=>({matches:false});global.addEventListener=(n,f)=>{(H[n]=H[n]||[]).push(f)};global.location={origin:'x'};global.parent={postMessage:(m)=>console.log('POST',JSON.stringify(m))};
let frames=0;global.requestAnimationFrame=f=>{if(frames++<3)setTimeout(()=>f(performance.now()+frames*500),0)};
THREE.WebGLRenderer=function(){return {setPixelRatio:noop,shadowMap:{},setSize:noop,domElement:el(),capabilities:{getMaxAnisotropy:()=>8},render:noop}};
THREE.OrbitControls=function(c){return {target:new THREE.Vector3(),update:noop,addEventListener:noop}};
THREE.CanvasTexture=function(c){const t=new THREE.Texture();return t};
global.THREE=THREE;
const fs=require('fs');const s=fs.readFileSync(require('path').join(__dirname,'..','dist','scene.html'),'utf8');
const js=[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
try{eval(js);setTimeout(()=>console.log('OK runtime, frames',frames),100)}catch(e){console.log('ERR',e.stack);process.exitCode=1}
setTimeout(()=>{try{H.message.forEach(f=>f({origin:'x',data:{src:'a3d-host',type:'state',night:true,devices:{tv_living:{on:true,avail:true},living:{pending:true},kitchen:{pending:true},dining:{pending:true},counter:{on:true,dimmable:false,avail:true},desk:{on:true,level:.4,dimmable:true,avail:true},fan:{on:true,level:.79,dimmable:true,avail:true}},temps:{living:{t:22.9,h:40.7}},windows:{bed1:true},boiler:{flow:51.3,flame:true,power:5.8},env:{elev:-3,azim:240,cond:'rainy',cloud:90},info:{out:6.2,weather:'weather.forecast_home',power_w:640,energy:4.2,flow:51.3,flame:true,power:5.8}}}));console.log('MSG OK')}catch(e){console.log('MSGERR',e.stack);process.exitCode=1}},50);
setTimeout(()=>{try{(H.pointerup||[]).length;console.log('handlers',Object.keys(H))}catch(e){console.log(e)}},120);
