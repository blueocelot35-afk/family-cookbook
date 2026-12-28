export function parseScan(text){const r={title:'',desc:'',ing:[],steps:[],prep:'',cook:'',total:'',servings:''};let to='',m
for(const x of text.split('\n').map(s=>s.trim()).filter(s=>s.length>1)){
if(/^(ingredients|you will need)\b:?$/i.test(x)){to='ing';continue}
if(/^(method|instructions|directions|preparation)\b:?$/i.test(x)){to='steps';continue}
if(m=/^(serves|makes)\s*:?\s*(.+)/i.exec(x)){r.servings=m[2];continue}
if(m=/^(prep|preparation|cook|cooking|total)(?: time)?\s*:?\s+(\d.*)/i.exec(x)){r[m[1][0].toLowerCase()=='p'?'prep':m[1][0].toLowerCase()=='c'?'cook':'total']=m[2];continue}
if(!r.title){r.title=x;continue}
const qty=/^([\d½¼¾⅓⅔]|a (pinch|handful|knob) )/i.test(x)&&x.length<60&&!/^\d+[.)]\s/.test(x)
const k=to||(qty?'ing':/^\d+[.)]\s/.test(x)||x.length>60?'steps':'desc')
if(k=='ing')r.ing.push(x.replace(/^[•*-]\s*/,''))
else if(k=='desc')r.desc+=x+' '
else{const last=r.steps.at(-1);if(last&&!/[.!?]$/.test(last)&&!/^\d+[.)]\s/.test(x))r.steps[r.steps.length-1]+=' '+x;else r.steps.push(x.replace(/^\d+[.)]\s*/,''))}}
return r}
