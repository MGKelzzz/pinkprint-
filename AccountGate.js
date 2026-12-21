import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,AppState,Pressable,ScrollView,StyleSheet,Text,TextInput,View,KeyboardAvoidingView,Platform} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {supabase,getRecovery,setRecovery} from './SupabaseClient';

const ACCENT='#ff1493',TX='#fff7fb',MUTED='#c9bacb';
export function useAccount(){
 const [ready,setReady]=useState(false),[session,setSession]=useState(null),[guest,setGuest]=useState(false);
 const [recovering,setRecovering]=useState(false),[error,setError]=useState('');
 const recoveryRef=useRef(false),busyRef=useRef(false);
 useEffect(()=>{
  let live=true,sub,appStateSub;
  (async()=>{
   try{
    const recovery=await getRecovery();
    if(!live)return;
    recoveryRef.current=!!recovery;setRecovering(!!recovery);
    const {data}=supabase.auth.onAuthStateChange((event,next)=>{
     if(!live)return;
     if(event==='PASSWORD_RECOVERY'){recoveryRef.current=true;setRecovering(true)}
     if(next?.user?.email_confirmed_at){setSession(next);setGuest(false)}
     else if(!next){setSession(null);if(event==='SIGNED_OUT')setGuest(false)}
     else setSession(null);
     setReady(true);
    });
    sub=data.subscription;
    const refresh=state=>{if(state==='active')supabase.auth.startAutoRefresh();else supabase.auth.stopAutoRefresh()};
    refresh(AppState.currentState);appStateSub=AppState.addEventListener('change',refresh);
   }catch{if(live){setError('Could not open secure account storage. Restart PINKPRINT and try again.');setReady(true)}}
  })();
  return()=>{live=false;sub?.unsubscribe();appStateSub?.remove();supabase.auth.stopAutoRefresh()};
 },[]);
 const run=async(fn)=>{if(busyRef.current)throw new Error('Please wait for the current account action.');busyRef.current=true;try{return await fn()}finally{busyRef.current=false}};
 const signOut=()=>run(async()=>{const {error}=await supabase.auth.signOut({scope:'local'});if(error)throw error;setGuest(false);await setRecovery(null);recoveryRef.current=false;setRecovering(false)});
 const passwordLogin=(email,password)=>run(async()=>{
  await setRecovery(null);recoveryRef.current=false;setRecovering(false);
  const {error,data}=await supabase.auth.signInWithPassword({email,password});
  if(error)throw error;
  if(!data.user?.email_confirmed_at){await supabase.auth.signOut({scope:'local'});throw new Error('Please verify your email first.')}
 });
 const signup=(email,password)=>run(async()=>{
  await setRecovery(null);recoveryRef.current=false;setRecovering(false);
  const {data,error}=await supabase.auth.signUp({email,password});
  if(error)throw error;
  if(data.session){await supabase.auth.signOut({scope:'local'});throw new Error('Email confirmation must be enabled before account creation can be used.')}
 });
 const resend=email=>run(async()=>{const {error}=await supabase.auth.resend({type:'signup',email});if(error)throw error});
 const requestReset=email=>run(async()=>{const {error}=await supabase.auth.resetPasswordForEmail(email);if(error)throw error});
 const verify=(email,token,mode)=>run(async()=>{
  if(mode==='recovery'){await setRecovery('pending');recoveryRef.current=true;setRecovering(true);}
  else{await setRecovery(null);recoveryRef.current=false;setRecovering(false)}
  try{
   const {data,error}=await supabase.auth.verifyOtp({email,token,type:mode==='recovery'?'recovery':'email'});
   if(error)throw error;
   if(!data.session||!data.user?.email_confirmed_at)throw new Error('Verification did not complete; request a fresh code.');
  }catch(e){if(mode==='recovery'){await setRecovery(null);recoveryRef.current=false;setRecovering(false)}throw e}
 });
 const finishReset=password=>run(async()=>{
   if(!recoveryRef.current||!session)throw new Error('Request a new recovery code first.');
   const {error}=await supabase.auth.updateUser({password});if(error)throw error;
   const {error:outError}=await supabase.auth.signOut({scope:'global'});if(outError)throw outError;
   setGuest(false);await setRecovery(null);recoveryRef.current=false;setRecovering(false);
 });
 return {ready,session,guest,recovering,error,signOut,passwordLogin,signup,resend,requestReset,verify,finishReset,openGuest:()=>setGuest(true),openLogin:()=>setGuest(false)};
}
function Action({label,onPress,secondary=false,disabled=false}){
 return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={[s.btn,secondary&&s.secondary,disabled&&{opacity:.5}]}><Text style={[s.btnText,secondary&&{color:TX}]}>{label}</Text></Pressable>;
}
const validEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
function friendly(error,fallback){
 // Never show raw requests, authorization headers, tokens, or internal error details.
 switch(error?.code){
 case 'invalid_credentials':return 'Email or password is incorrect.';
 case 'email_not_confirmed':return 'Confirm your email first, then sign in.';
 case 'otp_expired':return 'That code is invalid or expired. Request a new one.';
 case 'over_email_send_rate_limit': case 'over_request_rate_limit':return 'Please wait before requesting another code.';
 case 'weak_password':return 'Choose a stronger password with at least 12 characters.';
 case 'email_address_not_authorized':return 'Email delivery is limited during the private test. Ask the PINKPRINT owner.';
 default:return fallback;
 }
}
export default function AccountGate({account}){
 const [mode,setMode]=useState('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[code,setCode]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const recovery=account.recovering&&!!account.session;
 const switchMode=m=>{if(busy)return;setMode(m);setPassword('');setConfirm('');setCode('');setNotice('')};
 const task=async(fn,fallback)=>{if(busy)return;setBusy(true);setNotice('');try{await fn()}catch(e){setNotice(friendly(e,fallback))}finally{setBusy(false);setPassword('');setConfirm('')}};
 const emailValue=email.trim().toLowerCase();
 const requireEmail=()=>{if(!validEmail(emailValue)){setNotice('Enter a valid email address.');return false}return true};
 const requirePassword=()=>{if(password.length<12){setNotice('Choose at least 12 characters. A long, unique passphrase works well.');return false}if(password!==confirm){setNotice('The passwords do not match.');return false}return true};
 const send=()=>{if(!requireEmail())return;if(mode==='signup'&&!requirePassword())return;if(mode==='login'&&!password){setNotice('Enter your password.');return}
  task(async()=>{
   if(mode==='signup'){await account.signup(emailValue,password);setMode('confirm');setNotice('Check your inbox for a verification code. Enter it here.')}
   else if(mode==='forgot'){await account.requestReset(emailValue);setMode('recovery');setNotice('If that account can receive email, a recovery code will arrive.')}
   else await account.passwordLogin(emailValue,password);
  },mode==='login'?'Sign-in failed. Check your email, password and connection.':'Could not send an email. Check your address or try again later.');
 };
 const verify=()=>{if(!requireEmail())return;if(!/^\d{6,10}$/.test(code.trim())){setNotice('Enter the numeric code from your email.');return}task(()=>account.verify(emailValue,code.trim(),mode==='recovery'?'recovery':'signup'),'Could not verify that code. Request a new one.')};
 const resend=()=>{if(!requireEmail())return;task(async()=>{if(mode==='confirm')await account.resend(emailValue);else await account.requestReset(emailValue);setNotice('If email delivery is available, a fresh code is on its way.')},'Could not send a new code. Please wait and try again.')};
 const input=(label,value,onChange,extra={})=><View style={s.field}><Text style={s.label}>{label}</Text><TextInput accessibilityLabel={label} value={value} onChangeText={onChange} editable={!busy} placeholderTextColor={MUTED} autoCorrect={false} style={s.input} {...extra}/></View>;
 if(!account.ready)return <SafeAreaProvider><SafeAreaView style={s.safe}><View style={s.center}><Text style={s.logo}>PINKPRINT</Text><ActivityIndicator color={ACCENT}/><Text style={s.hint}>Opening your private account…</Text></View></SafeAreaView></SafeAreaProvider>;
 return <SafeAreaProvider><SafeAreaView style={s.safe} edges={['top','bottom','left','right']}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.container}>
 <View style={s.hero}><Text style={s.logo}>PINKPRINT</Text><Text style={s.sub}>YOUR LIFE • YOUR BLUEPRINT</Text></View>
 <View style={s.panel}>
 <Text style={s.heading}>{recovery?'Choose a new password':mode==='signup'?'Create your account':mode==='confirm'?'Verify your email':mode==='forgot'?'Recover your account':mode==='recovery'?'Check your email':'Welcome to your next chapter.'}</Text>
 <Text style={s.hint}>{recovery?'Enter a fresh, unique password. You will sign in again after the change.':mode==='signup'?'Your private profile is made just for you. Choose a username after verification.':mode==='confirm'||mode==='recovery'?'Enter the code emailed to you. Never share it with anyone.':'Sign in to your private profile or keep working in your original device-only space.'}</Text>
 {!!account.error&&<Text style={s.notice}>{account.error}</Text>}
 {!recovery&&input('Email address',email,setEmail,{keyboardType:'email-address',autoCapitalize:'none',autoComplete:'email',textContentType:'emailAddress',placeholder:'you@example.com'})}
 {(recovery||mode==='login'||mode==='signup')&&input(recovery?'New password':'Password',password,setPassword,{secureTextEntry:true,autoCapitalize:'none',autoComplete:mode==='login'&&!recovery?'current-password':'new-password',textContentType:mode==='login'&&!recovery?'password':'newPassword'})}
 {(recovery||mode==='signup')&&input('Confirm password',confirm,setConfirm,{secureTextEntry:true,autoCapitalize:'none',autoComplete:'off'})}
 {!recovery&&['confirm','recovery'].includes(mode)&&input('Email verification code',code,setCode,{keyboardType:'number-pad',autoComplete:'one-time-code',maxLength:10})}
 {!!notice&&<Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
 {busy&&<ActivityIndicator color={ACCENT}/>}
 {recovery?<><Action label="Save new password" disabled={busy} onPress={()=>{if(requirePassword())task(async()=>{await account.finishReset(password);switchMode('login');setNotice('Password changed. Sign in with your new password.')},'Unable to finish recovery. Try again.')}}/><Action label="Cancel and sign out" secondary disabled={busy} onPress={()=>task(account.signOut,'Could not sign out. Try again.')}/></>:<>
 {['login','signup','forgot'].includes(mode)?<Action label={mode==='signup'?'Create account':mode==='forgot'?'Send recovery code':'Sign in'} disabled={busy||!!account.error} onPress={send}/>:<><Action label="Verify code" disabled={busy||!!account.error} onPress={verify}/><Action label="Send a new code" secondary disabled={busy} onPress={resend}/></>}
 {mode==='login'?<><Action label="Create a new account" secondary onPress={()=>switchMode('signup')} disabled={busy}/><Action label="Forgot password?" secondary onPress={()=>switchMode('forgot')} disabled={busy}/><Action label="Verify an existing email" secondary onPress={()=>switchMode('confirm')} disabled={busy}/></>:<Action label="Back to sign in" secondary disabled={busy} onPress={()=>switchMode('login')}/>}
 <View style={s.rule}/><Action label="Continue in device-only space" secondary disabled={busy} onPress={account.openGuest}/><Text style={s.hint}>Your existing guest journal and settings stay on this phone. They are not copied into any account. Signed-in journals and vision boards also stay locally on this device for now.</Text>
 </>}
 </View></ScrollView></KeyboardAvoidingView></SafeAreaView></SafeAreaProvider>
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:'#090810'},center:{flex:1,alignItems:'center',justifyContent:'center',gap:16},container:{flexGrow:1,justifyContent:'center',padding:20,gap:22},hero:{alignItems:'center',gap:6},logo:{fontSize:38,fontWeight:'900',letterSpacing:2,color:ACCENT,textShadowColor:'#9e0058',textShadowRadius:8},sub:{fontSize:11,letterSpacing:2,color:MUTED,fontWeight:'800'},panel:{backgroundColor:'#17131d',borderWidth:1,borderColor:'#5d2948',borderRadius:22,padding:18,gap:12},heading:{color:TX,fontSize:26,fontWeight:'900'},hint:{color:MUTED,fontSize:14,lineHeight:20},label:{color:TX,fontSize:13,fontWeight:'700'},field:{gap:5},input:{color:TX,backgroundColor:'#0d0b12',borderWidth:1,borderColor:'#5c405a',borderRadius:12,padding:13,minHeight:48,fontSize:16},btn:{borderRadius:13,borderWidth:1,borderColor:ACCENT,backgroundColor:ACCENT,minHeight:49,justifyContent:'center',alignItems:'center',padding:12},secondary:{backgroundColor:'transparent',borderColor:'#76445f'},btnText:{color:'#090810',fontSize:15,fontWeight:'800',textAlign:'center'},notice:{color:'#ffd0e7',fontSize:14,lineHeight:20},rule:{height:1,backgroundColor:'#473047',marginVertical:3}});
