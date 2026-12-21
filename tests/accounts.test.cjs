const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),babel=require('@babel/core'),path=require('node:path');
function load(file){
 const code=babel.transformSync(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),{babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx','@babel/plugin-transform-modules-commonjs']}).code;
 const module={exports:{}};
 vm.runInNewContext(code,{module,exports:module.exports,require:n=>n==='react'?{createContext:()=>({}),useContext:()=>null}:n==='react-native'?{StyleSheet:{create:x=>x}}:{},Date,Math,console},{filename:file});
 return module.exports;
}
function memory(){
 const values=new Map();
 return {values,getItem:async k=>values.get(k)??null,setItem:async(k,v)=>{values.set(k,v)},removeItem:async k=>{values.delete(k)},multiGet:async keys=>keys.map(k=>[k,values.get(k)??null]),multiSet:async pairs=>pairs.forEach(([k,v])=>values.set(k,v)),multiRemove:async keys=>keys.forEach(k=>values.delete(k)),getItemAsync:async k=>values.get(k)??null,setItemAsync:async(k,v)=>{values.set(k,v)},deleteItemAsync:async k=>{values.delete(k)}};
}
test('guest and two account workspaces cannot read, overwrite or delete each other’s local data and credentials',async()=>{
 const {makeWorkspaceStorage}=load('WorkspaceStorage.js'),store=memory(),secrets=memory();
 const guest=makeWorkspaceStorage(null,store,secrets),one=makeWorkspaceStorage('11111111-1111-4111-8111-111111111111',store,secrets),two=makeWorkspaceStorage('22222222-2222-4222-8222-222222222222',store,secrets);
 await guest.async.multiSet([['entries','guest journal'],['focus','guest focus']]);await guest.secure.setItemAsync('ai','guest token');
 assert.equal(await one.async.getItem('entries'),null);assert.equal(await one.secure.getItemAsync('ai'),null);
 await one.async.setItem('entries','one journal');await one.secure.setItemAsync('ai','one token');
 await two.async.multiSet([['entries','two journal'],['focus','two focus']]);await two.secure.setItemAsync('ai','two token');
 await one.async.multiRemove(['entries','focus']);await one.secure.deleteItemAsync('ai');
 assert.equal(await guest.async.getItem('entries'),'guest journal');assert.equal(await two.async.getItem('entries'),'two journal');
 assert.equal(await guest.secure.getItemAsync('ai'),'guest token');assert.equal(await two.secure.getItemAsync('ai'),'two token');
 assert.equal(JSON.stringify(await two.async.multiGet(['entries','focus'])),JSON.stringify([['entries','two journal'],['focus','two focus']]));
 assert.throws(()=>makeWorkspaceStorage('../guest',store,secrets));
});
test('secure session storage handles large unicode sessions and removes old pieces on rotation and logout',async()=>{
 const {createSecureSessionStorage}=load('SecureSessionStorage.js'),secrets=memory(),storage=createSecureSessionStorage(secrets);
 const value='a'.repeat(2400)+'💗'.repeat(700);
 await storage.setItem('session',value);
 assert.equal(await storage.getItem('session'),value);
 for(const v of secrets.values.values())assert.ok(Buffer.byteLength(v,'utf8')<=1600);
 await storage.setItem('session','new');assert.equal(await storage.getItem('session'),'new');assert.equal(secrets.values.size,2);
 await storage.removeItem('session');assert.equal(await storage.getItem('session'),null);assert.equal(secrets.values.size,0);
});
test('failed session write preserves former session',async()=>{
 const {createSecureSessionStorage}=load('SecureSessionStorage.js'),secrets=memory(),storage=createSecureSessionStorage(secrets);
 await storage.setItem('session','previous');const set=secrets.setItemAsync;secrets.setItemAsync=async(k,v)=>{if(k.endsWith('.manifest'))throw Error('write interrupted');return set(k,v)};
 await assert.rejects(storage.setItem('session','new'));assert.equal(await storage.getItem('session'),'previous');
});
test('cloud profile validates username and bounds fields',()=>{
 const {profileFields}=load('CloudProfile.js');
 assert.equal(profileFields({username:' MiSs.KELs ',display_name:' Kels '}).username,'miss.kels');
 assert.throws(()=>profileFields({username:'ab'}),/3–24/);
 assert.throws(()=>profileFields({username:'valid',about:'x'.repeat(1001)}),/too long/);
});
