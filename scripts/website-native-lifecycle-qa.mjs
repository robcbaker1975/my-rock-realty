// Synthetic local-only test of the built application. No live provider credentials.
import {spawn} from 'node:child_process';
import {request,Agent} from 'node:http';
import assert from 'node:assert/strict';
import {setTimeout as sleep} from 'node:timers/promises';
const port=18643;
const child=spawn(process.execPath,['dist/index.js'],{
  env:{PATH:process.env.PATH||'',HOME:process.env.HOME||'',NODE_ENV:'production',PORT:String(port)},
  stdio:['ignore','pipe','pipe'],
});
let log='', exited=false;
for(const stream of [child.stdout,child.stderr]) stream.on('data',chunk=>{log=(log+chunk.toString()).slice(-16000)});
const exit=new Promise((resolve,reject)=>{
  child.once('error',reject);
  child.once('exit',(code,signal)=>{exited=true;resolve({code,signal})});
});
const agent=new Agent({keepAlive:true,maxSockets:1});
const call=(path,method='GET',body,keepAlive=false)=>new Promise((resolve,reject)=>{
  const req=request({host:'127.0.0.1',port,path,method,agent:keepAlive?agent:false,
    headers:body===undefined?{}:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}},res=>{
    const parts=[];res.on('data',c=>parts.push(c));res.on('error',reject);
    res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(parts).toString('utf8')}));
  });
  req.setTimeout(2500,()=>req.destroy(Error('local request timeout')));
  req.on('error',reject);req.end(body);
});
async function boot(){
  for(let i=0;i<60;i++){
    if(exited) throw Error('local server ended before readiness');
    try{const r=await call('/api/website-health');if(r.status===200)return r;}catch{}
    await sleep(250);
  }
  throw Error('local website readiness not verified');
}
try{
  let r=await boot();
  assert.deepEqual(JSON.parse(r.body),{status:'serving'});
  assert.equal(r.headers['cache-control'],'no-store');
  assert.match(r.headers['x-robots-tag'],/noindex/);
  r=await call('/api/website-health','HEAD');assert.equal(r.status,200);assert.equal(r.body,'');
  r=await call('/api/website-health','POST','{}');assert.equal(r.status,405);assert.equal(r.headers.allow,'GET, HEAD');
  console.log('PASS actual built health route: minimal GET/HEAD, no-store, POST denied');
  r=await call('/api/trpc/contact.submit','POST',JSON.stringify({json:{name:'Synthetic QA',email:'qa@example.invalid',interests:[]}}));
  assert.equal(r.status,503);assert.equal(JSON.parse(r.body).error.json.data.code,'SERVICE_UNAVAILABLE');assert.doesNotMatch(r.body,/_diag/);
  console.log('PASS actual built validated synthetic inquiry held without delivery credentials');
  r=await call('/api/website-health','GET',undefined,true);assert.equal(r.status,200);
  // Keep the HTTP agent open while sending SIGTERM; native server must close it.
  child.kill('SIGTERM');
  let timer;
  const result=await Promise.race([exit,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('native shutdown deadline exceeded')),23000)})]).finally(()=>clearTimeout(timer));
  assert.deepEqual(result,{code:0,signal:null});assert.match(log,/\[Website\] Shutdown: DRAINED active: 0/);
  agent.destroy();
  await assert.rejects(call('/api/website-health'));
  console.log('PASS actual built-server SIGTERM with keep-alive, verified drain and connection closed');
}finally{
  agent.destroy();
  if(!exited){child.kill('SIGKILL');await exit.catch(()=>{})}
}
