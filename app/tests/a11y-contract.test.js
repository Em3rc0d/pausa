'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const luminance=hex=>{
 const hex6=hex.replace('#','');
 const rgb=[0,2,4].map(i=>parseInt(hex6.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
 return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2];
};
const ratio=(fg,bg)=>{
 const [hi,lo]=[luminance(fg),luminance(bg)].sort((a,b)=>b-a);
 return (hi+0.05)/(lo+0.05);
};
test('la navegación cuenta con salto, main enfocable y estado de ruta accesible',()=>{
 const html=source('index.html'),app=source('app.js');
 assert.match(html,/<a class="skip-link" href="#appContent">Saltar al contenido<\/a>/);
 assert.match(html,/<main id="appContent"[^>]*tabindex="-1"/);
 assert.match(html,/<nav[^>]*aria-label="Navegación móvil"/);
 assert.match(app,/setAttribute\('aria-current','page'\)/);
 assert.match(app,/aria-modal="true" aria-labelledby="dialogTitle"/);
});
test('las escalas opcionales conservan la asociación accesible entre título y radios',()=>{
 const app=source('app.js');
 assert.match(app,/<fieldset class="setting-group checkin-group"><legend>Opcional: ¿cómo sientes la zona lumbar/);
 assert.match(app,/<fieldset class="setting-group checkin-group"><legend>Opcional: ¿cómo sientes la espalda después/);
 assert.match(app,/<\/fieldset>/);
 assert.match(app,/name="beforePain" type="radio"/);
 assert.match(app,/name="afterPain" type="radio"/);
});
test('los colores de texto secundarios clave alcanzan contraste 4.5:1 sobre superficies claras',()=>{
 const css=source('styles.css');
 assert.match(css,/:root\{--muted:#52644a\}/);
 assert.match(css,/\.setting-note,\.settings-row small,\.modal-head p,\.checkin-scale span,\.checkin-caption,\.finished-copy\{/);
 assert.match(css,/color:#536b62;/);
 // La regla transversal de pequeños textos no puede usar el tono v1.11 de bajo contraste.
 assert.match(css,/\.subheading,\.subtext,\.routine-card p[^\n]*\{color:#536b62\}/);
 for(const fg of ['#52644a','#536b62']){
  for(const bg of ['#ffffff','#f7f8f4','#f0f5ee','#f6f8f5','#eaf0df']){
   assert.ok(ratio(fg,bg)>=4.5,fg+' sobre '+bg+' tiene contraste '+ratio(fg,bg).toFixed(2));
  }
 }
});
test('piso de legibilidad: ningún texto bajo 12px y ningún tamaño se reduce por debajo en móvil',()=>{
 const css=source('styles.css');
 const sizes=[...css.matchAll(/font-size:\s*([0-9.]+)px/g)].map(m=>Number(m[1]));
 assert.ok(sizes.length>0);
 const tiny=sizes.filter(n=>n<12);
 assert.deepEqual(tiny,[],'font-size bajo 12px: '+tiny.join(', '));
});
test('los campos de texto usan 16px para evitar zoom en iOS',()=>{
 const css=source('styles.css');
 for(const selector of ['.setting-group select,.setting-group input','.library-toolbar input,.library-toolbar select','.agent-options-body select']){
  const rules=[...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m=>m[1].trim().endsWith(selector)&&/font-size/.test(m[2]));
  assert.ok(rules.length>0,selector);
  for(const r of rules){
   const n=Number(r[2].match(/font-size:\s*([0-9.]+)px/)[1]);
   assert.ok(n>=16,selector+' usa '+n+'px');
  }
 }
});
test('bordes de controles, interruptor y anillo de foco alcanzan 3:1 (WCAG 1.4.11)',()=>{
 const css=source('styles.css');
 for(const old of ['#dfe8e1','#dce7de','#dce7e0','#d7e1db','#9bd2c1','#78a98c','#6dbb98','#8aaf71','#657551']){
  assert.ok(!css.includes(old),'color retirado sigue presente: '+old);
 }
 assert.match(css,/\.toggle span\{position:absolute;inset:0;background:#75877f/);
 assert.match(css,/\.hero :focus-visible\{outline-color:#e6f4ca\}/);
 for(const bg of ['#ffffff','#f9fbf8','#fbfcf8']) assert.ok(ratio('#75877f',bg)>=3,'borde de control sobre '+bg);
 for(const bg of ['#ffffff','#f7f8f4','#eaf0df','#dcefe1']) assert.ok(ratio('#2e7560',bg)>=3,'foco sobre '+bg);
 assert.ok(ratio('#e6f4ca','#1f4e3b')>=3,'foco sobre el hero');
 assert.ok(ratio('#586845','#f0f3e8')>=4.5,'estado del recordatorio');
});
