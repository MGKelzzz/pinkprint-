const fs=require('fs'),path=require('path'),babel=require('@babel/core'),React=require('react'),{create,act}=require('react-test-renderer'),assert=require('assert/strict');
global.IS_REACT_ACT_ENVIRONMENT=true;
const storage=new Map(),secure=new Map();
const asyncStorage={getItem:async k=>storage.get(k)??null,setItem:async(k,v)=>{storage.set(k,v)},removeItem:async k=>storage.delete(k),multiGet:async keys=>keys.map(k=>[k,storage.get(k)??null]),multiSet:async pairs=>{for(const [k,v] of pairs)storage.set(k,v)},multiRemove:async keys=>{keys.forEach(k=>storage.delete(k))}};
const native={StyleSheet:{create:x=>x,flatten:x=>Array.isArray(x)?Object.assign({},...x.flat(Infinity).filter(v=>v&&typeof v==='object')):x||{},absoluteFillObject:{position:'absolute',top:0,left:0,right:0,bottom:0}},Alert:{alert(){}},AppState:{currentState:'active',addEventListener:()=>({remove(){}})},PanResponder:{create:x=>({panHandlers:{}})},Platform:{OS:'android'}};
for(const n of ['View','Text','Pressable','ScrollView','TextInput','Image','Switch','ActivityIndicator','Modal','KeyboardAvoidingView'])native[n]=n;
const svg={__esModule:true,default:'Svg',Path:'Path',Circle:'Circle',Rect:'Rect'};
const mocks={'react':React,'react-native':native,'@react-native-async-storage/async-storage':asyncStorage,'expo-secure-store':{getItemAsync:async k=>secure.get(k)??null,setItemAsync:async(k,v)=>secure.set(k,v),deleteItemAsync:async k=>secure.delete(k)},'react-native-safe-area-context':{SafeAreaProvider:'SafeAreaProvider',SafeAreaView:'SafeAreaView'},'expo-status-bar':{StatusBar:'StatusBar'},'expo-image-picker':{requestMediaLibraryPermissionsAsync:async()=>({granted:true}),launchImageLibraryAsync:async()=>({canceled:true})},'expo-file-system/legacy':{documentDirectory:'file:///local/',makeDirectoryAsync:async()=>{},copyAsync:async()=>{}},'react-native-svg':svg};
const u1='11111111-1111-4111-8111-111111111111',u2='22222222-2222-4222-8222-222222222222';
const users={'one@example.test':u1,'two@example.test':u2};let callback,recoveryMarker=null;
const session=email=>({user:{id:users[email],email,email_confirmed_at:'2026-12-21T00:00:00Z'}});
let activeSession=null;
const auth={
 onAuthStateChange:fn=>{callback=fn;Promise.resolve().then(()=>fn('INITIAL_SESSION',activeSession));return {data:{subscription:{unsubscribe(){callback=null}}}}},
 startAutoRefresh(){},stopAutoRefresh(){},
 async signInWithPassword({email}){activeSession=session(email);callback('SIGNED_IN',activeSession);return {data:{user:activeSession.user},error:null}},
 async signOut(){activeSession=null;callback('SIGNED_OUT',null);return {error:null}},
 async signUp(){return {data:{session:null},error:null}},
 async resend(){return {error:null}},async resetPasswordForEmail(){return {error:null}},
 async verifyOtp({email,type}){activeSession=session(email);callback(type==='recovery'?'PASSWORD_RECOVERY':'SIGNED_IN',activeSession);return {data:{session:activeSession,user:activeSession.user},error:null}},
 async updateUser(){return {error:null}},
};
const cloudRows=new Map();
const mockSupabase={supabase:{auth,from:()=>({select:()=>({eq:(_,id)=>({maybeSingle:async()=>({data:cloudRows.get(id)||null,error:null})})}),upsert:row=>({select:()=>({single:async()=>{cloudRows.set(row.user_id,row);return {data:row,error:null}}})})}),storage:{from:()=>({createSignedUrl:async()=>({data:{signedUrl:'https://example.test/avatar'},error:null})})}},getRecovery:async()=>recoveryMarker,setRecovery:async value=>{recoveryMarker=value}};

