const NUM='(?:\\d+\\s+\\d/\\d|\\d+(?:[./]\\d+)?(?:\\s?[½¼¾⅓⅔])?|[½¼¾⅓⅔]|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|half(?: an?)?|an?)'
const UNIT='(?:grams?|kilograms?|millilitres?|cl|pints?|fl\\.? ?oz|kg|g|mg|ml|litres?|l|tablespoons?|tbsp|teaspoons?|tsp|cups?|oz|lb|pinch(?:es)?|handfuls?|cloves?)(?!\\p{L})'
const PART='(?:half|some|(?:the )?remaining|(?:the )?rest of|a little|a bit of|(?:the )?reserved|extra|more|most of|(?:a )?quarter of|(?:a )?third of)\\s+(?:an?\\s+)?(?:of\\s+)?(?:the\\s+)?'
const lead=new RegExp(`^(${NUM}(?![\\p{L}])\\s*(?:x\\s*)?(?:${UNIT}\\s*)?(?:of\\s+)?)?`,'iu')
const forms=w=>[w,w+'s',w+'es',w.replace(/s$/,''),w.replace(/es$/,'')].filter(v=>v.length>2)
export function methodParts(steps,ings){
const list=ings.map(t=>{const full=t.replace(/\(.*?\)/g,'').replace(/\/\s*[\d.½¼¾]+\s*(fl ?oz|oz|lb)\b/i,'').replace(/\s+/g,' ').split(/,| to | for /)[0].trim(),qty=full.match(lead)[0],name=full.slice(qty.length).toLowerCase().replace(/\s+cloves?$/,'')
return{full,qty,name,head:name.replace(/^(large|medium|small) /,'').split(' ').at(-1)}})
const alias=new Map(),add=(k,x)=>forms(k).forEach(v=>alias.set(v,alias.has(v)&&alias.get(v)!==x?null:x))
for(const x of list){add(x.name,x);if(!['powder','leaves','juice','zest'].includes(x.head))add(x.head,x)}
const citrus=list.filter(x=>x.qty&&/^(lemon|lime|orange)s?$/.test(x.head)),used=new Set()
const names=[...alias.keys()].sort((a,b)=>b.length-a.length).map(v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')||'(?!)'
const zest=`(?:the\\s+)?(?:(?<fruit>lemon|lime|orange)\\s+)?(?<form>zest and juice|zest|juice)(?!\\p{L}|\\s+of\\s|\\s+(?:the|an?|\\d)\\s)`
const re=new RegExp(`(?<![\\p{L}\\d°.-])(?:(?<part>${PART})?(?:${zest}|(?<amt>${NUM}\\s*(?:${UNIT}\\s*)?(?:of\\s+)?(?:the\\s+)?(?:(?:plain|softened|melted|chopped|grated|large|medium|small|fresh|unsalted|salted|caster|free-range)\\s+){0,2})?(?<art>the\\s+)?(?<name>${names})(?![\\p{L}-])(?!\\s+(?:mixture|icing|cream|wash|syrup|curd|tin|paper|thermometer))))|(?<measure>(?<![\\p{L}\\d°.])${NUM}\\s*${UNIT}(?:\\s+of\\s+(?!the |this |that |it)[\\p{L}-]+)?)`,'giu')
return steps.map(step=>{const out=[];let at=0
const put=(from,to,pre,bold,kind=1)=>{out.push([step.slice(at,from)+pre,0],[bold,kind]);at=to}
for(const m of step.matchAll(re)){const g=m.groups,end=m.index+m[0].length,before=step.slice(0,m.index)
if(g.part)continue
if(g.measure){put(m.index,end,'',m[0],2);continue}
if(g.form){const own=alias.get(((g.fruit||'')+' '+g.form).trim().toLowerCase()),c=citrus.filter(x=>!g.fruit||forms(x.head).includes(g.fruit.toLowerCase()))
if(own){put(m.index,end,'',own.qty?own.full:m[0]);continue}
if(c.length!=1||(!g.fruit&&!/(^|,|\b(and|the|add|over))\s*$/i.test(before)))continue
const key=c[0].name+g.form.toLowerCase()
if(!used.has(key)){used.add(key);put(m.index,end,`${m.index?'the':'The'} ${g.form.toLowerCase()} of `,c[0].full)}continue}
const x=alias.get(g.name.toLowerCase());if(!x)continue
if(g.amt){used.add(x.name);put(m.index,end,'',m[0],2);continue}
if(/\b(icing|peanut|brown|caster|plain|coconut|rice|almond|olive)\s+$/i.test(before))continue
if(!x.qty||used.has(x.name)){put(end-g.name.length,end,'',g.name);continue}
used.add(x.name);put(m.index,end,'',x.full)}
out.push([step.slice(at),0]);return out})}
export const AISLES=['Fruit & Vegetables','Meat & Fish','Dairy & Eggs','Bakery','Cupboard & Dry Goods','Herbs, Spices & Seasonings','Frozen','Drinks','Baking Supplies','Other']
const RULES=[[6,'frozen|ice cream'],[0,'(lemon|lime) juice|(red|green|yellow|bell) pepper|spring onion|green bean'],[4,'tinned|canned|cans?|chopped tomato(es)?|passata|pur[eé]e|coconut milk|peanut butter|noodles?|stock|sauce|vinegar'],[7,'juice|water|wine|rum|gin|vodka|whisky|tequila|liqueur|cola|lemonade|coffee|tea|squash drink'],[5,'salt|pepper|basil|mint|parsley|coriander|cumin|cinnamon|paprika|oregano|thyme|rosemary|nutmeg|turmeric|ginger powder|spices?|seasoning|dried herbs'],[8,'flour|sugar|baking (powder|soda)|bicarbonate|yeast|vanilla|cocoa|chocolate( chips)?|icing|sprinkles'],[4,'pasta|spaghetti|penne|rice|oil|lentils?|beans|chickpeas|honey|syrup|oats|cereal|jam|mustard|mayonnaise|couscous'],[2,'milk|butter|cream|cheese|parmesan|cheddar|mozzarella|feta|yogh?urt|eggs?'],[1,'chicken|beef|pork|lamb|mince|bacon|sausages?|ham|turkey|fish|salmon|cod|tuna|prawns?'],[3,'bread|rolls?|buns?|wraps?|pittas?|bagels?|croissants?|tortillas?'],[0,'tomato(es)?|onions?|garlic|potato(es)?|carrots?|lemons?|limes?|oranges?|apples?|bananas?|berries|strawberr(y|ies)|raspberr(y|ies)|blueberr(y|ies)|mushrooms?|courgettes?|spinach|lettuce|cucumber|peppers|broccoli|avocados?|leeks?|celery|squash|aubergines?|ginger|chill(i|ies)|fruit|vegetables?|peas']]
export const aisle=name=>AISLES[RULES.find(([,w])=>new RegExp(`\\b(${w})\\b`,'i').test(name))?.[0]??9]

const FR={'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3},WORDS='one two three four five six seven eight nine ten eleven twelve'.split(' ')
const N='(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:\\.\\d+)?(?:\\s?[½¼¾⅓⅔])?|[½¼¾⅓⅔]|(?:'+WORDS.join('|')+')(?![a-z]))'
const val=s=>{const w=WORDS.indexOf(s.toLowerCase());if(w>=0)return w+1;return s.match(/\d+\/\d+|\d+(\.\d+)?|[½¼¾⅓⅔]/g).reduce((t,p)=>t+(FR[p]??(p.includes('/')?p.split('/')[0]/p.split('/')[1]:+p)),0)}
const show=n=>{if(n>=20)return String(Math.round(n));const w=Math.floor(n+.02),r=n-w;if(r<.02)return String(w);const f=Object.keys(FR).find(x=>Math.abs(FR[x]-r)<.02);return f?(w||'')+f:String(+n.toFixed(2))}
function scaleStart(line,f){if(f==1||/to taste|as needed|as required|pinch|handful|for greasing|for dusting|(g|kg|ml|l|oz|lb)\s*\/\s*\d|\(\s*[\d½¼¾⅓⅔]/i.test(line))return line
const m=new RegExp(`^(${N})(?:(\\s*(?:-|–|to)\\s*)(${N}))?`,'i').exec(line);if(!m)return line
let rest=line.slice(m[0].length);const amount=val(m[3]||m[1])*f
rest=rest.replace(/^(\s*(?:(?:lemon|lime|orange)\s+(?=wedge|slice))?)(cherry|cherries)\b/i,(_,sp)=>sp+(amount>1?'cherries':'cherry')).replace(/^(\s*(?:(?:lemon|lime|orange)\s+(?=wedge|slice))?)(cup|tin|can|clove|egg|lemon|lime|pint|shot|measure|part|ounce|dash|splash|wedge|slice|sprig)(?:es|s)?\b(?!\s+(?:wedge|slice|juice|wheel|twist|white|yolk))/i,(_,sp,w)=>sp+w+(amount>1?(/sh$/i.test(w)?'es':'s'):''))
return show(val(m[1])*f)+(m[3]?m[2]+show(val(m[3])*f):'')+rest}
const LIQUID='(?:ml|millilitres?|cl|centilitres?|litres?|l|fl\\.? ?oz|oz|ounces?|shots?|measures?|parts?|tsp|teaspoons?|tbsp|tablespoons?|cups?|dash(?:es)?|splash(?:es)?)(?![a-z])'
export function scaleLine(line,f){if(f==1||/to taste|as needed|as required|^\W*\d+\s*:\s*\d/i.test(line))return line
const bullet=line.match(/^[\s•▢*·-]*/)[0]
let t=line.slice(bullet.length).replace(/⁄/g,'/').replace(/⅛/g,'1/8').replace(/^\.(\d)/,'0.$1').replace(/^(\d+)(?:\s*(?:and|&)\s*|-)(\d\/\d)/,'$1 $2')
const num=x=>scaleStart(x,f)
const two=new RegExp(`^(${N}\\s*${LIQUID})(\\s*/\\s*|\\s*\\(\\s*)(${N}\\s*${LIQUID})(\\s*\\))?(.*)$`,'i').exec(t)
if(two&&!/\b(tin|can|bottle|carton)s?\b/i.test(t))return bullet+num(two[1])+two[2]+num(two[3])+(two[4]||'')+two[5]
const end=new RegExp(`^([^\\d½¼¾⅓⅔]+?[\\s:–—-]+)(${N}\\s*${LIQUID})$`,'i').exec(t)
if(end&&!/\b(a|an|of|to)\s+$/i.test(end[1]))return bullet+end[1]+num(end[2])
const out=scaleStart(t,f);return out==t?line:bullet+out}
