/* Juego de bloques en 2D del portafolio. Arte y código propios. */
(()=>{
const W=112,H=52,T=16,SAVE='pb-mundo-1';
const AIR=0,GRASS=1,DIRT=2,STONE=3,LOG=4,LEAF=5,PLANK=6,TABLE=7,COAL=8,PIXEL=9,TORCH=10,GLASS=11,SAND=12,LOGO=13,BASE=14,COBBLE=15,BRICK=16,LADDER=17;
const STICK=30,LUMP=31,BIT=32,WPICK=33,SPICK=34,WAXE=35,SAXE=36;
/* nombre es, nombre en, dureza en segundos, suelta, herramienta */
const I={
 1:['Pasto','Grass',.6,DIRT],2:['Tierra','Dirt',.5,DIRT],3:['Piedra','Stone',2.6,COBBLE,'p'],4:['Tronco','Log',1.6,LOG,'a'],5:['Hojas','Leaves',.25,0],
 6:['Tablas','Planks',1.2,PLANK,'a'],7:['Mesa de trabajo','Crafting table',1.2,TABLE,'a'],8:['Carbón','Coal ore',3,LUMP,'p'],9:['Mena de píxeles','Pixel ore',4,BIT,'p'],
 10:['Antorcha','Torch',.05,TORCH],11:['Vidrio','Glass',.3,GLASS],12:['Arena','Sand',.5,SAND],13:['LOGO (más grande)','LOGO (bigger)',1,LOGO],14:['Fondo','Bedrock',1e9,0],
 15:['Piedra suelta','Cobblestone',2.2,COBBLE,'p'],16:['Ladrillos','Bricks',2.2,BRICK,'p'],17:['Escalera','Ladder',.4,LADDER,'a'],
 30:['Palo','Stick'],31:['Trozo de carbón','Lump of coal'],32:['Píxel suelto','Loose pixel'],33:['Pico de madera','Wooden pickaxe'],34:['Pico de piedra','Stone pickaxe'],35:['Hacha de madera','Wooden axe'],36:['Hacha de piedra','Stone axe']};
const PWR={33:['p',2.5],34:['p',5],35:['a',2.5],36:['a',5]};
const soft=b=>b===AIR||b===TORCH||b===LADDER;
/* recetas: forma, qué es cada letra, resultado, cantidad */
const R=[
 [['L'],{L:LOG},PLANK,4],[['P','P'],{P:PLANK},STICK,4],[['PP','PP'],{P:PLANK},TABLE,1],[['C','S'],{C:LUMP,S:STICK},TORCH,4],
 [['CC','CC'],{C:COBBLE},BRICK,4],[['AA','AA'],{A:SAND},GLASS,4],
 [['PPP',' S ',' S '],{P:PLANK,S:STICK},WPICK,1],[['PP','PS',' S'],{P:PLANK,S:STICK},WAXE,1],
 [['CCC',' S ',' S '],{C:COBBLE,S:STICK},SPICK,1],[['CC','CS',' S'],{C:COBBLE,S:STICK},SAXE,1],
 [['S S','SSS','S S'],{S:STICK},LADDER,3],[['BBB','BBB','BBB'],{B:BIT},LOGO,1]];
const TX={
 es:{title:'Mundo de Pablo',craft:'Fabricar',inv:'Inventario',book:'Recetas',table:'Requiere mesa de trabajo',back:'Volver al juego',reset:'Mundo nuevo',sure:'¿Seguro? Toca de nuevo',
  help:'Mueve: A D o flechas · Salta: espacio · Mantén el clic para romper · Clic en un espacio vacío para poner · E: inventario',helpT:'Mantén el dedo para romper · Toca un espacio vacío para poner · La mochila abre el inventario',
  t0:'Mantén presionado el tronco de un árbol para talarlo.',t1:'Abre el inventario y convierte el tronco en tablas.',t2:'Con 4 tablas haces una mesa de trabajo.',t3:'Pon la mesa y tócala para fabricar herramientas.',t4:'Con un pico puedes minar piedra.',
  far:'Está muy lejos.',pick:'Necesitas un pico.',logo:'El cliente dice que lo quiere más grande.',die:'Te caíste. Como el internet el día de la entrega.',pix:'Un píxel suelto. Alguien estaba trabajando a 72 dpi.'},
 en:{title:"Pablo's world",craft:'Craft',inv:'Inventory',book:'Recipes',table:'Needs a crafting table',back:'Back to game',reset:'New world',sure:'Sure? Tap again',
  help:'Move: A D or arrows · Jump: space · Hold click to break · Click an empty space to place · E: inventory',helpT:'Hold to break · Tap an empty space to place · The bag opens the inventory',
  t0:'Hold on a tree trunk to chop it.',t1:'Open the inventory and turn the log into planks.',t2:'4 planks make a crafting table.',t3:'Place the table and tap it to craft tools.',t4:'With a pickaxe you can mine stone.',
  far:'Too far away.',pick:'You need a pickaxe.',logo:'The client wants it bigger.',die:'You fell. Like the internet on delivery day.',pix:'A loose pixel. Someone was working at 72 dpi.'}};
/* ---------- texturas ---------- */
const rnd=s=>()=>{s=s*16807%2147483647;return(s-1)/2147483646};
const mk=(w=T,h=T)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tex={};
function noise(x,cols,seed,w=T,h=T){const r=rnd(seed);for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2){x.fillStyle=cols[r()*cols.length|0];x.fillRect(i,j,2,2)}}
function rows(x,s,pal,k=1,ox=0,oy=0){s.forEach((l,j)=>[...l].forEach((c,i)=>{if(pal[c]){x.fillStyle=pal[c];x.fillRect(ox+i*k,oy+j*k,k,k)}}))}
function build(){
 const t=(id,f)=>{const c=mk();f(c.getContext('2d'));tex[id]=c};
 const earth=['#7b5236','#86593b','#6e4830','#94664a'],rock=['#8b8f96','#80848c','#969aa1','#767a82'],wood=['#b98a52','#c2935a','#b08049'];
 t(DIRT,x=>noise(x,earth,11));
 t(GRASS,x=>{noise(x,earth,11);noise(x,['#5fae3c','#6cbd46','#54a034'],5,T,4);x.fillStyle='#54a034';[1,4,6,11,14].forEach(i=>x.fillRect(i,4,2,2))});
 t(STONE,x=>noise(x,rock,21));
 t(COBBLE,x=>{x.fillStyle='#5f636a';x.fillRect(0,0,16,16);[[0,0,6,5],[7,0,9,4],[0,6,4,5],[5,6,7,4],[13,5,3,6],[0,12,8,4],[9,11,7,5]].forEach((r,i)=>{x.fillStyle=rock[i%4];x.fillRect(...r);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(r[0],r[1],r[2],1)})});
 t(LOG,x=>{x.fillStyle='#6a4a2c';x.fillRect(0,0,16,16);[['#7d5a37',2],['#593c22',5],['#7d5a37',7],['#593c22',11],['#8a653f',13]].forEach(([c,i])=>{x.fillStyle=c;x.fillRect(i,0,2,16)});x.fillStyle='#4b321c';x.fillRect(4,5,2,3);x.fillRect(10,11,2,3)});
 t(LEAF,x=>noise(x,['#2f7d3a','#3a8f45','#276b31','#49a354'],31));
 t(PLANK,x=>{for(let j=0;j<4;j++){x.fillStyle=wood[j%3];x.fillRect(0,j*4,16,4);x.fillStyle='#8a6234';x.fillRect(0,j*4+3,16,1);x.fillRect(j%2?4:11,j*4,1,3)}});
 t(TABLE,x=>{x.drawImage(tex[PLANK],0,0);x.fillStyle='#7a4a24';x.fillRect(0,0,16,4);x.fillStyle='#d9a866';x.fillRect(1,1,14,2);x.fillStyle='#5b3a1d';x.fillRect(0,4,2,12);x.fillRect(14,4,2,12);x.fillStyle='#9aa0a8';x.fillRect(4,7,4,2);x.fillRect(5,9,2,5);x.fillStyle='#c8503c';x.fillRect(10,7,2,7)});
 const ore=(x,c)=>{x.drawImage(tex[STONE],0,0);[[3,3],[9,2],[6,7],[12,8],[3,11],[9,12]].forEach(([a,b],i)=>{x.fillStyle=c[i%c.length];x.fillRect(a,b,3,2);x.fillRect(a,b+1,2,2)})};
 t(COAL,x=>ore(x,['#24262b','#33363d']));
 t(PIXEL,x=>ore(x,['#ff3b5c','#2ee06f','#3d7bff']));
 t(TORCH,x=>{x.fillStyle='#8a6234';x.fillRect(7,7,2,9);x.fillStyle='#ffb52e';x.fillRect(6,3,4,4);x.fillStyle='#fff1a8';x.fillRect(7,4,2,2)});
 t(GLASS,x=>{x.fillStyle='rgba(190,230,255,.25)';x.fillRect(0,0,16,16);x.strokeStyle='#dff3ff';x.strokeRect(.5,.5,15,15);x.fillStyle='#fff';x.fillRect(3,3,1,4);x.fillRect(4,3,2,1);x.fillRect(11,10,1,3)});
 t(SAND,x=>noise(x,['#e3d09a','#dac48a','#eadaa9'],41));
 t(LOGO,x=>{x.fillStyle='#b3402c';x.fillRect(0,0,16,16);x.fillStyle='#fff';x.font='bold 11px Arial';x.textAlign='center';x.fillText('PB',8,12)});
 t(BASE,x=>noise(x,['#2b2d33','#3a3d45','#1f2126'],51));
 t(BRICK,x=>{x.fillStyle='#6c7078';x.fillRect(0,0,16,16);[[0,0,7],[8,0,8],[0,4,3],[4,4,8],[13,4,3],[0,8,7],[8,8,8],[0,12,3],[4,12,8],[13,12,3]].forEach((r,i)=>{x.fillStyle=rock[i%4];x.fillRect(r[0],r[1],r[2],3)})});
 t(LADDER,x=>{x.fillStyle='#a87a45';x.fillRect(2,0,2,16);x.fillRect(12,0,2,16);[2,6,10,14].forEach(j=>x.fillRect(4,j,8,1.5))});
 t(STICK,x=>{x.fillStyle='#8a6234';for(let i=0;i<10;i++)x.fillRect(3+i,12-i,2,2)});
 t(LUMP,x=>rows(x,['  aa  ',' abaa ','aaaaba','abaaaa',' aaab ','  aa  '],{a:'#24262b',b:'#4a4e57'},2,2,2));
 t(BIT,x=>{x.fillStyle='#ff3b5c';x.fillRect(4,4,4,8);x.fillStyle='#2ee06f';x.fillRect(8,4,4,4);x.fillStyle='#3d7bff';x.fillRect(8,8,4,4)});
 const tool=(id,c,ax)=>t(id,x=>{x.fillStyle='#8a6234';for(let i=0;i<9;i++)x.fillRect(2+i,13-i,2,2);x.fillStyle=c;if(ax){x.fillRect(8,2,4,4);x.fillRect(6,4,4,4);x.fillRect(11,5,2,2)}else{x.fillRect(5,2,7,2);x.fillRect(11,3,2,2);x.fillRect(12,4,2,7)}});
 tool(WPICK,'#c2935a');tool(SPICK,'#8b8f96');tool(WAXE,'#c2935a',1);tool(SAXE,'#8b8f96',1);
}
/* ---------- mundo ---------- */
function world(seed){
 const r=rnd(seed),g=new Uint8Array(W*H),s=(x,y,v)=>{if(x>=0&&y>=0&&x<W&&y<H)g[y*W+x]=v},top=[];let h=20;const a=r()*9,b=r()*9;
 for(let x=0;x<W;x++){h=Math.round(20+Math.sin(x/11+a)*3+Math.sin(x/4.5+b)*1.3);if(Math.abs(x-W/2)<6)h=20;top[x]=h;const sd=x>W-20;
  for(let y=h;y<H;y++)s(x,y,y>=H-2?BASE:y===h?(sd?SAND:GRASS):y<h+4?(sd?SAND:DIRT):STONE)}
 for(let i=0;i<46;i++){let x=r()*W|0,y=28+r()*(H-32)|0;const o=i%4?COAL:PIXEL;for(let k=0;k<5;k++){if(g[y*W+x]===STONE)s(x,y,o);x+=(r()*3|0)-1;y+=(r()*3|0)-1;x=Math.max(0,Math.min(W-1,x));y=Math.max(0,Math.min(H-3,y))}}
 for(let i=0;i<7;i++){let x=r()*W,y=30+r()*14,d=r()*6.28;for(let k=0;k<26;k++){for(let j=-1;j<2;j++)for(let q=-1;q<2;q++){const X=x+q|0,Y=y+j|0;if(Y>25&&Y<H-3&&X>=0&&X<W)s(X,Y,AIR)}d+=r()-.5;x+=Math.cos(d);y+=Math.sin(d)*.6}}
 let last=-9;for(let x=3;x<W-22;x++){const near=x===(W/2|0)+4;if(!near&&(x-last<5||r()>.3||Math.abs(x-W/2)<4))continue;last=x;const y=top[x],n=4+(r()*2|0);if(g[y*W+x]!==GRASS)continue;
  for(let j=-2;j<2;j++)for(let i=-2;i<3;i++)if(Math.abs(i)+Math.abs(j)<4&&!g[(y-n+j)*W+x+i])s(x+i,y-n+j,LEAF);for(let j=1;j<=n;j++)s(x,y-j,LOG)}
 return g}
const fresh=()=>{const s=1+Math.random()*2e9|0;return{g:world(s),x:W/2+.1,y:17,hp:10,time:.1,inv:Array(36).fill(null),sel:0,step:0}};
function load(){try{const d=JSON.parse(localStorage.getItem(SAVE));if(d&&d.g.length===W*H){d.g=Uint8Array.from(d.g,c=>c.charCodeAt(0)-48);return d}}catch(e){}return null}
function store(S){try{localStorage.setItem(SAVE,JSON.stringify({...S,g:String.fromCharCode(...S.g.map(v=>v+48))}))}catch(e){}}
function sky(t){const d=Math.max(0,Math.min(1,.5+Math.sin(t*6.283)*1.6));const m=(a,b)=>a.map((v,i)=>v+(b[i]-v)*d|0);return{d,a:`rgb(${m([13,17,38],[96,170,238])})`,b:`rgb(${m([32,36,70],[190,224,250])})`}}
function light(S){
 const L=new Uint8Array(W*H),q=[];const put=(i,v)=>{if(v>L[i]){L[i]=v;q.push(i)}},day=7+sky(S.time).d*8|0;
 for(let x=0;x<W;x++)for(let y=0;y<H;y++){const b=S.g[y*W+x];if(!soft(b)&&b!==LEAF&&b!==GLASS)break;put(y*W+x,day)}
 for(let i=0;i<S.g.length;i++)if(S.g[i]===TORCH)put(i,14);
 for(let k=0;k<q.length;k++){const i=q[k],x=i%W,v=L[i],n=v-(soft(S.g[i])||S.g[i]===GLASS?1:3);if(n<=0)continue;if(x)put(i-1,n);if(x<W-1)put(i+1,n);if(i>=W)put(i-W,n);if(i<W*(H-1))put(i+W,n)}
 return L}
function hero(x,px,py,f,walk,arm){ /* personaje: niño de casaca roja */
 x.save();x.translate(Math.round(px),Math.round(py));if(f<0){x.translate(10,0);x.scale(-1,1)}
 const k=Math.round(Math.sin(walk)*3);x.fillStyle='#2b3350';x.fillRect(2+Math.max(0,k),20,3,8);x.fillStyle='#35406a';x.fillRect(5-Math.max(0,-k),20,3,8);x.fillStyle='#f4efe2';x.fillRect(2+Math.max(0,k),27,4,1);x.fillRect(5-Math.max(0,-k),27,4,1);
 x.fillStyle='#c4362f';x.fillRect(1,10,8,10);x.fillStyle='#f3dfb0';x.fillRect(1,13,8,2);
 x.fillStyle='#e6a877';x.fillRect(1,2,8,8);x.fillStyle='#2a1a14';x.fillRect(0,0,9,3);x.fillRect(0,3,2,4);x.fillRect(7,5,1,2);x.fillStyle='#8c3b2c';x.fillRect(6,8,3,1);
 x.fillStyle='#a52b26';x.translate(5,11);x.rotate(arm);x.fillRect(-1,0,3,7);x.fillStyle='#e6a877';x.fillRect(-1,7,3,2);x.restore()}
function paint(c,S,cx,cy,L,ex){
 cx=Math.floor(cx);cy=Math.floor(cy);const x=c.getContext('2d'),w=c.width,h=c.height,s=sky(S.time);x.imageSmoothingEnabled=false;const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,s.a);g.addColorStop(1,s.b);x.fillStyle=g;x.fillRect(0,0,w,h);
 if(s.d<.5){x.fillStyle=`rgba(255,255,255,${.8-s.d*1.6})`;for(let i=0;i<40;i++)x.fillRect((i*97)%w,(i*53)%(h*.6),1,1)}
 const an=S.time*6.283;x.fillStyle=s.d>.3?'#fff3b0':'#e8ecff';x.fillRect(w/2-Math.cos(s.d>.3?an:an-3.14)*w*.42-6|0,h*.5-Math.abs(Math.sin(an))*h*.4-6|0,12,12);
 x.fillStyle=`rgba(255,255,255,${.25+s.d*.5})`;for(let i=0;i<5;i++){const u=((i*140+S.time*3000-cx*.3)%(w+120)+w+120)%(w+120)-60|0,v=14+i*23%60;x.fillRect(u,v,34,6);x.fillRect(u+8,v-4,18,4)}
 const x0=Math.max(0,cx/T|0),x1=Math.min(W-1,(cx+w)/T|0),y0=Math.max(0,cy/T|0),y1=Math.min(H-1,(cy+h)/T|0);
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const b=S.g[j*W+i];if(b)x.drawImage(tex[b],i*T-cx|0,j*T-cy|0)}
 if(ex)ex(x);
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const a=1-L[j*W+i]/15;if(a>.02){x.fillStyle=`rgba(5,6,16,${Math.min(.96,a*1.02)})`;x.fillRect(i*T-cx|0,j*T-cy|0,T,T)}}}
const CSS=`.jg{position:relative;height:100%;min-height:260px;overflow:hidden;background:#111;font:500 13px/1.3 Inter,-apple-system,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none}
.jg>canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;cursor:crosshair;outline:0}
.jg .hud{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);display:flex;flex-direction:column;gap:5px;pointer-events:none}.jg .hud>*{pointer-events:auto}
.jg .hp{display:flex;gap:2px;pointer-events:none}.jg .hp i{width:12px;height:12px;background:#e23a3f;clip-path:polygon(50% 100%,0 45%,0 18%,22% 0,50% 18%,78% 0,100% 18%,100% 45%)}.jg .hp i.no{background:rgba(0,0,0,.55)}
.jg .bar9{display:flex;background:rgba(22,22,26,.78);padding:3px;border-radius:4px}
.jg .s{position:relative;width:38px;height:38px;border:0;padding:0;margin:1px;background:rgba(255,255,255,.13);border-radius:2px;cursor:pointer;flex:none}.jg .s.on{box-shadow:0 0 0 2px #fff;background:rgba(255,255,255,.28);z-index:1}
.jg .s img{width:26px;height:26px;image-rendering:pixelated;display:block;margin:6px;pointer-events:none}.jg .s b{position:absolute;right:3px;bottom:1px;font-size:12px;font-weight:700;text-shadow:1px 1px 0 #000}
.jg .msg{position:absolute;left:50%;top:12px;transform:translateX(-50%);background:rgba(15,15,18,.8);padding:7px 12px;border-radius:5px;max-width:86%;text-align:center;pointer-events:none}.jg .msg:empty{display:none}
.jg .bag{position:absolute;right:10px;top:10px;width:42px;height:42px;border:0;border-radius:5px;background:rgba(22,22,26,.78);cursor:pointer}.jg .bag::before{content:"";position:absolute;left:11px;top:14px;width:20px;height:17px;background:#c4362f;border-radius:4px 4px 3px 3px}.jg .bag::after{content:"";position:absolute;left:16px;top:9px;width:6px;height:5px;border:2px solid #f3dfb0;border-bottom:0;border-radius:4px 4px 0 0}
.jg .pad{display:none;position:absolute;left:0;right:0;bottom:78px;justify-content:space-between;padding:0 10px;pointer-events:none}.jg .pad div{display:flex;gap:8px}.jg .pad button{pointer-events:auto;width:56px;height:56px;border:0;border-radius:10px;background:rgba(22,22,26,.6);color:#fff;font-size:22px;touch-action:none}
.jg .pn{position:absolute;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;overflow:auto;touch-action:pan-y}.jg .pn[hidden]{display:none}
.jg .bx{background:#34343b;border:2px solid #55555f;border-radius:6px;padding:12px;margin:auto}.jg .bx h4{margin:0 0 6px;font-size:13px;font-weight:600}
.jg .gr{display:grid;grid-template-columns:repeat(9,40px)}.jg .cr{display:flex;align-items:center;gap:12px;margin-bottom:10px}.jg .cg{display:grid}.jg .cr em{font-style:normal;font-size:20px;opacity:.7}
.jg .hot{margin-top:8px}.jg .rc{display:flex;flex-wrap:wrap;gap:2px;max-width:364px}.jg .rc .s{opacity:.38}.jg .rc .s.ok{opacity:1;background:rgba(90,190,110,.4)}
.jg .ft{display:flex;gap:8px;margin-top:10px}.jg .ft button{flex:1;border:0;border-radius:4px;padding:9px;background:#55555f;color:#fff;font:inherit;cursor:pointer}.jg .ft button:first-child{background:#2d5fd0}
.jg .cur{position:absolute;width:30px;height:30px;pointer-events:none;image-rendering:pixelated;z-index:5;margin:-15px}
.jg button:focus-visible{outline:2px solid #6db2ff}
@media(hover:none){.jg .pad{display:flex}}
@media(max-width:700px){.jg .s{width:min(35px,calc((100vw - 48px)/9));height:35px}.jg .s img{width:24px;height:24px;margin:5px auto}.jg .gr{grid-template-columns:repeat(9,auto)}.jg .bx{padding:9px}.jg .rc{max-width:330px}}`;
let ready=0;const init=()=>{if(ready)return;ready=1;build();const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s)};
const url={};const ico=id=>url[id]||(url[id]=tex[id].toDataURL());
/* vista previa fija */
function mini(c){init();const S=load()||{...fresh(),g:world(77)};S.time=.2;const px=S.x*T,py=S.y*T,cx=Math.max(0,Math.min(W*T-c.width,px-c.width/2)),cy=Math.max(0,Math.min(H*T-c.height,py-c.height*.55));paint(c,S,cx,cy,light(S),x=>hero(x,px-cx,py-cy,1,.6,-.5))}
function play(openWin,lang){
 init();const t=TX[lang]||TX.es,li=lang==='en'?1:0,nm=id=>I[id][li];const touch=matchMedia('(hover:none)').matches;
 const w=openWin('juego',t.title,'<div class="jg"><canvas tabindex="0" aria-label="'+t.title+'"></canvas><div class="msg" role="status"></div><button class="bag" aria-label="'+t.inv+'"></button><div class="pad"><div><button data-k="l" aria-label="←">◀</button><button data-k="r" aria-label="→">▶</button></div><button data-k="j" aria-label="↑">▲</button></div><div class="hud"><div class="hp"></div><div class="bar9"></div></div><div class="pn" hidden></div></div>',860,600);
 const $=q=>w.querySelector(q);if(w.dataset.go){return}w.dataset.go=1;
 const cv=$('canvas'),msg=$('.msg'),pn=$('.pn'),root=$('.jg');let S=load()||fresh(),L=light(S),dirty=0,vx=0,vy=0,face=1,walk=0,ground=0,fall=S.y,mine=null,ptr=null,held=null,size=2,craft=Array(9).fill(null),cx=0,cy=0,mt=0,swing=0,lt=0,sure=0,z=2;const K={},bits=[];
 const at=(x,y)=>x<0||x>=W||y>=H?BASE:y<0?AIR:S.g[y*W+x];
 const say=(s,ms=3500)=>{msg.textContent=s;clearTimeout(mt);if(ms)mt=setTimeout(tip,ms)};
 const has=id=>S.inv.reduce((n,s)=>n+(s&&s.id===id?s.n:0),0);
 function tip(){const n=has(SPICK)+has(WPICK)?5:S.step;msg.textContent=n<5?t['t'+n]:''}
 function step(n){if(n>S.step){S.step=n;tip()}}
 function add(id,n=1){const cap=PWR[id]?1:64;for(const s of S.inv)if(s&&s.id===id&&s.n<cap&&n){const k=Math.min(n,cap-s.n);s.n+=k;n-=k}for(let i=0;i<36&&n;i++)if(!S.inv[i]){const k=Math.min(n,cap);S.inv[i]={id,n:k};n-=k}dirty=1;
  if(id===LOG)step(1);if(id===PLANK)step(2);if(id===TABLE)step(3);if(id===WPICK||id===SPICK){step(5);say(t.t4)}if(id===BIT&&has(BIT)===1)say(t.pix);if(id===LOGO)say(t.logo);hud();return n}
 const slot=(s,i,k,on)=>'<button class="s'+(on?' on':'')+'" data-'+k+'="'+i+'"'+(s?' title="'+nm(s.id)+'" aria-label="'+nm(s.id)+' '+s.n+'"><img src="'+ico(s.id)+'" alt="">'+(s.n>1?'<b>'+s.n+'</b>':''):'>')+'</button>';
 function hud(){$('.hp').innerHTML=Array.from({length:10},(_,i)=>'<i class="'+(i<S.hp?'':'no')+'"></i>').join('');$('.bar9').innerHTML=S.inv.slice(0,9).map((s,i)=>slot(s,i,'h',i===S.sel)).join('')}
 $('.bar9').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-h]');if(b){S.sel=+b.dataset.h;hud()}});
 /* fabricar */
 function match(){const g=[];for(let y=0;y<size;y++)g.push(craft.slice(y*3,y*3+size).map(s=>s?s.id:0));while(g.length&&g[0].every(v=>!v))g.shift();while(g.length&&g[g.length-1].every(v=>!v))g.pop();if(!g.length)return null;while(g.every(r=>!r[0]))g.forEach(r=>r.shift());while(g.every(r=>!r[r.length-1]))g.forEach(r=>r.pop());
  return R.find(([f,m])=>{const F=f.map(l=>[...l].map(c=>m[c]||0));const eq=G=>G.length===g.length&&G.every((r,y)=>r.length===g[y].length&&r.every((v,x)=>v===g[y][x]));return eq(F)||eq(F.map(r=>[...r].reverse()))})||null}
 const need=r=>{const n={};r[0].forEach(l=>[...l].forEach(c=>{if(r[1][c])n[r[1][c]]=(n[r[1][c]]||0)+1}));return n};
 const fits=r=>size>2||(r[0].length<3&&r[0][0].length<3),can=r=>fits(r)&&Object.entries(need(r)).every(([i,n])=>has(+i)>=n);
 function clearCraft(){craft.forEach((s,i)=>{if(s){craft[i]=null;add(s.id,s.n)}})}
 function fill(r){clearCraft();if(!can(r))return;r[0].forEach((l,y)=>[...l].forEach((c,x)=>{const id=r[1][c];if(!id)return;const s=S.inv.find(s=>s&&s.id===id);s.n--;if(!s.n)S.inv[S.inv.indexOf(s)]=null;craft[y*3+x]={id,n:1}}));hud()}
 function open(n){size=n;pn.hidden=false;for(const k in K)K[k]=0;mine=null;panel()}
 function shut(){clearCraft();if(held){add(held.id,held.n);held=null}pn.hidden=true;$('.cur')?.remove();hud();store(S);cv.focus({preventScroll:true})}
 function panel(){const m=match();pn.innerHTML='<div class="bx"><h4>'+t.craft+(size>2?' · '+nm(TABLE):'')+'</h4><div class="cr"><div class="cg" style="grid-template-columns:repeat('+size+',40px)">'+Array.from({length:size*size},(_,i)=>{const k=(i/size|0)*3+i%size;return slot(craft[k],k,'c')}).join('')+'</div><em>→</em>'+slot(m?{id:m[2],n:m[3]}:null,0,'o',!!m)+'</div><h4>'+t.book+'</h4><div class="rc">'+R.map((r,i)=>'<button class="s'+(can(r)?' ok':'')+'" data-r="'+i+'" title="'+nm(r[2])+(fits(r)?'':' · '+t.table)+'" aria-label="'+nm(r[2])+'"><img src="'+ico(r[2])+'" alt=""></button>').join('')+'</div><h4 style="margin-top:10px">'+t.inv+'</h4><div class="gr">'+S.inv.slice(9).map((s,i)=>slot(s,i+9,'i')).join('')+'</div><div class="gr hot">'+S.inv.slice(0,9).map((s,i)=>slot(s,i,'i')).join('')+'</div><div class="ft"><button data-x="1">'+t.back+'</button><button data-x="2">'+(sure?t.sure:t.reset)+'</button></div></div>';cursor()}
 function cursor(e){let c=$('.cur');if(!held){c?.remove();return}if(!c){c=new Image();c.className='cur';root.appendChild(c)}c.src=ico(held.id);if(e||ptr){const r=root.getBoundingClientRect(),p=e||ptr;c.style.left=p.clientX-r.left+'px';c.style.top=p.clientY-r.top+'px'}}
 pn.addEventListener('contextmenu',e=>e.preventDefault());
 pn.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b){if(e.target===pn)shut();return}const d=b.dataset,one=e.button===2;ptr=e;
  if(d.x==='1')return shut();if(d.x==='2'){if(!sure){sure=1;return panel()}sure=0;craft.fill(null);held=null;S=fresh();L=light(S);vx=vy=0;fall=S.y;shut();tip();return}sure=0;
  if(d.r!==undefined){const r=R[d.r];if(!fits(r))say(t.table);else{if(held){add(held.id,held.n);held=null}fill(r)}say(nm(r[2])+': '+Object.entries(need(r)).map(([i,n])=>n+' '+nm(i)).join(' + ')+(fits(r)?'':' · '+t.table))}
  else if(d.o!==undefined){const m=match();if(m){craft.forEach((s,i)=>{if(s&&!--s.n)craft[i]=null});add(m[2],m[3])}}
  else{const A=d.c!==undefined?craft:S.inv,i=+(d.c??d.i);let s=A[i];if(!held){if(s){if(one&&s.n>1){const k=Math.ceil(s.n/2);held={id:s.id,n:k};s.n-=k}else{held=s;A[i]=null}}}
   else{const n=one||A===craft?1:held.n;if(!s){A[i]={id:held.id,n};held.n-=n}else if(s.id===held.id&&!PWR[s.id]){const k=Math.min(n,64-s.n);s.n+=k;held.n-=k}else if(A!==craft){A[i]=held;held=s}if(held&&!held.n)held=null}hud()}
  panel()});
 root.addEventListener('pointermove',e=>{if(held)cursor(e)});
 $('.bag').onclick=()=>pn.hidden?open(2):shut();
 /* mundo: romper y poner */
 const cell=e=>{const r=cv.getBoundingClientRect();return{x:Math.floor(((e.clientX-r.left)/z+cx)/T),y:Math.floor(((e.clientY-r.top)/z+cy)/T)}};
 const near=c=>Math.hypot(c.x+.5-S.x-.31,c.y+.5-S.y-.9)<5.2;
 const speed=b=>{const h=S.inv[S.sel],p=h&&PWR[h.id];return p&&p[0]===I[b][4]?p[1]:1};
 function pop(c,b){const x=tex[b].getContext('2d').getImageData(0,0,16,16).data;for(let i=0;i<9;i++){const k=(Math.random()*256|0)*4;bits.push({x:c.x*T+Math.random()*T,y:c.y*T+Math.random()*T,vx:Math.random()*60-30,vy:-Math.random()*70,l:.6,c:`rgb(${x[k]},${x[k+1]},${x[k+2]})`})}}
 function smash(c){const b=at(c.x,c.y);S.g[c.y*W+c.x]=AIR;pop(c,b);let d=I[b][3];if(I[b][4]==='p'&&!has(WPICK)&&!has(SPICK)){d=0;say(t.pick)}if(b===LEAF&&Math.random()<.2)d=STICK;if(d)add(d);
  let y=c.y-1;while(at(c.x,y)===TORCH){S.g[y*W+c.x]=AIR;add(TORCH);y--}while(at(c.x,y)===SAND){S.g[y*W+c.x]=AIR;let q=y;while(q<H-1&&soft(at(c.x,q+1)))q++;S.g[q*W+c.x]=SAND;y--}L=light(S);dirty=1}
 function put(c){const s=S.inv[S.sel];if(!s||s.id>=30||at(c.x,c.y)!==AIR||c.y<0)return;if(![[1,0],[-1,0],[0,1],[0,-1]].some(d=>at(c.x+d[0],c.y+d[1])))return;if(s.id===TORCH&&soft(at(c.x,c.y+1)))return;
  if(!soft(s.id)&&c.x<S.x+.62&&c.x+1>S.x&&c.y<S.y+1.75&&c.y+1>S.y)return;let y=c.y;if(s.id===SAND)while(y<H-1&&soft(at(c.x,y+1)))y++;S.g[y*W+c.x]=s.id;if(s.id===TABLE)step(4);if(s.id===LOGO)say(t.logo);if(!--s.n)S.inv[S.sel]=null;swing=.25;L=light(S);dirty=1;hud()}
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.focus({preventScroll:true});try{cv.setPointerCapture(e.pointerId)}catch(_){}const c=cell(e),b=at(c.x,c.y);if(c.x+.5!==S.x)face=c.x+.5<S.x+.3?-1:1;if(!near(c)){say(t.far,1200);return}
  if(e.button===2){b===TABLE?open(3):put(c);return}if(b===AIR){put(c);return}ptr=e;mine={...c,p:0,t0:performance.now()}});
 cv.addEventListener('pointermove',e=>{if(!mine)return;const c=cell(e);if(c.x!==mine.x||c.y!==mine.y){if(near(c)&&at(c.x,c.y))mine={...c,p:0,t0:0};else mine.p=0}});
 const up=()=>{if(mine&&at(mine.x,mine.y)===TABLE&&performance.now()-mine.t0<260)open(3);mine=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>mine=null);
 cv.addEventListener('wheel',e=>{e.preventDefault();S.sel=(S.sel+(e.deltaY>0?1:8))%9;hud()},{passive:false});
 w.querySelectorAll('.pad button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();K[k]=1;try{b.setPointerCapture(e.pointerId)}catch(_){}});['pointerup','pointercancel'].forEach(n=>b.addEventListener(n,()=>K[k]=0));b.addEventListener('contextmenu',e=>e.preventDefault())});
 const MAP={KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',KeyW:'j',ArrowUp:'j',Space:'j',KeyS:'d',ArrowDown:'d'};
 const mineWin=()=>[...document.querySelectorAll('.win')].every(o=>o===w||+o.style.zIndex<=+w.style.zIndex);
 const kd=e=>{if(!w.isConnected||!mineWin()||e.metaKey||e.ctrlKey||e.altKey)return;if(e.code==='KeyE'||(e.code==='Escape'&&!pn.hidden)){e.preventDefault();e.stopPropagation();if(!e.repeat)pn.hidden?open(2):shut();return}if(!pn.hidden)return;const k=MAP[e.code];if(k){e.preventDefault();K[k]=1}else if(/^Digit[1-9]$/.test(e.code)){S.sel=+e.code[5]-1;hud()}},ku=e=>{const k=MAP[e.code];if(k)K[k]=0},bl=()=>{for(const k in K)K[k]=0;mine=null};
 addEventListener('keydown',kd,true);addEventListener('keyup',ku);addEventListener('blur',bl);
 /* física */
 const hit=(x,y)=>{for(let j=Math.floor(y);j<=Math.floor(y+1.74);j++)for(let i=Math.floor(x);i<=Math.floor(x+.61);i++)if(!soft(at(i,j)))return 1;return 0};
 function tick(d){
  const lad=at(Math.floor(S.x+.3),Math.floor(S.y+1.2))===LADDER;const dir=(K.r?1:0)-(K.l?1:0);if(dir&&!mine)face=dir;vx+=(dir*5.2-vx)*Math.min(1,d*14);
  if(lad){vy=K.j?-3.6:K.d?3.6:Math.min(vy,1);fall=S.y}else vy=Math.min(18,vy+26*d);if(K.j&&ground){vy=-9;ground=0}
  let nx=S.x+vx*d;if(hit(nx,S.y)){vx=0;nx=S.x}S.x=Math.max(0,Math.min(W-.7,nx));
  let ny=S.y+vy*d;if(hit(S.x,ny)){if(vy>0){const g=Math.floor(ny+1.74)-1.75;ny=hit(S.x,g)?S.y:g;if(!ground){const f=ny-fall;if(f>5){S.hp-=Math.floor(f-4);hud();if(S.hp<=0){S.hp=10;S.x=W/2;ny=0;while(!hit(S.x,ny+1)&&ny<H-4)ny++;say(t.die,4500);hud()}}}ground=1;fall=ny}else ny=S.y;vy=0}else{ground=0;if(vy<0||ny<fall)fall=ny}S.y=ny;
  walk=Math.abs(vx)>.4?walk+d*12:0;S.time=(S.time+d/240)%1;lt+=d;if(lt>3){lt=0;L=light(S);if(S.hp<10&&Math.random()<.5){S.hp++;hud()}if(dirty){store(S);dirty=0}}
  if(mine){const b=at(mine.x,mine.y);if(!b||!near(mine))mine.p=0;else{mine.p+=d*speed(b)/I[b][2];if(mine.p>=1){smash(mine);mine.p=0;mine.t0=0}}}swing=Math.max(0,swing-d);
  for(let i=bits.length;i--;){const p=bits[i];p.l-=d;p.vy+=300*d;p.x+=p.vx*d;p.y+=p.vy*d;if(p.l<0)bits.splice(i,1)}}
 let last=performance.now(),acc=0;
 function frame(n){if(!w.isConnected){removeEventListener('keydown',kd,true);removeEventListener('keyup',ku);removeEventListener('blur',bl);clearTimeout(mt);clearCraft();if(held)add(held.id,held.n);store(S);return}
  requestAnimationFrame(frame);let dt=Math.min(.1,(n-last)/1000);last=n;if(pn.hidden){acc+=dt;while(acc>=1/60){tick(1/60);acc-=1/60}}
  const bw=cv.clientWidth,bh=cv.clientHeight;z=bw<520?1.9:2.3;const cw=Math.ceil(bw/z),ch=Math.ceil(bh/z);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
  const px=S.x*T,py=S.y*T;cx=Math.floor(Math.max(0,Math.min(W*T-cw,px+5-cw/2)));cy=Math.floor(Math.min(H*T-ch,py+14-ch*.56));
  paint(cv,S,cx,cy,L,x=>{hero(x,px-cx,py-cy,face,walk,mine?-1.2+Math.sin(n/70)*.7:swing?-1.3:Math.sin(walk)*.5);const h=S.inv[S.sel];if(h)x.drawImage(tex[h.id],px-cx+(face>0?7:-5)|0,py-cy+12|0,8,8);
   if(mine&&at(mine.x,mine.y)){const u=mine.x*T-cx|0,v=mine.y*T-cy|0;x.strokeStyle='rgba(0,0,0,.7)';x.strokeRect(u+.5,v+.5,15,15);x.fillStyle='rgba(0,0,0,.55)';[[7,7,3,1],[9,8,1,4],[4,5,3,1],[4,9,1,4],[10,3,1,4],[11,11,3,1],[2,3,2,1],[6,12,1,3],[12,6,3,1],[2,8,2,1]].slice(0,Math.ceil(mine.p*10)).forEach(r=>x.fillRect(u+r[0],v+r[1],r[2],r[3]))}
   bits.forEach(p=>{x.fillStyle=p.c;x.fillRect(p.x-cx|0,p.y-cy|0,2,2)})})}
 hud();say(touch?t.helpT:t.help,6500);requestAnimationFrame(frame);cv.focus({preventScroll:true});
 w._juego={get S(){return S},add,at}}
window.JUEGO={play,mini};
})();
