const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const babel=require('@babel/core');
const path=require('node:path');
function load(file,fetchImpl=()=>{throw new Error('Unexpected network call')}){
 const src=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
 const code=babel.transformSync(src,{babelrc:false,configFile:false,plugins:['@babel/plugin-transform-modules-commonjs']}).code;
 const module={exports:{}};
 vm.runInNewContext(code,{module,exports:module.exports,require:()=>({}),fetch:fetchImpl,AbortController,setTimeout,clearTimeout,Date,Math,console},{filename:file});
 return module.exports;
}
test('backend URL normalization and validation',()=>{
 const {normalizeEndpoint,DEFAULT_AI_URL}=load('AIConnection.js');
 assert.equal(normalizeEndpoint(DEFAULT_AI_URL+'/chat/'),DEFAULT_AI_URL);
 assert.throws(()=>normalizeEndpoint('http://example.com'));
 assert.throws(()=>normalizeEndpoint('https://user:pass@example.com'));
 assert.throws(()=>normalizeEndpoint('https://example.com/chat?token=private'));
});
test('safe test uses only expected read and empty-message auth check',async()=>{
 const calls=[];
 const {testAIConnection,DEFAULT_AI_URL}=load('AIConnection.js',async(url,opts)=>{
  calls.push({url,method:opts.method,headers:opts.headers,body:opts.body});
  return opts.method==='GET'?{status:405,json:async()=>({error:'Method not allowed'})}:{status:400,json:async()=>({error:'Send between 1 and 20 messages.'})};
 });
 const result=await testAIConnection(DEFAULT_AI_URL,'test-token');
 assert.match(result,/token verified/);assert.equal(calls.length,2);
 assert.equal(calls[0].headers,undefined);assert.equal(calls[1].method,'POST');assert.equal(calls[1].body,'{"messages":[]}');
});
test('custom endpoint test never sends a credential or POST',async()=>{
 const calls=[];
 const {testAIConnection}=load('AIConnection.js',async(url,opts)=>{calls.push(opts);return {status:405,json:async()=>({error:'Method not allowed'})}});
 await testAIConnection('https://example.com','test-token');
 assert.equal(calls.length,1);assert.equal(calls[0].method,'GET');assert.equal(calls[0].headers,undefined);
});
test('safe test identifies rejected access token',async()=>{
 const {testAIConnection,DEFAULT_AI_URL}=load('AIConnection.js',async(url,opts)=>opts.method==='GET'?{status:405,json:async()=>({error:'Method not allowed'})}:{status:401,json:async()=>({})});
 await assert.rejects(testAIConnection(DEFAULT_AI_URL,'bad'),/token rejected/);
});
test('offline reset is date-based and every adjacent day has a different affirmation',()=>{
 const {offlinePlan}=load('DailyPlan.js');
 for(let day=1;day<=30;day++){
  const a=offlinePlan('2026-12-'+String(day).padStart(2,'0'));
  const b=offlinePlan('2026-12-'+String(day+1).padStart(2,'0'));
  assert.notEqual(a.quote,b.quote);assert.equal(a.priorities.length,3);
  assert.ok(a.morning&&a.movement&&a.meTime&&a.evening);
 }
});
