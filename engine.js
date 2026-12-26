/* NeuroLab Community — independent educational neural-network implementation. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.NeuroLab=api})(typeof globalThis!=="undefined"?globalThis:this,()=>{
"use strict";
function ensure(ok,msg){if(!ok)throw new Error(msg)}
function rng(seed){let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function parseCSV(text){
 ensure(typeof text==="string"&&text.length<=2_000_000,"CSV must be at most 2 MB.");
 const lines=text.replace(/^\uFEFF/,"").trim().split(/\r?\n/).filter(l=>l.trim());
 ensure(lines.length>=21&&lines.length<=20001,"Use 20–20,000 examples plus a header.");
 const head=lines[0].split(",").map(x=>x.trim());
 ensure(head.length>=2&&head.length<=33&&head.at(-1)==="label"&&new Set(head).size===head.length&&head.every(Boolean),"Use unique numeric feature columns; final column must be label.");
 const data=lines.slice(1).map((line,i)=>{
  const fields=line.split(",").map(x=>x.trim());
  ensure(fields.length===head.length&&fields.every(x=>x!==""),"Invalid CSV row "+(i+2));
  const values=fields.map(Number);ensure(values.every(Number.isFinite)&&values.every(v=>Math.abs(v)<=1e12),"Non-finite or oversized number at row "+(i+2));
  const y=values.pop();ensure(y===0||y===1,"Label must be 0 or 1 at row "+(i+2));return{x:values,y};
 });
 ensure([0,1].every(y=>data.filter(r=>r.y===y).length>=5),"At least five examples of each class are required.");
 return {features:head.slice(0,-1),data};
}
function example(seed=19,n=240){const r=rng(seed);let csv="x1,x2,label\n";for(let i=0;i<n;i++){let x=r()*2-1,y=r()*2-1;csv+=x.toFixed(7)+","+y.toFixed(7)+","+Number((x>=0)!==(y>=0))+"\n"}return csv}
function signature(dataset){let h=2166136261;const s=JSON.stringify(dataset);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,"0")}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function prepare(dataset,seed,testFraction){
 ensure(Number.isInteger(seed)&&seed>=0&&seed<=4294967295,"Seed must be an unsigned integer.");
 ensure(testFraction>=0.1&&testFraction<=0.4,"Test split must be 10–40%.");
 const r=rng(seed),train=[],test=[];
 for(const y of [0,1]){const rows=shuffle(dataset.data.filter(a=>a.y===y),r);const n=Math.max(1,Math.min(rows.length-1,Math.round(rows.length*testFraction)));test.push(...rows.slice(0,n));train.push(...rows.slice(n))}
 shuffle(train,r);shuffle(test,r);
 let means=dataset.features.map((_,j)=>train.reduce((s,t)=>s+t.x[j],0)/train.length);
 let scales=means.map((m,j)=>Math.sqrt(train.reduce((s,t)=>s+(t.x[j]-m)**2,0)/train.length)||1);
 const transform=rows=>rows.map(a=>({x:a.x.map((v,j)=>(v-means[j])/scales[j]),y:a.y}));
 return {train:transform(train),test:transform(test),means,scales,features:dataset.features,signature:signature(dataset),seed,testFraction};
}
function create(input,hidden,seed){
 ensure(Number.isInteger(input)&&input>=1&&input<=32,"Input width must be 1–32.");
 ensure(Array.isArray(hidden)&&hidden.length>=1&&hidden.length<=3&&hidden.every(n=>Number.isInteger(n)&&n>=1&&n<=32),"Use 1–3 hidden layers, each 1–32 neurons.");
 const r=rng(seed),sizes=[input,...hidden,1];
 return {sizes,layers:sizes.slice(1).map((out,l)=>{let fan=sizes[l],bound=Math.sqrt(6/(fan+out));return{w:Array.from({length:out},()=>Array.from({length:fan},()=>((r()*2)-1)*bound)),b:Array(out).fill(0)}}),epoch:0};
}
const sigmoid=x=>x>=0?1/(1+Math.exp(-x)):Math.exp(x)/(1+Math.exp(x));
function forward(model,x){let acts=[x];for(let l=0;l<model.layers.length;l++){let {w,b}=model.layers[l];let a=w.map((row,i)=>{let z=row.reduce((s,v,j)=>s+v*acts[l][j],b[i]);return l===model.layers.length-1?sigmoid(z):Math.tanh(z)});acts.push(a)}return acts}
function metric(model,rows){let sum=0,correct=0;for(let {x,y} of rows){const p=forward(model,x).at(-1)[0],q=Math.min(1-1e-12,Math.max(1e-12,p));sum-=y*Math.log(q)+(1-y)*Math.log1p(-q);correct+=Number(Number(p>=.5)===y)}return {loss:sum/rows.length,accuracy:correct/rows.length}}
function trainEpoch(model,rows,lr){
 ensure(lr>0&&lr<=1,"Learning rate must be in (0, 1].");
 const grad=model.layers.map(({w,b})=>({w:w.map(row=>row.map(()=>0)),b:b.map(()=>0)}));
 for(let {x,y} of rows){
  const a=forward(model,x);let d=[a.at(-1)[0]-y];
  for(let l=model.layers.length-1;l>=0;l--){
   let g=grad[l],w=model.layers[l].w;
   for(let i=0;i<d.length;i++){g.b[i]+=d[i];for(let j=0;j<a[l].length;j++)g.w[i][j]+=d[i]*a[l][j]}
   if(l>0)d=a[l].map((v,j)=>w.reduce((s,row,i)=>s+row[j]*d[i],0)*(1-v*v));
  }
 }
 const step=lr/rows.length;model.layers.forEach(({w,b},l)=>w.forEach((row,i)=>{row.forEach((v,j)=>row[j]-=step*grad[l].w[i][j]);b[i]-=step*grad[l].b[i]}));model.epoch++;
 return model;
}
function snapshot(model,prepared,lr,history){return {format:"neurolab-community/1",model:JSON.parse(JSON.stringify(model)),signature:prepared.signature,features:prepared.features,means:prepared.means,scales:prepared.scales,seed:prepared.seed,testFraction:prepared.testFraction,lr,history:JSON.parse(JSON.stringify(history))}}
function restore(checkpoint,dataset){
 const c=checkpoint;
 ensure(c&&c.format==="neurolab-community/1"&&c.model&&Array.isArray(c.model.sizes),"Unsupported checkpoint.");
 const prep=prepare(dataset,c.seed,c.testFraction);
 ensure(c.signature===prep.signature&&JSON.stringify(c.features)===JSON.stringify(prep.features),"Checkpoint dataset differs. Load the original CSV first.");
 ensure(JSON.stringify(c.means)===JSON.stringify(prep.means)&&JSON.stringify(c.scales)===JSON.stringify(prep.scales),"Checkpoint preprocessing does not match.");
 const sizes=c.model.sizes;ensure(sizes[0]===prep.features.length&&sizes.at(-1)===1,"Incompatible network.");
 const expected=create(sizes[0],sizes.slice(1,-1),c.seed);
 ensure(Number.isSafeInteger(c.model.epoch)&&c.model.epoch>=0&&c.model.epoch<=100000,"Invalid checkpoint epoch.");
 ensure(Array.isArray(c.model.layers)&&c.model.layers.length===expected.layers.length,"Invalid checkpoint layers.");
 c.model.layers.forEach((l,i)=>{const e=expected.layers[i];ensure(l&&Array.isArray(l.w)&&l.w.length===e.w.length&&Array.isArray(l.b)&&l.b.length===e.b.length&&l.b.every(Number.isFinite)&&l.w.every((row,j)=>Array.isArray(row)&&row.length===e.w[j].length&&row.every(Number.isFinite)),"Invalid checkpoint weights.")});
 ensure(typeof c.lr==="number"&&c.lr>0&&c.lr<=1&&Array.isArray(c.history)&&c.history.length===c.model.epoch+1&&c.history.every((v,i)=>v&&v.epoch===i&&["trainLoss","testLoss","trainAccuracy","testAccuracy"].every(k=>Number.isFinite(v[k]))),"Invalid metrics or learning rate.");
 return {model:JSON.parse(JSON.stringify(c.model)),prepared:prep,lr:c.lr,history:JSON.parse(JSON.stringify(c.history))};
}
return {parseCSV,example,prepare,create,forward,metric,trainEpoch,snapshot,restore};
});