const cache={};
function load(file){const f=path.resolve(file.endsWith('.js')?file:file+'.js');if(path.basename(f)==='SupabaseClient.js')return mockSupabase;if(cache[f])return cache[f].exports;const mod={exports:{}};cache[f]=mod;const code=babel.transformSync(fs.readFileSync(f,'utf8'),{babelrc:false,configFile:false,plugins:['@babel/plugin-transform-react-jsx','@babel/plugin-transform-modules-commonjs']}).code;new Function('require','module','exports',code)(n=>n.startsWith('.')?load(path.resolve(path.dirname(f),n)):mocks[n]??require(n),mod,mod.exports);return mod.exports}
function txt(node){return node.children.map(c=>typeof c==='string'?c:txt(c)).join('')}
function pressByLabel(root,label){const target=root.findAllByType('Pressable').find(n=>n.props.accessibilityLabel===label||txt(n)===label);assert.ok(target,'missing pressable '+label);return act(async()=>{target.props.onPress()})}
(async()=>{
 let tree;
 try{
 await act(async()=>{tree=create(React.createElement(load('./App').default));await Promise.resolve()});
 const root=tree.root;
 assert.match(txt(root),/Welcome to your next chapter/);
 await pressByLabel(root,'Continue in device-only space');
 assert.match(txt(root),/YOUR NEXT CHAPTER/);
 await pressByLabel(root,'Open PinkPrint settings');
 await pressByLabel(root,'AI');
 assert.ok(root.findAllByType('TextInput').some(n=>n.props.value==='https://pinkprint-api.dejun17.workers.dev'));
 await pressByLabel(root,'Appearance');
 assert.match(txt(root),/Customize any color/);
 await pressByLabel(root,'Profile');
 const field=root.findAllByType('TextInput').find(n=>n.props.accessibilityLabel==='Display name');
 assert.ok(field);
 await act(async()=>field.props.onChangeText('Demo profile'));
 assert.match(txt(root),/MY PRIVATE PROFILE/);
 await pressByLabel(root,'Close settings');
 await pressByLabel(root,'Me');
 assert.match(txt(root),/Demo profile/);
 await pressByLabel(root,'Hustle');assert.match(txt(root),/MY HUSTLE/);
 await pressByLabel(root,'Create');await pressByLabel(root,'VISION');assert.match(txt(root),/VISION STUDIO/);
 await pressByLabel(root,'Coach');assert.match(txt(root),/CONNECT PINKPRINT AI/);
 await pressByLabel(root,'Open PinkPrint settings');await pressByLabel(root,'Sign in or create account');
 const input=async(label,value)=>{const n=root.findAllByType('TextInput').find(x=>x.props.accessibilityLabel===label);assert.ok(n,'missing '+label);await act(async()=>n.props.onChangeText(value))};
 const login=async(email)=>{await input('Email address',email);await input('Password','test-only-password');await pressByLabel(root,'Sign in')};
 await login('one@example.test');await pressByLabel(root,'Open PinkPrint settings');await pressByLabel(root,'Profile');await input('Display name','Account one');await input('Username','account-one'.replace('-','_'));await pressByLabel(root,'Save private profile');
 assert.equal(cloudRows.get(u1).username,'account_one');await pressByLabel(root,'Close settings');await pressByLabel(root,'Me');assert.match(txt(root),/Account one/);assert.doesNotMatch(txt(root),/Demo profile/);
 await pressByLabel(root,'Open PinkPrint settings');await pressByLabel(root,'Sign out');await login('two@example.test');await pressByLabel(root,'Me');assert.doesNotMatch(txt(root),/Account one|Demo profile/);
 await pressByLabel(root,'Open PinkPrint settings');await pressByLabel(root,'Sign out');await pressByLabel(root,'Forgot password?');await input('Email address','two@example.test');await pressByLabel(root,'Send recovery code');await input('Email verification code','123456');await pressByLabel(root,'Verify code');assert.match(txt(root),/Choose a new password/);await input('New password','new-test-password');await input('Confirm password','new-test-password');await pressByLabel(root,'Save new password');assert.match(txt(root),/Welcome to your next chapter/);
 await pressByLabel(root,'Continue in device-only space');await pressByLabel(root,'Me');assert.match(txt(root),/Demo profile/);assert.doesNotMatch(txt(root),/Account one/);
 console.log('PASS: guest upgrade preserved, account gate, sign-in, profile save, account switching, recovery, guest return, settings and existing navigation');
 }finally{if(tree)await act(async()=>tree.unmount())}
})().catch(e=>{console.error(e);process.exitCode=1});
