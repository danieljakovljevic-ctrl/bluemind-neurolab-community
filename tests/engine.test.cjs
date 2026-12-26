const assert=require("node:assert/strict");const N=require("../engine.js");
const data=N.parseCSV(N.example()),prep=N.prepare(data,42,.2),m=N.create(2,[8,8],42),initial=N.metric(m,prep.test);let h=[];
const record=()=>{let tr=N.metric(m,prep.train),te=N.metric(m,prep.test);h.push({epoch:m.epoch,trainLoss:tr.loss,testLoss:te.loss,trainAccuracy:tr.accuracy,testAccuracy:te.accuracy})};
record();for(let i=0;i<300;i++){N.trainEpoch(m,prep.train,.2);record()}
const snap=N.snapshot(m,prep,.2,h),restored=N.restore(JSON.parse(JSON.stringify(snap)),data);
assert.deepEqual(restored.model,m);assert.equal(prep.train.length+prep.test.length,data.data.length);
for(let i=0;i<200;i++){N.trainEpoch(m,prep.train,.2);N.trainEpoch(restored.model,restored.prepared.train,.2);record()}
assert.deepEqual(restored.model,m);const end=N.metric(m,prep.test);assert(end.loss<initial.loss);assert(end.accuracy>.85);
assert.throws(()=>N.restore(snap,N.parseCSV(N.example(11))),/dataset differs/);assert.throws(()=>N.parseCSV("x,label\n2,1"),/20/);assert.throws(()=>N.create(2,[0],42),/hidden/);
let broken=JSON.parse(JSON.stringify(snap));broken.model.layers[0].w[0][0]=null;assert.throws(()=>N.restore(broken,data),/weights/);
console.log(JSON.stringify({initial,end,epoch:m.epoch,train:prep.train.length,holdout:prep.test.length,checkpointReplay:"exact match",negativeTests:"pass"},null,2));
