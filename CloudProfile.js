import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Alert,Image,Pressable,StyleSheet,Text,TextInput,View} from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import {decode} from 'base64-arraybuffer';
import {supabase} from './SupabaseClient';
import {chooseLocalPhoto} from './PhotoStorage';

const BUCKET='pinkprint-avatars',TABLE='pinkprint_profiles';
const EMPTY={username:'',display_name:'',about:'',interests:'',goals:'',avatar_path:null};
export function normalizeUsername(value){return String(value||'').trim().toLowerCase()}
export function profileFields(draft){
 const username=normalizeUsername(draft.username);
 if(!/^[a-z0-9_.]{3,24}$/.test(username))throw new Error('Choose a username with 3–24 letters, numbers, underscores or periods.');
 const lengths={display_name:40,about:1000,interests:600,goals:600};
 const values={username};
 for(const [key,max] of Object.entries(lengths)){
  const val=String(draft[key]||'').trim();if(Array.from(val).length>max)throw new Error('One of your profile fields is too long.');values[key]=val;
 }
 return values;
}
export function useCloudProfile(userId){
 const [record,setRecord]=useState(null),[avatar,setAvatar]=useState(''),[loaded,setLoaded]=useState(false),[error,setError]=useState('');
 const [revision,setRevision]=useState(0),live=useRef(true),saving=useRef(false);
 useEffect(()=>{live.current=true;return()=>{live.current=false}},[]);
 const refreshAvatar=async path=>{
  if(!path||!userId||!path.startsWith(userId+'/'))return '';
  const {data,error}=await supabase.storage.from(BUCKET).createSignedUrl(path,300);
  return error?'':data?.signedUrl||'';
 };
 useEffect(()=>{
  let active=true;
  if(!userId)return;
  setLoaded(false);setError('');
  (async()=>{
   try{
    const {data,error}=await supabase.from(TABLE).select('username,display_name,about,interests,goals,avatar_path').eq('user_id',userId).maybeSingle();
    if(error)throw error;
    const next=data?{...EMPTY,...data,username:data.username||''}:{...EMPTY};
    const url=await refreshAvatar(next.avatar_path);
    if(active){setRecord(next);setAvatar(url);setLoaded(true)}
   }catch{if(active)setError('Could not load your private profile. Check your internet connection and retry.')}
  })();
  return()=>{active=false};
 },[userId,revision]);
 useEffect(()=>{
  if(!record?.avatar_path)return;
  let active=true;
  const timer=setInterval(()=>{refreshAvatar(record.avatar_path).then(url=>{if(active&&url)setAvatar(url)}).catch(()=>{})},240000);
  return()=>{active=false;clearInterval(timer)};
 },[record?.avatar_path,userId]);
 const save=async(draft,photoChange)=>{
  if(!userId||!loaded||!record)throw new Error('Load your own profile before saving.');
  if(saving.current)throw new Error('Your profile is already saving.');
  saving.current=true;
  let uploaded=null,saved=false;
  try{
   const fields=profileFields(draft);
   const oldPath=record.avatar_path;
   let path=oldPath;
   if(photoChange===null)path=null;
   else if(typeof photoChange==='string'&&photoChange){
    const info=await FileSystem.getInfoAsync(photoChange);
    if(!info.exists||!info.size||info.size>5242880)throw new Error('Choose a JPEG, PNG or WebP photo under 5 MB.');
    const ext=(photoChange.split('.').pop()||'').toLowerCase();
    const contentType={png:'image/png',webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg'}[ext];
    if(!contentType)throw new Error('Choose a JPEG, PNG or WebP photo.');
    path=userId+'/avatar-'+Date.now()+'-'+Math.random().toString(36).slice(2,9)+'.'+ext;
    const bytes=decode(await FileSystem.readAsStringAsync(photoChange,{encoding:FileSystem.EncodingType.Base64}));
    const result=await supabase.storage.from(BUCKET).upload(path,bytes,{contentType,upsert:false,cacheControl:'60'});
    if(result.error)throw new Error('Could not upload your private photo.');
    uploaded=path;
   }
   const {data,error}=await supabase.from(TABLE).upsert({user_id:userId,...fields,avatar_path:path,updated_at:new Date().toISOString()},{onConflict:'user_id'}).select('username,display_name,about,interests,goals,avatar_path').single();
   if(error){if(error.code==='23505')throw new Error('That username is unavailable. Choose another.');throw new Error('Could not save your profile. Try again.')}
   saved=true;
   if(oldPath&&oldPath!==path&&oldPath.startsWith(userId+'/'))await supabase.storage.from(BUCKET).remove([oldPath]).catch(()=>{});
   let signed='';try{signed=await refreshAvatar(path)}catch{}
   if(live.current){setRecord(data);setAvatar(signed)}
   return data;
  }catch(e){
   if(uploaded&&!saved)await supabase.storage.from(BUCKET).remove([uploaded]).catch(()=>{});
   throw e;
  }finally{saving.current=false}
 };
 return {record,avatar,loaded,error,retry:()=>setRevision(n=>n+1),save};
}
const FIELDS=[['Display name','display_name','Your name or nickname',40],['Username','username','your_username',24],['About me','about','Tell your story…',1000],['Interests','interests','What do you enjoy?',600],['Goals','goals','What are you working toward?',600]];
export default function CloudProfile({cloud,userId,accent}){
 const [draft,setDraft]=useState(null),[photo,setPhoto]=useState(undefined),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 useEffect(()=>{if(cloud.loaded&&cloud.record){setDraft({...cloud.record});setPhoto(undefined)}},[cloud.record,cloud.loaded]);
 const button=(label,onPress,secondary=false)=><Pressable accessibilityRole="button" accessibilityLabel={label} disabled={busy} onPress={onPress} style={[s.btn,{borderColor:accent,backgroundColor:secondary?'transparent':accent},busy&&{opacity:.5}]}><Text style={[s.btnText,{color:secondary?'#fff7fb':'#090910'}]}>{label}</Text></Pressable>;
 if(!cloud.loaded||!draft)return <View style={s.wrap}><Text style={[s.title,{color:accent}]}>MY PRIVATE PROFILE</Text>{cloud.error?<><Text style={s.hint}>{cloud.error}</Text>{button('Retry',cloud.retry)}</>:<ActivityIndicator color={accent}/>}</View>;
 const uri=photo===undefined?cloud.avatar:photo;
 const choose=async()=>{setBusy(true);try{const path=await chooseLocalPhoto('profile',{square:true,userId});if(path)setPhoto(path)}catch{setNotice('Could not choose that photo. Try again.')}finally{setBusy(false)}};
 const save=async()=>{setBusy(true);setNotice('');try{await cloud.save(draft,photo);setNotice('Your private profile is saved to your account.')}catch(e){setNotice(e.message||'Could not save profile.')}finally{setBusy(false)}};
 return <View style={s.wrap}>
  <Text style={[s.title,{color:accent}]}>MY PRIVATE PROFILE</Text>
  <Text style={s.hint}>Only you can read this profile from your account. It is not public or shared. Press Save to sync your edited profile and photo.</Text>
  <View style={s.photoRow}>{uri?<Image source={{uri}} style={[s.photo,{borderColor:accent}]}/>:<View style={[s.photo,s.initial,{borderColor:accent}]}><Text style={{fontSize:28,fontWeight:'900',color:accent}}>{(draft.display_name||draft.username||'P').charAt(0).toUpperCase()}</Text></View>}<View style={{flex:1,gap:8}}>{button('Choose profile photo',choose,true)}{(uri||draft.avatar_path)&&button('Remove profile photo',()=>setPhoto(null),true)}</View></View>
  {FIELDS.map(([label,key,placeholder,max])=><View key={key} style={{gap:5}}><Text style={s.label}>{label}</Text><TextInput accessibilityLabel={label} value={draft[key]||''} editable={!busy} onChangeText={v=>setDraft(old=>({...old,[key]:key==='username'?v.replace(/[^a-zA-Z0-9_.]/g,'').toLowerCase():v}))} autoCapitalize={key==='username'?'none':'sentences'} autoCorrect={key!=='username'} maxLength={max} multiline={max>100} textAlignVertical={max>100?'top':'center'} placeholder={placeholder} placeholderTextColor="#ac9fb2" style={[s.input,max>100&&{minHeight:90}]}/></View>)}
  {busy&&<ActivityIndicator color={accent}/>}
  {!!notice&&<Text accessibilityLiveRegion="polite" style={s.hint}>{notice}</Text>}
  {button('Save private profile',save)}
 </View>;
}
const s=StyleSheet.create({wrap:{backgroundColor:'#18151e',borderRadius:18,borderWidth:1,borderColor:'#453248',padding:16,gap:13},title:{fontSize:15,fontWeight:'900',letterSpacing:1},hint:{fontSize:13,lineHeight:19,color:'#c9bacb'},label:{fontWeight:'700',color:'#fff7fb'},input:{color:'#fff7fb',backgroundColor:'#0e0b13',borderRadius:12,borderWidth:1,borderColor:'#5b415b',padding:12,minHeight:48,fontSize:15},btn:{borderRadius:12,borderWidth:1,minHeight:48,alignItems:'center',justifyContent:'center',paddingHorizontal:8,paddingVertical:12},btnText:{fontWeight:'800',fontSize:14,textAlign:'center'},photoRow:{flexDirection:'row',alignItems:'center',gap:12},photo:{width:75,height:75,borderRadius:38,borderWidth:2},initial:{alignItems:'center',justifyContent:'center',backgroundColor:'#352139'}});
