// v13.33: DJ / scratch — al soltar el plato, lo que estaba sonando sigue desde donde se soltó (no salta a la hora real)
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:{width:390,height:800},deviceScaleFactor:2,hasTouch:true});await c.addInitScript(()=>{delete window.showDirectoryPicker;});
const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
const ok=(v,m)=>console.log((v?'PASS ':'FAIL ')+m);const W=ms=>p.waitForTimeout(ms);const V=process.env.V||'13.33';
await p.goto('file://'+require('path').resolve(__dirname,'../build/MUSICA-GROOVEBOX-MOBILE-v'+V+'.html'));await W(400);
const tab=t=>p.evaluate(t=>[...document.querySelectorAll('nav button')].find(x=>x.dataset.t===t).click(),t);
await tab('seq');await W(200);
/* un sample largo (3 s) en el CHOP 1, one-shot, en el paso 1 · y una nota larga de synth */
let r=await p.evaluate(()=>{const sr=44100,d=new Float32Array(sr*3);for(let i=0;i<d.length;i++)d[i]=Math.sin(i*2*Math.PI*220/sr)*.4;
  GB.pat.forEach(row=>row.fill(0));const iS=GB.ROWS.findIndex(R=>R.t==='smp'&&!R.k),iY=GB.ROWS.findIndex(R=>R.t==='syn'&&R.k===0);
  GB.smpSet(d,sr,'LARGO');const C=GB.SMPL.cch[0];C.s=0;C.e=1;C.mode='one';C.sync='off';C.src=0;
  GB.pat[iS][0]=1;GB.sSeq(GB.ROWS[iS])[0]=1;GB.pat[iY][0]=1;GB.synG[0][0]=12;
  return {iS,iY,dur:GB.noteDur(iY,0)};});
ok(r.iS>=0&&r.iY>=0&&r.dur>1,'preparado: sample de 3 s en CHOP 1 y nota de synth larga ('+r.dur.toFixed(2)+' s)');
await p.tap('#bPlay');await W(700);
r=await p.evaluate(()=>({v:!!GB.SMPL.vc[0],n:GB.FZ.on.filter(z=>z.k==='smp').length,y:GB.FZ.on.filter(z=>z.k==='seq').length}));
ok(r.v&&r.n>=1&&r.y>=1,'suenan el sample y la nota (anotados para congelar)');
/* apoyar la mano: corta y anota cuánto llevaba */
await p.evaluate(()=>{window._tf=GB.ctx?0:0;GB.scrDown();});await W(80);
r=await p.evaluate(()=>{const z=GB.FZ.rs.find(z=>z.k==='smp'),y=GB.FZ.rs.find(z=>z.k==='seq');return {fr:GB.FZ.fr,el:z&&z.el,yel:y&&y.el,vc:GB.SMPL.vc[0]};});
ok(r.fr&&r.el>.4&&r.el<1.2&&r.yel>.4,'mano en el plato: el sample y la nota quedan congelados (llevaban '+(r.el||0).toFixed(2)+' s)');
ok(!r.vc,'el sample deja de correr en tiempo real mientras está frenado');
const el0=r.el;
await W(1500);   // mano apoyada 1.5 s: antes, el sample seguía avanzando estos 1.5 s
await p.evaluate(()=>GB.scrUp());await W(900);
r=await p.evaluate(()=>{const z=GB.FZ.on.find(z=>z.k==='smp'),y=GB.FZ.on.find(z=>z.k==='seq');return {fr:GB.FZ.fr,l:GB.SCR.landing,pa:GB.SCR.paused,o:z&&z.o,same:z&&z.v===GB.SMPL.vc[0],yt:y&&y.t,ye:y&&y.e};});
ok(!r.fr&&!r.l&&!r.pa,'soltar: vuelve a sonar y el secuenciador sigue');
ok(r.same&&Math.abs(r.o-el0)<.02,'el sample retoma desde donde frenó ('+(r.o||0).toFixed(2)+' s ≈ '+el0.toFixed(2)+'), no desde la hora real ('+(el0+1.5).toFixed(2)+' s)');
ok(r.ye>r.yt&&r.ye-r.yt>1,'la nota larga de synth sigue con lo que le faltaba');
/* parar: no queda nada congelado */
await p.tap('#bPlay');await W(150);
r=await p.evaluate(()=>({fr:GB.FZ.fr,rs:GB.FZ.rs.length}));ok(!r.fr&&!r.rs,'stop limpia lo congelado');
/* sin secuenciador: un pad tocado a mano también se congela y sigue */
r=await p.evaluate(()=>{const v=GB.chopPlay(0,GB.ctx.currentTime+.003,1,undefined,0);return !!v;});await W(500);
await p.evaluate(()=>GB.scrDown());await W(600);await p.evaluate(()=>GB.scrUp());await W(800);
r=await p.evaluate(()=>{const z=GB.FZ.on.filter(z=>z.k==='smp').pop();return {o:z&&z.o,same:z&&z.v===GB.SMPL.vc[0]};});
ok(r.same&&r.o>.35&&r.o<.8,'con el tema parado, un pad que sonaba retoma desde donde frenó ('+(r.o||0).toFixed(2)+' s)');
ok(!e.length,'sin errores'+(e.length?': '+e.join(' | '):''));
await b.close();})();
