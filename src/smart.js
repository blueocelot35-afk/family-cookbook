const NUM='(?:\\d+(?:[./]\\d+)?(?:\\s?[½¼¾⅓⅔])?|[½¼¾⅓⅔]|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|half(?: an?)?|an?)'
const UNIT='(?:kg|g|mg|ml|litres?|l|tablespoons?|tbsp|teaspoons?|tsp|cups?|oz|lb|pinch(?:es)?|handfuls?|cloves?)(?!\\p{L})'
const lead=new RegExp(`^(?:${NUM}(?![\\p{L}])\\s*(?:x\\s*)?)?(?:${UNIT}\\s*)?(?:of\\s+)?(?:(?:large|medium|small|fresh)\\s+)?`,'iu')
export function boldParts(step,ings){const names=new Set()
for(const i of ings){const n=i.toLowerCase().replace(/\(.*?\)/g,'').split(/,| to | for /)[0].trim().replace(lead,'').replace(/\s+cloves?$/,'').trim()
for(const w of [n,n.split(' ').at(-1)]){if(w.length<3||['taste','serve','mix','leaves','powder'].includes(w))continue
for(const v of [w,w+'s',w+'es',w.replace(/s$/,''),w.replace(/es$/,'')])if(v.length>2)names.add(v)}}
const alt=[...names].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')
const measured=`${NUM}\\s*${UNIT}(?:\\s+of\\s+(?!the |this |that |it)[\\p{L}-]+)?`
const named=alt?`(?:${NUM}\\s*(?:${UNIT}\\s*)?(?:of\\s+)?(?:the\\s+)?)?(?:${alt})(?!\\p{L})|`:''
const re=new RegExp(`(?<![\\p{L}\\d°.])(?:${named}${measured})`,'giu'),out=[];let at=0
for(const m of step.matchAll(re)){out.push([step.slice(at,m.index),0],[m[0],1]);at=m.index+m[0].length}
out.push([step.slice(at),0]);return out}
export const AISLES=['Fruit & Vegetables','Meat & Fish','Dairy & Eggs','Bakery','Cupboard & Dry Goods','Herbs, Spices & Seasonings','Frozen','Drinks','Baking Supplies','Other']
const RULES=[[6,'frozen|ice cream'],[0,'(lemon|lime) juice|(red|green|yellow|bell) pepper|spring onion|green bean'],[4,'tinned|canned|cans?|chopped tomato(es)?|passata|pur[eé]e|coconut milk|peanut butter|noodles?|stock|sauce|vinegar'],[7,'juice|water|wine|rum|gin|vodka|whisky|tequila|liqueur|cola|lemonade|coffee|tea|squash drink'],[5,'salt|pepper|basil|mint|parsley|coriander|cumin|cinnamon|paprika|oregano|thyme|rosemary|nutmeg|turmeric|ginger powder|spices?|seasoning|dried herbs'],[8,'flour|sugar|baking (powder|soda)|bicarbonate|yeast|vanilla|cocoa|chocolate( chips)?|icing|sprinkles'],[4,'pasta|spaghetti|penne|rice|oil|lentils?|beans|chickpeas|honey|syrup|oats|cereal|jam|mustard|mayonnaise|couscous'],[2,'milk|butter|cream|cheese|parmesan|cheddar|mozzarella|feta|yogh?urt|eggs?'],[1,'chicken|beef|pork|lamb|mince|bacon|sausages?|ham|turkey|fish|salmon|cod|tuna|prawns?'],[3,'bread|rolls?|buns?|wraps?|pittas?|bagels?|croissants?|tortillas?'],[0,'tomato(es)?|onions?|garlic|potato(es)?|carrots?|lemons?|limes?|oranges?|apples?|bananas?|berries|strawberr(y|ies)|raspberr(y|ies)|blueberr(y|ies)|mushrooms?|courgettes?|spinach|lettuce|cucumber|peppers|broccoli|avocados?|leeks?|celery|squash|aubergines?|ginger|chill(i|ies)|fruit|vegetables?|peas']]
export const aisle=name=>AISLES[RULES.find(([,w])=>new RegExp(`\\b(${w})\\b`,'i').test(name))?.[0]??9]
