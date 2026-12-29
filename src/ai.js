export async function readAI(url,code,pageImg){let res
try{res=await fetch(url,{method:'POST',headers:{'content-type':'application/json','x-family-code':code},body:JSON.stringify({image:pageImg.split(',')[1]}),signal:AbortSignal.timeout(90000)})}catch{throw Error('the AI service could not be reached. Check your internet and the Worker address')}
const d=await res.json().catch(()=>({}));if(!res.ok)throw Error(d.error||'the AI service failed')
const list=a=>Array.isArray(a)?a.map(String):[],ing=list(d.ingredients),steps=list(d.method).map(s=>s.replace(/^\d+[.)]\s+/,''))
const recipe={title:d.title||'',ing,steps,prep:d.prep_time||'',cook:d.cook_time||'',total:d.total_time||'',servings:d.servings||'',page:d.page_number||'',desc:[d.temperature&&'Temperature: '+d.temperature,d.notes].filter(Boolean).join('. ')}
const flags=list(d.needs_checking).map(f=>'Check: '+f);if(!recipe.title)flags.push('No title found');if(!ing.length)flags.push('No ingredients found');if(!steps.length)flags.push('No method found')
flags.push('Compare quantities, temperatures and times with the page, and confirm the book and page number')
const raw=[recipe.title,'Ingredients',...ing,'Method',...steps].join('\n')
return{recipe,flags,raw}}
