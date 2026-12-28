import './style.css'
import {parseScan} from './parse.js'
const $=s=>document.querySelector(s), app=$('#app')
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const BAKE=['Cakes','Biscuits & Cookies','Brownies & Traybakes','Bread','Pastries','Puddings','Other Baking']
const DRINK=['Cocktails','Mocktails','Alcohol-Free Drinks','Hot Drinks','Other Drinks']
const CATS=['Starters & Small Plates','Main Meals','Side Dishes','Soups & Salads','Desserts','Vegetarian Meals','Baking',...BAKE,...DRINK]
let db,R=[],S=[],B=[]
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
const store=(m='readonly')=>db.transaction('kv',m).objectStore('kv')
async function save(){try{await req(store('readwrite').put({R,S,B},'data'))}catch(e){alert('Could not save. Device storage may be full.');throw e}}
const make=o=>({id:crypto.randomUUID(),title:'',desc:'',cats:[],status:'new',ezra:false,fav:false,rating:0,ing:[],steps:[],photos:[],image:'',url:'',prep:'',cook:'',total:'',servings:'',notes:'',changes:'',glass:'',garnish:'',added:Date.now(),book:'',page:'',bookNote:'',pageImg:'',...o})
const pic=(r,c='')=>{const s=r.photos[0]||r.image;return s?`<img class="pic ${c}" src="${esc(s)}" alt="${esc(r.title)}">`:`<div class="pic ${c}">${r.cats.some(x=>DRINK.includes(x))?'🍹':r.cats.includes('Baking')?'🧁':'🍲'}</div>`}
const stars=n=>n?'★'.repeat(n)+'☆'.repeat(5-n):''
const badges=r=>`${r.status=='loved'?'Tried & Loved':'Not tried yet'} ${r.fav?'❤️':''} ${stars(r.rating)} ${r.ezra?'<span class="ezra">Ezra Safe ⭐</span>':''}`
const cards=l=>`<div class="grid">${l.map(r=>`<a class="card" href="#/r/${r.id}">${pic(r)}<h3>${esc(r.title)}</h3><p>${badges(r)}</p></a>`).join('')||'<p>Nothing here yet. Add a recipe to fill this page.</p>'}</div>`
const F={all:['All Recipes',r=>1],loved:['Tried & Loved',r=>r.status=='loved'],new:['Not Tried Yet',r=>r.status=='new'],veg:['Vegetarian Meals',r=>r.cats.includes('Vegetarian Meals')],drinks:['Cocktails & Drinks',r=>r.cats.some(c=>DRINK.includes(c))],baking:['Baking',r=>r.cats.some(c=>c=='Baking'||BAKE.includes(c))],fav:['Favourites',r=>r.fav],ezra:['Ezra Safe ⭐',r=>r.ezra]}
const opts=(a,v)=>a.map(([k,t])=>`<option value="${esc(k)}" ${k==v?'selected':''}>${esc(t)}</option>`).join('')
function home(){const n=F.new[1],pick=R.filter(n),p=pick[Math.random()*pick.length|0]
const sec=(t,l)=>l.length?`<h2>${t}</h2>${cards(l.slice(0,4))}`:''
app.innerHTML=`<h1>What shall we cook?</h1><p><a class="btn" href="#/scan">📷 Scan a Recipe Book</a></p><input id="q" placeholder="Search name, ingredient or category"><p class="tiles">${Object.entries(F).map(([k,v])=>`<a href="#/list/${k}">${v[0]}</a>`).join('')}<a href="#/shop">Shopping List</a></p>${p?`<h2>Why not try this?</h2>${cards([p])}`:''}${sec('Recently added',[...R].sort((a,b)=>b.added-a.added))}${sec('Family favourites',R.filter(F.fav[1]))}${sec('Highest rated',R.filter(r=>r.rating).sort((a,b)=>b.rating-a.rating))}${sec('Waiting to be tried',pick)}`
$('#q').onchange=e=>location.hash='#/list/all/'+encodeURIComponent(e.target.value)}
function list(k,q=''){const[t,f]=F[k]||F.all
const sub=k=='baking'?BAKE:k=='drinks'?DRINK:CATS
app.innerHTML=`<h1>${t}</h1><input id="q" placeholder="Search" value="${esc(q)}"><label>Category<select id="c">${opts([['','Any'],...sub.map(c=>[c,c])])}</select></label><label>Minimum stars<select id="m">${opts([0,1,2,3,4,5].map(n=>[n,n||'Any']))}</select></label><label>Sort<select id="s">${opts([['add','Recently added'],['az','A to Z'],['hi','Highest rated'],['lo','Lowest rated']])}</select></label><label><input type="checkbox" id="e"> Ezra Safe only</label><div id="out"></div>`
const draw=()=>{const w=$('#q').value.toLowerCase(),c=$('#c').value,s=$('#s').value
$('#out').innerHTML=cards(R.filter(r=>f(r)&&(!c||r.cats.includes(c))&&r.rating>=+$('#m').value&&(!$('#e').checked||r.ezra)&&[r.title,...r.ing,...r.cats,bookOf(r)?.title].join(' ').toLowerCase().includes(w)).sort((a,b)=>s=='az'?a.title.localeCompare(b.title):s=='add'?b.added-a.added:!a.rating-!b.rating||(s=='hi'?b.rating-a.rating:a.rating-b.rating)))}
app.oninput=draw;draw()}
function view(r){app.innerHTML=`${pic(r,'hero')}<h1>${esc(r.title)}</h1><p>${badges(r)}</p>${source(r)}<p>${r.cats.map(esc).join(', ')}</p><p>${esc(r.desc)}</p>${[['Prep','prep'],['Cook','cook'],['Total','total'],['Serves','servings'],['Glass','glass'],['Garnish','garnish']].filter(x=>r[x[1]]).map(([a,k])=>`<b>${a}:</b> ${esc(r[k])} `).join('')}
<h2>Ingredients</h2><p>Tick what you need to buy.</p>${r.ing.map((x,i)=>`<label><input type="checkbox" data-i="${i}" ${S.some(s=>s.key==r.id+i&&!s.done)?'checked':''}> ${esc(x)}</label>`).join('')}
<h2>Method</h2><ol>${r.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><h2>Family notes</h2><p>${esc(r.notes)}</p><p>${esc(r.changes)}</p>${r.photos.slice(1).map(s=>`<img class="pic" src="${esc(s)}" alt="">`).join('')}${/^https?:/.test(r.url)?`<p><a href="${esc(r.url)}" target="_blank" rel="noopener">Original recipe</a></p>`:''}${r.pageImg?`<h2>Original Cookbook Page</h2><img class="thumb" src="${esc(r.pageImg)}" alt="Original page"><p><button id="zoom">Enlarge page</button></p><dialog id="big"><form method="dialog"><button>Close</button></form><img src="${esc(r.pageImg)}" alt="Original page"></dialog>`:''}<a class="btn" href="#/edit/${r.id}">Edit recipe</a> <button id="del">Delete recipe</button>`
app.onchange=async e=>{const i=e.target.dataset.i,key=r.id+i;S=S.filter(s=>s.key!=key);if(e.target.checked)S.push({key,name:r.ing[i],from:r.title});await save()}
if(r.pageImg)$('#zoom').onclick=()=>$('#big').showModal()
$('#del').onclick=async()=>{if(confirm('Delete this recipe?')){R=R.filter(x=>x!=r);await save();location.hash='#/'}}}
const shrink=(f,max=1200)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.8));URL.revokeObjectURL(i.src)};i.onerror=no;i.src=URL.createObjectURL(f)})
const lines=s=>s.split('\n').map(x=>x.trim()).filter(Boolean)
function fromText(t){const r=make({}),l=lines(t);r.title=l.shift()||'';let to='desc';for(const x of l){if(/^ingredients:?$/i.test(x))to='ing';else if(/^(method|instructions|directions|steps):?$/i.test(x))to='steps';else if(to=='desc')r.desc+=x+' ';else r[to].push(x.replace(/^([•*-]|\d+[.)](?=\s))\s*/,''))}return r}
const mins=s=>{const m=/^P.*?T(?:(\d+)H)?(?:(\d+)M)?/.exec(s||'');return m?[m[1]&&m[1]+' hr',m[2]&&m[2]+' min'].filter(Boolean).join(' '):''}
const plain=s=>new DOMParser().parseFromString(String(s??''),'text/html').body.textContent.trim()
const steps=x=>!x?[]:typeof x=='string'?lines(plain(x)):Array.isArray(x)?x.flatMap(steps):x.itemListElement?steps(x.itemListElement):[plain(x.text||x.name)]
function parse(html,url){const find=o=>!o||typeof o!='object'?null:[o['@type']].flat().includes('Recipe')?o:Object.values(o).map(find).find(Boolean)
for(const s of new DOMParser().parseFromString(html,'text/html').querySelectorAll('script[type="application/ld+json"]')){try{const d=find(JSON.parse(s.textContent));if(!d)continue;const im=[d.image].flat()[0]
return make({url,title:plain(d.name),desc:plain(d.description),image:im?.url||im||'',ing:[d.recipeIngredient||[]].flat().map(plain),steps:steps(d.recipeInstructions),prep:mins(d.prepTime),cook:mins(d.cookTime),total:mins(d.totalTime),servings:String([d.recipeYield].flat()[0]??'')})}catch{}}}
async function fetchRecipe(url){for(const u of [url,'https://api.allorigins.win/raw?url='+encodeURIComponent(url)]){try{const res=await fetch(u,{signal:AbortSignal.timeout(15000)});if(res.ok){const r=parse(await res.text(),url);if(r)return r}}catch{}}}
function edit(r,isNew,flags){const field=(k,t)=>`<label>${t}<input name="${k}" value="${esc(r[k])}"></label>`,area=(k,t,v=r[k])=>`<label>${t}<textarea name="${k}" rows="6">${esc(v)}</textarea></label>`
app.innerHTML=`${flags?`<h1>Check your scanned recipe</h1><div class="source"><b>Please check against the page:</b><ul>${flags.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div><img class="thumb" src="${esc(r.pageImg)}" alt="Scanned page">`:isNew?`<h1>Add a recipe</h1><h2>Import from a website</h2><input id="u" type="url" placeholder="Paste the recipe link"><p><button id="imp">Import</button> <span id="msg" role="status"></span></p><h2>Or paste the recipe text</h2><textarea id="t" rows="5" placeholder="Title on the first line, then Ingredients, then Method"></textarea><p><button id="txt">Sort into recipe</button></p><h2>Or type it in</h2>`:'<h1>Edit recipe</h1>'}<form>${field('title','Recipe name')}${area('desc','Description')}${area('ing','Ingredients, one per line',r.ing.join('\n'))}${area('steps','Method, one step per line',r.steps.join('\n'))}
<fieldset class="cats"><legend>Categories (choose any that fit)</legend>${CATS.map(c=>`<label><input type="checkbox" name="cats" value="${esc(c)}" ${r.cats.includes(c)?'checked':''}> ${esc(c)}</label>`).join('')}</fieldset>
<fieldset><legend>Recipe Book Source</legend><label>Book<select name="book">${opts([['','None'],...B.map(b=>[b.id,b.title]),['new','Add a new book']],r.book)}</select></label><details><summary>New book details</summary>${['Title','Author','Publisher','Edition'].map(t=>`<label>${t}<input name="nb${t}"></label>`).join('')}</details>${field('page','Page number')}${field('bookNote','Source notes')}</fieldset>
<label>Status<select name="status">${opts([['new','Not tried yet'],['loved','Tried & Loved']],r.status)}</select></label><label>Family rating (tried recipes)<select name="rating">${opts([0,1,2,3,4,5].map(n=>[n,n?stars(n):'Unrated']),r.rating)}</select></label><label><input type="checkbox" name="ezra" ${r.ezra?'checked':''}> Ezra Safe ⭐ (tried recipes)</label><label><input type="checkbox" name="fav" ${r.fav?'checked':''}> Favourite</label>
${field('prep','Prep time')}${field('cook','Cooking time')}${field('total','Total time')}${field('servings','Servings')}${field('glass','Glass (drinks)')}${field('garnish','Garnish (drinks)')}${field('url','Source link')}${area('notes','What we liked')}${area('changes','Changes we made')}<label>Add photos (the first is the cover)<input type="file" id="ph" accept="image/*" multiple></label><div id="phs" class="grid"></div><button>Save recipe</button></form>`
let photos=[...r.photos]
const show=()=>{$('#phs').innerHTML=photos.map((s,i)=>`<div><img class="pic" src="${esc(s)}" alt=""><button type="button" data-c="${i}">Use as cover</button> <button type="button" data-x="${i}">Remove</button></div>`).join('')};show()
$('#phs').onclick=e=>{const{c,x}=e.target.dataset;if(c)photos.unshift(...photos.splice(c,1));if(x)photos.splice(x,1);show()}
$('#ph').onchange=async e=>{for(const f of e.target.files){try{photos.unshift(await shrink(f))}catch{alert('That photo could not be read. Try a JPEG.')}}show()}
if(isNew){$('#imp').onclick=async()=>{const u=$('#u').value.trim();$('#msg').textContent='Importing…';const got=await fetchRecipe(u);if(got){edit(got,true);$('#msg').textContent='Imported. Check it, then press Save recipe below.'}else{$('#msg').textContent='This site would not allow import. Copy its text into the box below.';app.querySelector('[name=url]').value=u}}
$('#txt').onclick=()=>edit({...fromText($('#t').value),url:app.querySelector('[name=url]').value},true)}
$('form').onsubmit=async e=>{e.preventDefault();const d=new FormData(e.target),o=Object.fromEntries(d);if(!o.title.trim())return alert('Give the recipe a name first.')
if(o.book=='new'||(!o.book&&o.nbTitle)){if(!o.nbTitle.trim())return alert('Enter the new book title.');const b={id:crypto.randomUUID(),title:o.nbTitle.trim(),author:o.nbAuthor,publisher:o.nbPublisher,edition:o.nbEdition,notes:'',cover:''};B.push(b);o.book=b.id}
for(const k of ['nbTitle','nbAuthor','nbPublisher','nbEdition'])delete o[k]
const tried=o.status=='loved',n={...r,...o,cats:d.getAll('cats'),ing:lines(o.ing),steps:lines(o.steps),rating:tried?+o.rating:0,ezra:tried&&d.has('ezra'),fav:d.has('fav'),photos}
if(n.cats.some(c=>BAKE.includes(c))&&!n.cats.includes('Baking'))n.cats.push('Baking')
const i=R.findIndex(x=>x.id==n.id);i<0?R.push(n):R[i]=n;await save();location.hash='#/r/'+n.id}}
function shop(){const g={};for(const s of S){const m=/^([\d.]+)\s*(g|kg|ml|l|tbsp|tsp|cups?)?\s+(.+)$/i.exec(s.name),k=(s.done?1:0)+(m?(m[2]||'')+'|'+m[3]:s.name).toLowerCase();(g[k]??=[]).push({...s,m})}
app.innerHTML=`<h1>Shopping List</h1><form><input name="n" placeholder="Add an item" required><p><button>Add item</button></p></form>${Object.values(g).sort((a,b)=>!!a[0].done-!!b[0].done).map(a=>{const m=a[0].m,name=a.length>1&&m?`${+a.reduce((t,x)=>t+ +x.m[1],0).toFixed(2)}${m[2]||''} ${m[3]}`:a[0].name+(a.length>1?' ×'+a.length:''),k=esc(a.map(x=>x.key).join(','));return`<p class="${a[0].done?'done':''}"><input type="checkbox" data-k="${k}" ${a[0].done?'checked':''}> ${esc(name)} <small>${esc(a.map(x=>x.from&&`${x.name} for ${x.from}`).filter(Boolean).join('; '))}</small> <button data-d="${k}">Delete</button></p>`}).join('')}<button id="clr">Clear ticked items</button>`
const done=async()=>{await save();shop()}
$('form').onsubmit=e=>{e.preventDefault();S.push({key:crypto.randomUUID(),name:e.target.n.value});done()}
app.onchange=e=>{const k=e.target.dataset.k;if(k){S.forEach(s=>{if(k.split(',').includes(s.key))s.done=e.target.checked});done()}}
app.onclick=e=>{const k=e.target.dataset.d;if(k){S=S.filter(s=>!k.split(',').includes(s.key));done()}else if(e.target.id=='clr'){S=S.filter(s=>!s.done);done()}}}
function backup(){app.innerHTML=`<h1>Backup</h1><p>Recipes live only on this device. Save a backup often.</p><button id="ex">Download backup</button><label>Restore a backup (replaces everything here)<input type="file" id="im" accept=".json"></label>`
$('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({R,S,B})],{type:'application/json'}));a.download=`cookbook-${new Date().toISOString().slice(0,10)}.json`;a.click()}
$('#im').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d.R)||!Array.isArray(d.S))throw 0;if(!confirm('Replace this cookbook with the backup?'))return;R=d.R.map(make);S=d.S;B=d.B||[];await save();location.hash='#/'}catch{alert('That is not a cookbook backup.')}}}
const bookOf=r=>B.find(b=>b.id==r.book)
function source(r){const b=bookOf(r);return b||r.page?`<div class="source"><h2>Recipe Book Source</h2><p><b>Recipe Book:</b> ${b?`<a href="#/books/${b.id}">${esc(b.title)}</a>`:'Not set'}<br><b>Page:</b> ${esc(r.page)||'Not set'}</p>${[['Author',b?.author],['Publisher',b?.publisher],['Edition',b?.edition],['Notes',r.bookNote]].filter(x=>x[1]).map(([k,v])=>`${k}: ${esc(v)}<br>`).join('')}</div>`:''}
function books(id){const b=B.find(x=>x.id==id)||{}
app.innerHTML=`<h1>${b.id?esc(b.title):'My Recipe Books'}</h1>${b.id?`${b.cover?`<img class="thumb" src="${esc(b.cover)}" alt="Cover">`:''}${cards(R.filter(r=>r.book==id))}`:`<div class="grid">${B.map(x=>`<a class="card" href="#/books/${x.id}">${x.cover?`<img class="pic" src="${esc(x.cover)}" alt="">`:'<div class="pic">📚</div>'}<h3>${esc(x.title)}</h3><p>${esc(x.author)}</p></a>`).join('')}</div>`}
<h2>${b.id?'Edit this book':'Add a book'}</h2><form>${[['title','Title'],['author','Author'],['publisher','Publisher'],['edition','Edition'],['notes','Notes']].map(([k,t])=>`<label>${t}<input name="${k}" value="${esc(b[k])}" ${k=='title'?'required':''}></label>`).join('')}<label>Cover photo<input type="file" id="cv" accept="image/*"></label><button>Save book</button> ${b.id?'<button type="button" id="rm">Delete book</button>':''}</form>`
let cover=b.cover||'';$('#cv').onchange=async e=>{try{cover=await shrink(e.target.files[0],600)}catch{alert('That photo could not be read.')}}
$('form').onsubmit=async e=>{e.preventDefault();const n={...b,...Object.fromEntries(new FormData(e.target)),id:b.id||crypto.randomUUID(),cover};b.id?B[B.indexOf(b)]=n:B.push(n);await save();books(b.id&&id)}
if(b.id)$('#rm').onclick=async()=>{if(confirm('Delete this book? Its recipes are kept.')){B=B.filter(x=>x!=b);await save();location.hash='#/books'}}}
function scan(){let img
app.innerHTML=`<h1>📷 Scan a Recipe Book</h1><p>Lay the page flat in good light and fill the frame.</p><label>Take a photo<input type="file" accept="image/*" capture="environment" class="f"></label><label>Or choose an existing photo<input type="file" accept="image/*" class="f"></label><div id="adj" hidden><canvas id="cv"></canvas><button id="rot">Rotate</button>${['Top','Bottom','Left','Right'].map(t=>`<label>Trim ${t.toLowerCase()}<input type="range" id="${t}" max="45" value="0"></label>`).join('')}<p>Blurry? Choose or take another photo above.</p><button id="go">Read recipe</button> <p id="msg" role="status"></p></div>`
let turn=0;const c=$('#cv')
const draw=()=>{const side=turn%2,w=side?img.height:img.width,h=side?img.width:img.height,full=document.createElement('canvas');full.width=w;full.height=h;const x=full.getContext('2d');x.translate(w/2,h/2);x.rotate(turn*Math.PI/2);x.drawImage(img,-img.width/2,-img.height/2)
const[t,b,l,r]=['Top','Bottom','Left','Right'].map(i=>$('#'+i).value/100);c.width=w*(1-l-r);c.height=h*(1-t-b);c.getContext('2d').drawImage(full,-w*l,-h*t)}
app.querySelectorAll('.f').forEach(f=>f.onchange=async()=>{if(!f.files[0])return;try{const i=new Image();i.src=await shrink(f.files[0],2000);await i.decode();img=i;turn=0;$('#adj').hidden=false;draw()}catch{alert('That photo could not be processed. Try another one.')}})
app.oninput=e=>{if(e.target.type=='range')draw()}
$('#rot').onclick=()=>{turn=(turn+1)%4;draw()}
$('#go').onclick=async()=>{const msg=$('#msg'),pageImg=c.toDataURL('image/jpeg',.82),here=location.hash;$('#go').disabled=true;msg.textContent='Reading the page. The first time can take a minute…'
let text='',flags=[]
try{const{createWorker}=await import('tesseract.js'),w=await createWorker('eng'),{data}=await w.recognize(c);await w.terminate();text=data.text;flags=(data.lines||[]).filter(l=>l.confidence<75&&l.text.trim()).map(l=>'Unclear line: '+l.text.trim())}catch{flags=['The page could not be read. Check your internet connection and retake it, or type the recipe in. Your photo is kept.']}
if(location.hash!=here)return
const p=parseScan(text);for(const[k,n]of[['title','title'],['ing','ingredients'],['steps','method']])if(!p[k].length)flags.push('No '+n+' found')
flags.push('Compare every quantity, temperature and time with the page')
app.oninput=null;scrollTo(0,0);edit(make({...p,pageImg}),true,flags)}}
function route(){app.onchange=app.oninput=app.onclick=null;const[,p,a,q]=location.hash.split('/'),r=R.find(x=>x.id==a);scrollTo(0,0)
p=='scan'?scan():p=='books'?books(a):p=='list'?list(a,decodeURIComponent(q||'')):p=='r'&&r?view(r):p=='edit'?edit(r||make({}),!r):p=='shop'?shop():p=='backup'?backup():home()}
const open=indexedDB.open('cookbook',1);open.onupgradeneeded=()=>open.result.createObjectStore('kv')
db=await req(open);const d=await req(store().get('data'))
if(d)({R,S,B=[]}=d);else{R=[make({title:'Tomato & Basil Pasta',cats:['Main Meals','Vegetarian Meals'],status:'loved',rating:5,ezra:true,ing:['200 g spaghetti','400 g chopped tomatoes','1 garlic clove','Fresh basil'],steps:['Boil the spaghetti.','Simmer garlic and tomatoes for 10 minutes.','Toss together with basil.'],servings:'2'}),make({title:'Lemon Drizzle Cake',cats:['Baking','Cakes','Vegetarian Meals'],ing:['200 g butter','200 g sugar','200 g self-raising flour','4 eggs','2 lemons'],steps:['Heat oven to 180°C (160°C fan).','Beat butter and sugar, then add eggs, flour and zest.','Bake for 45 minutes.','Pour over lemon juice mixed with a little sugar.']}),make({title:'Berry Mint Cooler',cats:['Mocktails'],glass:'Tall glass',garnish:'Mint',ing:['100 g berries','250 ml sparkling water','Mint'],steps:['Crush berries with mint.','Top with sparkling water.']})];await save()}
navigator.storage?.persist?.();onhashchange=route;route()
if(import.meta.env.PROD)navigator.serviceWorker?.register('./sw.js')
