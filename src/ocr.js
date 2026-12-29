const LIB='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'
const load=()=>window.Tesseract?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=()=>{s.remove();no(Error('the text reader could not be downloaded. Check your internet connection'))};document.head.append(s)})
function prepare(src){const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');x.drawImage(src,0,0)
const im=x.getImageData(0,0,c.width,c.height),d=im.data,hist=Array(256).fill(0)
for(let i=0;i<d.length;i+=4){const g=Math.round(.3*d[i]+.59*d[i+1]+.11*d[i+2]);d[i]=g;hist[g]++}
const at=f=>{let n=0,v=0;while(v<255&&(n+=hist[v])<f*d.length/4)v++;return v},lo=at(.02),hi=at(.98),k=255/Math.max(40,hi-lo)
for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=(d[i]-lo)*k
x.putImageData(im,0,0);return c}
export async function readPage(canvas,progress){progress('Preparing photograph…',.05);const img=prepare(canvas);let worker,timer
const work=async()=>{await load();worker=await window.Tesseract.createWorker('eng',1,{logger:m=>progress(m.status=='recognizing text'?'Reading text from photograph…':'Getting the text reader ready…',m.status=='recognizing text'?.2+.75*m.progress:.1),errorHandler:e=>console.error(e)})
return(await worker.recognize(img)).data}
try{return await Promise.race([work(),new Promise((_,no)=>timer=setTimeout(()=>no(Error('reading took too long')),120000))])}finally{clearTimeout(timer);worker?.terminate()}}
