const NUM='(?:\\d+(?:[./]\\d+)?(?:\\s?[½¼¾⅓⅔])?|[½¼¾⅓⅔]|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|half(?: an?)?|an?)'
const UNIT='(?:kg|g|mg|ml|litres?|l|tablespoons?|tbsp|teaspoons?|tsp|cups?|oz|lb|pinch(?:es)?|handfuls?|cloves?)(?!\\p{L})'
const PART='(?:half|some|(?:the )?remaining|(?:the )?rest of|a little|a bit of|(?:the )?reserved|extra|more|most of|(?:a )?quarter of|(?:a )?third of)\\s+(?:an?\\s+)?(?:of\\s+)?(?:the\\s+)?'
const lead=new RegExp(`^(${NUM}(?![\\p{L}])\\s*(?:x\\s*)?(?:${UNIT}\\s*)?(?:of\\s+)?)?`,'iu')
const forms=w=>[w,w+'s',w+'es',w.replace(/s$/,''),w.replace(/es$/,'')].filter(v=>v.length>2)
export function methodParts(steps,ings){
const list=ings.map(t=>{const full=t.replace(/\(.*?\)/g,'').split(/,| to | for /)[0].trim(),qty=full.match(lead)[0],name=full.slice(qty.length).toLowerCase().replace(/\s+cloves?$/,'')
return{full,qty,name,head:name.replace(/^(large|medium|small) /,'').split(' ').at(-1)}})
const alias=new Map(),add=(k,x)=>forms(k).forEach(v=>alias.set(v,alias.has(v)&&alias.get(v)!==x?null:x))
for(const x of list){add(x.name,x);if(!['powder','leaves','juice','zest'].includes(x.head))add(x.head,x)}
const citrus=list.filter(x=>x.qty&&/^(lemon|lime|orange)s?$/.test(x.head)),used=new Set()
const names=[...alias.keys()].sort((a,b)=>b.length-a.length).map(v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')||'(?!)'
const zest=`(?:the\\s+)?(?:(?<fruit>lemon|lime|orange)\\s+)?(?<form>zest and juice|zest|juice)(?!\\p{L}|\\s+of\\s|\\s+(?:the|an?|\\d)\\s)`
const re=new RegExp(`(?<![\\p{L}\\d°.-])(?:(?<part>${PART})?(?:${zest}|(?<amt>${NUM}\\s*(?:${UNIT}\\s*)?(?:of\\s+)?(?:the\\s+)?)?(?<art>the\\s+)?(?<name>${names})(?![\\p{L}-])(?!\\s+(?:mixture|icing|cream|wash|syrup|curd|tin|paper|thermometer))))|(?<measure>(?<![\\p{L}\\d°.])${NUM}\\s*${UNIT}(?:\\s+of\\s+(?!the |this |that |it)[\\p{L}-]+)?)`,'giu')
return steps.map(step=>{const out=[];let at=0
const put=(from,to,pre,bold)=>{out.push([step.slice(at,from)+pre,0],[bold,1]);at=to}
for(const m of step.matchAll(re)){const g=m.groups,end=m.index+m[0].length,before=step.slice(0,m.index)
if(g.part)continue
if(g.measure){put(m.index,end,'',m[0]);continue}
if(g.form){const own=alias.get(((g.fruit||'')+' '+g.form).trim().toLowerCase()),c=citrus.filter(x=>!g.fruit||forms(x.head).includes(g.fruit.toLowerCase()))
if(own){put(m.index,end,'',own.qty?own.full:m[0]);continue}
if(c.length!=1||(!g.fruit&&!/(^|,|\b(and|the|add|over))\s*$/i.test(before)))continue
const key=c[0].name+g.form.toLowerCase()
if(!used.has(key)){used.add(key);put(m.index,end,`${m.index?'the':'The'} ${g.form.toLowerCase()} of `,c[0].full)}continue}
const x=alias.get(g.name.toLowerCase());if(!x)continue
if(g.amt){used.add(x.name);put(m.index,end,'',m[0]);continue}
if(/\b(icing|peanut|brown|caster|plain|coconut|rice|almond|olive)\s+$/i.test(before))continue
if(!x.qty||used.has(x.name)){put(end-g.name.length,end,'',g.name);continue}
used.add(x.name);put(m.index,end,'',x.full)}
out.push([step.slice(at),0]);return out})}
export const AISLES=['Fruit & Vegetables','Meat & Fish','Dairy & Eggs','Bakery','Cupboard & Dry Goods','Herbs, Spices & Seasonings','Frozen','Drinks','Baking Supplies','Other']
const RULES=[[6,'frozen|ice cream'],[0,'(lemon|lime) juice|(red|green|yellow|bell) pepper|spring onion|green bean'],[4,'tinned|canned|cans?|chopped tomato(es)?|passata|pur[eé]e|coconut milk|peanut butter|noodles?|stock|sauce|vinegar'],[7,'juice|water|wine|rum|gin|vodka|whisky|tequila|liqueur|cola|lemonade|coffee|tea|squash drink'],[5,'salt|pepper|basil|mint|parsley|coriander|cumin|cinnamon|paprika|oregano|thyme|rosemary|nutmeg|turmeric|ginger powder|spices?|seasoning|dried herbs'],[8,'flour|sugar|baking (powder|soda)|bicarbonate|yeast|vanilla|cocoa|chocolate( chips)?|icing|sprinkles'],[4,'pasta|spaghetti|penne|rice|oil|lentils?|beans|chickpeas|honey|syrup|oats|cereal|jam|mustard|mayonnaise|couscous'],[2,'milk|butter|cream|cheese|parmesan|cheddar|mozzarella|feta|yogh?urt|eggs?'],[1,'chicken|beef|pork|lamb|mince|bacon|sausages?|ham|turkey|fish|salmon|cod|tuna|prawns?'],[3,'bread|rolls?|buns?|wraps?|pittas?|bagels?|croissants?|tortillas?'],[0,'tomato(es)?|onions?|garlic|potato(es)?|carrots?|lemons?|limes?|oranges?|apples?|bananas?|berries|strawberr(y|ies)|raspberr(y|ies)|blueberr(y|ies)|mushrooms?|courgettes?|spinach|lettuce|cucumber|peppers|broccoli|avocados?|leeks?|celery|squash|aubergines?|ginger|chill(i|ies)|fruit|vegetables?|peas']]
export const aisle=name=>AISLES[RULES.find(([,w])=>new RegExp(`\\b(${w})\\b`,'i').test(name))?.[0]??9]
