import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DEFAULT_AI_URL, normalizeEndpoint, testAIConnection } from './AIConnection';
import ColorWheel from './ColorWheel';
import {chooseLocalPhoto} from './PhotoStorage';
import {useWorkspaceStorage} from './WorkspaceStorage';
import CloudProfile from './CloudProfile';

const TX='#fff7fb', MUTED='#b1a7b5', DARK='#0b0b10', CARD='#18151e', CY='#00f5ff';
export const PREFS_KEY='pinkprint_preferences_v1';
export const DEFAULT_PREFS={
  name:'', username:'', about:'', interests:'', profileGoals:'', profilePhoto:'',
  startTab:'Home', showPrint:true, layout:'comfortable', customAccent:'#FF1493', textColor:'#FFF7FB', backgroundColor:'#07070A', backgroundPhoto:'', backgroundMode:'color', backgroundOpacity:.5, showPriorities:true, showMood:true,
  showRoutineHelp:true, showEvening:true, showAffirmation:true, showXP:false,
  showCoachSuggestions:true, dailyAI:true,
};
const TAB_CHOICES=['Home','Me','Coach','Create','Hustle','Goals','Journey'];
const COLORS=[{id:'pink',label:'Hot pink',color:'#ff1493'},{id:'purple',label:'Purple',color:'#a855f7'},{id:'cyan',label:'Neon cyan',color:'#00f5ff'}];

function Group({title,accent,children}) {
  return <View style={s.group}><Text style={[s.groupTitle,{color:accent}]}>{title}</Text>{children}</View>;
}
function Option({label,description,value,onChange,accent}) {
  return <View style={s.option}><View style={s.optionText}><Text style={s.label}>{label}</Text>{description&&<Text style={s.hint}>{description}</Text>}</View><Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{false:'#45404b',true:accent}} thumbColor={value?'#fff':'#ccc'}/></View>;
}
function Button({label,onPress,accent,secondary=false,disabled=false}) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[s.button,secondary?{borderColor:accent,backgroundColor:'transparent'}:{backgroundColor:accent,borderColor:accent},disabled&&{opacity:.45}]}><Text style={[s.buttonText,{color:secondary?TX:'#090910'}]}>{label}</Text></Pressable>;
}
function AISettings({ai,accent,onCoach}) {
  const [endpoint,setEndpoint]=useState(ai.endpoint);
  const [token,setToken]=useState(ai.token);
  const [reveal,setReveal]=useState(false);
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState('');
  const [failed,setFailed]=useState(false);
  const update=(setter,value)=>{setter(value);setResult('');};
  const save=async(test=false)=>{
    setBusy(true);setFailed(false);setResult('');
    try {
      const url=normalizeEndpoint(endpoint);
      if (url!==ai.endpoint && token && token===ai.token) {
        throw new Error('For a different backend, enter its own token rather than reusing the saved token.');
      }
      if (!token.trim()) throw new Error('Enter your private PinkPrint access token first.');
      await ai.save(url,token);
      setEndpoint(url);setToken(token.trim());
      setResult('Connection saved on this device.');
      if(test) setResult(await testAIConnection(url,token));
    } catch(e) {setFailed(true);setResult(e?.name==='AbortError'?'Connection timed out. Check your internet and try again.':(e?.message||'Could not save or test the connection.'));}
    finally{setBusy(false);}
  };
  const disconnect=()=>Alert.alert('Disconnect PinkPrint AI?','This removes the access token from this phone. Your saved chat and other data stay here.',[
    {text:'Cancel',style:'cancel'},
    {text:'Disconnect',style:'destructive',onPress:async()=>{setBusy(true);try{await ai.save(DEFAULT_AI_URL,'');setEndpoint(DEFAULT_AI_URL);setToken('');setReveal(false);setFailed(false);setResult('Disconnected on this device.');}catch{setFailed(true);setResult('Could not disconnect. Try again.');}finally{setBusy(false)}}}
  ]);
  return <Group title="AI CONNECTION" accent={accent}>
    <View style={s.statusRow}><View style={[s.dot,{backgroundColor:ai.configured?CY:'#eab36a'}]}/><Text style={s.label}>{ai.configured?'Connection saved':'Not connected yet'}</Text></View>
    <Text style={s.hint}>Your deployed backend is already filled in. Enter the private access token Justin configured. Never enter your OpenAI API key here.</Text>
    <Text style={s.label}>Backend URL</Text>
    <TextInput accessibilityLabel="AI backend URL" editable={!busy} autoCapitalize="none" autoCorrect={false} keyboardType="url" value={endpoint} onChangeText={v=>update(setEndpoint,v)} placeholder={DEFAULT_AI_URL} placeholderTextColor={MUTED} style={s.input}/>
    {endpoint!==DEFAULT_AI_URL&&<Button label="Use verified PinkPrint URL" onPress={()=>{update(setEndpoint,DEFAULT_AI_URL);if(ai.endpoint!==DEFAULT_AI_URL)setToken('')}} accent={accent} secondary disabled={busy}/>}
    <Text style={s.label}>Private access token</Text>
    <View style={s.tokenRow}><TextInput accessibilityLabel="Private access token" editable={!busy} autoCapitalize="none" autoCorrect={false} secureTextEntry={!reveal} value={token} onChangeText={v=>update(setToken,v)} placeholder="Paste access token" placeholderTextColor={MUTED} style={[s.input,{flex:1}]}/><Pressable accessibilityRole="button" accessibilityLabel={reveal?'Hide access token':'Show access token'} onPress={()=>setReveal(v=>!v)} style={s.show}><Text style={s.label}>{reveal?'Hide':'Show'}</Text></Pressable></View>
    <Text style={s.hint}>The token is stored in Android secure storage. A different backend will receive your token and chat messages; only use a server you trust.</Text>
    <Button label="SAVE & TEST CONNECTION" onPress={()=>save(true)} accent={accent} disabled={busy||!ai.ready}/>
    <Button label="Save without testing" onPress={()=>save(false)} accent={accent} secondary disabled={busy||!ai.ready}/>
    {busy&&<ActivityIndicator color={accent}/>}
    {!!result&&<Text accessibilityLiveRegion="polite" style={[s.notice,{color:failed?'#ffb8c1':CY}]}>{result}</Text>}
    {ai.loadError&&<Text style={s.hint}>Existing credentials could not be read. Re-enter them and save to recover.</Text>}
    <Button label="Open AI Coach" onPress={onCoach} accent={accent} secondary disabled={busy}/>
    <Button label="Disconnect AI on this device" onPress={disconnect} accent={accent} secondary disabled={busy||!ai.ready}/>
  </Group>;
}

function AppearanceSettings({prefs,onPref,theme,onTheme,accent}){
  const {userId}=useWorkspaceStorage();
  const [target,setTarget]=useState('accent'),[picking,setPicking]=useState(false);
  const activeColor=target==='accent'?(theme==='custom'?prefs.customAccent:accent):target==='text'?prefs.textColor:prefs.backgroundColor;
  const apply=color=>{if(target==='accent'){onPref('customAccent',color);onTheme('custom')}else if(target==='text')onPref('textColor',color);else{onPref('backgroundColor',color);onPref('backgroundMode','color')}};
  const photo=async()=>{setPicking(true);try{const uri=await chooseLocalPhoto('background',{userId});if(uri){onPref('backgroundPhoto',uri);onPref('backgroundMode','photo')}}catch{Alert.alert('Could not save photo','Check available storage and try again.')}finally{setPicking(false)}};
  return <>
   <Group title="LAYOUT" accent={accent}><Text style={s.hint}>Choose how much breathing room your home cards and main content have.</Text><View style={s.chips}>{['comfortable','compact'].map(v=><Pressable accessibilityRole="button" accessibilityState={{selected:prefs.layout===v}} key={v} onPress={()=>onPref('layout',v)} style={[s.chip,{borderColor:accent},prefs.layout===v&&{backgroundColor:accent}]}><Text style={[s.label,prefs.layout===v&&{color:'#090910'}]}>{v==='compact'?'Compact':'Comfortable'}</Text></Pressable>)}</View>
   <Option label="Patterned header" description="Show the signature PinkPrint pattern." value={prefs.showPrint} onChange={v=>onPref('showPrint',v)} accent={accent}/></Group>
   <Group title="COLORS" accent={accent}><Text style={s.label}>Quick accent presets</Text><View style={s.chips}>{COLORS.map(c=><Pressable key={c.id} accessibilityRole="button" accessibilityState={{selected:theme===c.id}} onPress={()=>onTheme(c.id)} style={[s.colorChip,{borderColor:c.color},theme===c.id&&{backgroundColor:c.color}]}><View style={[s.swatch,{backgroundColor:c.color,borderColor:theme===c.id?'#08080b':c.color}]}/><Text style={[s.label,theme===c.id&&{color:'#08080b'}]}>{c.label}</Text></Pressable>)}</View>
   <Text style={s.label}>Customize any color</Text><View style={s.chips}>{[{key:'accent',title:'Accent'},{key:'text',title:'Main text'},{key:'background',title:'Background'}].map(t=><Pressable key={t.key} accessibilityRole="button" accessibilityState={{selected:target===t.key}} style={[s.chip,{borderColor:accent},target===t.key&&{backgroundColor:accent}]} onPress={()=>setTarget(t.key)}><Text style={[s.label,target===t.key&&{color:'#090910'}]}>{t.title}</Text></Pressable>)}</View>
   <ColorWheel key={target+'-'+activeColor} initial={activeColor} onApply={apply} accent={accent}/>
   <View style={[s.preview,{backgroundColor:prefs.backgroundColor,borderColor:accent}]}><Text style={{color:accent,fontWeight:'900',fontSize:18}}>PINKPRINT</Text><Text style={{color:prefs.textColor,fontSize:15}}>Your colors, your blueprint.</Text></View>
   <Text style={s.hint}>Main text color changes the primary app content. Status labels, buttons and creative canvas elements retain their own colors. Choose a readable text color.</Text>
   <Button label="Reset text to default" onPress={()=>onPref('textColor','#FFF7FB')} accent={accent} secondary/></Group>
   <Group title="BACKGROUND" accent={accent}><Text style={s.hint}>Choose a solid background color above or a photo from your phone. Your photo stays on this device.</Text>
   {prefs.backgroundPhoto&&<Image accessibilityLabel="Background preview" source={{uri:prefs.backgroundPhoto}} resizeMode="cover" style={s.backgroundPreview}/>}
   <Button label={picking?'Choosing photo…':'Choose background photo'} onPress={photo} disabled={picking} accent={accent}/>
   <Button label="Use solid color" onPress={()=>onPref('backgroundMode','color')} secondary accent={accent}/>
   {!!prefs.backgroundPhoto&&<><Button label="Use saved background photo" onPress={()=>onPref('backgroundMode','photo')} secondary accent={accent}/><Text style={s.label}>Photo visibility</Text><View style={s.chips}>{[{label:'Subtle',v:.25},{label:'Medium',v:.5},{label:'Vivid',v:.85}].map(x=><Pressable key={x.v} accessibilityRole="button" accessibilityState={{selected:prefs.backgroundOpacity===x.v}} onPress={()=>onPref('backgroundOpacity',x.v)} style={[s.chip,{borderColor:accent},prefs.backgroundOpacity===x.v&&{backgroundColor:accent}]}><Text style={[s.label,prefs.backgroundOpacity===x.v&&{color:'#090910'}]}>{x.label}</Text></Pressable>)}</View><Button label="Remove background photo" onPress={()=>{onPref('backgroundPhoto','');onPref('backgroundMode','color')}} secondary accent={accent}/></>}
   <Text style={s.hint}>Cards remain readable over your background.</Text></Group>
  </>;
}
function PrivateProfileSettings({prefs,onPref,accent}){
 const {userId}=useWorkspaceStorage();
 const [picking,setPicking]=useState(false);
 const photo=async()=>{setPicking(true);try{const uri=await chooseLocalPhoto('profile',{square:true,userId});if(uri)onPref('profilePhoto',uri)}catch{Alert.alert('Could not save profile photo','Check device storage and try again.')}finally{setPicking(false)}};
 const field=(label,key,placeholder,multiline=false,maxLength=400)=><View style={{gap:6}}><Text style={s.label}>{label}</Text><TextInput accessibilityLabel={label} value={prefs[key]} onChangeText={v=>onPref(key,key==='username'?v.replace(/[^a-zA-Z0-9_.]/g,'').slice(0,24):v)} maxLength={maxLength} autoCapitalize={key==='username'?'none':'sentences'} autoCorrect={key!=='username'} multiline={multiline} textAlignVertical={multiline?'top':'center'} placeholder={placeholder} placeholderTextColor={MUTED} style={[s.input,multiline&&{minHeight:95}]}/></View>;
 return <Group title="MY PRIVATE PROFILE" accent={accent}>
  <Text style={s.hint}>This profile is yours on this phone. It is not a shared account or public profile yet.</Text>
  <View style={s.profileRow}>{prefs.profilePhoto?<Image source={{uri:prefs.profilePhoto}} style={[s.profileImage,{borderColor:accent}]} resizeMode="cover"/>:<View style={[s.profileImage,{borderColor:accent,alignItems:'center',justifyContent:'center',backgroundColor:'#342039'}]}><Text style={{fontSize:26,fontWeight:'900',color:accent}}>{(prefs.name||'P').charAt(0).toUpperCase()}</Text></View>}
    <View style={{flex:1,gap:6}}><Button label={picking?'Choosing…':'Choose profile photo'} disabled={picking} accent={accent} onPress={photo}/>{!!prefs.profilePhoto&&<Button label="Remove photo" onPress={()=>onPref('profilePhoto','')} accent={accent} secondary/>}</View></View>
  {field('Display name','name','Your name or nickname',false,40)}
  {field('Username preview','username','your_username',false,24)}
  <Text style={s.hint}>This is a local username preview, not a registered login.</Text>
  {field('About me','about','Tell your story in your own words…',true,1000)}
  {field('Interests','interests','What do you genuinely enjoy?',true,600)}
  {field('Goals','profileGoals','What are you working toward?',true,600)}
  <Text style={s.hint}>Changes save automatically on your phone.</Text>
 </Group>;
}

export default function SettingsScreen({open,onClose,prefs,onPref,theme,onTheme,accent,ai,onCoach,onBlog,onReset,account,cloud,initialSection='Account'}) {
  const [section,setSection]=useState(initialSection);
  const [signingOut,setSigningOut]=useState(false);
  const userId=account.session?.user?.id;
  useEffect(()=>{if(open)setSection(initialSection)},[open,initialSection]);
  if(!open)return null;
  return <Modal visible animationType="slide" onRequestClose={onClose}>
    <SafeAreaProvider><SafeAreaView style={s.safe} edges={['top','bottom','left','right']}>
      <View style={[s.header,{borderBottomColor:accent}]}>
        <View style={{flex:1}}><Text style={[s.brand,{color:accent}]}>PINKPRINT</Text><Text style={s.title}>Settings</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Close settings" onPress={onClose} style={[s.close,{borderColor:accent}]}><Text style={s.label}>Done  ×</Text></Pressable>
      </View>
      <View style={s.sectionNav}>{['Account','AI','Profile','Appearance','Daily','Privacy'].map(t=><Pressable key={t} accessibilityRole="tab" accessibilityState={{selected:section===t}} onPress={()=>setSection(t)} style={[s.sectionTab,section===t&&{borderColor:accent,backgroundColor:'#29202d'}]}><Text style={[s.label,{fontSize:12},section===t&&{color:accent}]}>{t}</Text></Pressable>)}</View>
      <ScrollView key={section} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
        {section==='Account'&&<Group title="MY ACCOUNT" accent={accent}>
         {userId?<><Text style={s.label}>Signed in as {account.session.user.email}</Text><Text style={s.hint}>Your profile is private and saved in your account. Other personal content stays in your own local device workspace. Signing out keeps it on this device, but hides it until you sign back in.</Text><Button label="Edit private profile" accent={accent} secondary onPress={()=>setSection('Profile')}/><Button label={signingOut?'Signing out…':'Sign out'} accent={accent} disabled={signingOut} onPress={async()=>{setSigningOut(true);try{await account.signOut()}catch{Alert.alert('Could not sign out','Check your connection and try again.')}finally{setSigningOut(false)}}}/></>:<><Text style={s.label}>Device-only space</Text><Text style={s.hint}>Your original entries, boards, settings and photos are kept here. They are not automatically shared or copied into a new account.</Text><Button label="Sign in or create account" onPress={account.openLogin} accent={accent}/></>}
         <Text style={s.hint}>Private beta. Community profiles, messaging and sharing are not enabled.</Text>
        </Group>}
        {section==='AI'&&<>{ai.ready?<AISettings ai={ai} accent={accent} onCoach={onCoach}/> :<ActivityIndicator color={accent}/>}
        <Group title="AI & INTEGRATIONS" accent={accent}>
          <Option label="Coach conversation starters" value={prefs.showCoachSuggestions} onChange={v=>onPref('showCoachSuggestions',v)} accent={accent}/>
          <Button label="Manage WordPress in Blog Studio" onPress={onBlog} secondary accent={accent}/>
          <Text style={s.hint}>Opening Blog Studio does not publish anything or change your site.</Text>
        </Group></>}
        {section==='Profile'&&<>{userId?<CloudProfile cloud={cloud} userId={userId} accent={accent}/>:<PrivateProfileSettings prefs={prefs} onPref={onPref} accent={accent}/>}<Group title="MY EXPERIENCE" accent={accent}>
          <Text style={s.label}>Open app to</Text><Text style={s.hint}>Choose your starting screen for the next launch.</Text>
          <View style={s.chips}>{TAB_CHOICES.map(t=><Pressable key={t} accessibilityRole="button" accessibilityState={{selected:prefs.startTab===t}} onPress={()=>onPref('startTab',t)} style={[s.chip,{borderColor:accent},prefs.startTab===t&&{backgroundColor:accent}]}><Text style={[s.label,prefs.startTab===t&&{color:'#090910'}]}>{t}</Text></Pressable>)}</View>
        </Group>
        </>}
        {section==='Appearance'&&<AppearanceSettings prefs={prefs} onPref={onPref} theme={theme} onTheme={onTheme} accent={accent}/>}
        {section==='Daily'&&        <Group title="DAILY RESET & HOME" accent={accent}>
          <Option label="Three little priorities" value={prefs.showPriorities} onChange={v=>onPref('showPriorities',v)} accent={accent}/>
          <Option label="Mood check-in" value={prefs.showMood} onChange={v=>onPref('showMood',v)} accent={accent}/>
          <Option label="Step-by-step morning guidance" description="Keep your routine fields; hide the example instructions." value={prefs.showRoutineHelp} onChange={v=>onPref('showRoutineHelp',v)} accent={accent}/>
          <Option label="Evening reset" value={prefs.showEvening} onChange={v=>onPref('showEvening',v)} accent={accent}/>
          <Option label="AI-powered daily reset" description="Once per day on opening Home with AI connected. Uses OpenAI API credits and sends no personal notes for this generation." value={prefs.dailyAI} onChange={v=>onPref('dailyAI',v)} accent={accent}/>
          <Option label="Daily affirmation card" value={prefs.showAffirmation} onChange={v=>onPref('showAffirmation',v)} accent={accent}/>
          <Option label="Show XP and levels" description="Off by default. Your goals and Journey remain visible." value={prefs.showXP} onChange={v=>onPref('showXP',v)} accent={accent}/>
        </Group>
        }
        {section==='Privacy'&&<>        <Group title="PRIVACY & DATA" accent={accent}>
          <Text style={s.hint}>Your journal, routines, goals and chat history are stored on this device. AI chat sends messages to your configured Worker and its AI provider. Your API key belongs on the server only. Signed-in profile details and profile photos are saved privately to your account only when you press Save. App backgrounds and other personal content are stored locally in separate account workspaces; nothing is shared publicly. Device-only content remains accessible when choosing the device-only workspace on an unlocked phone.</Text>
          <Button label="Manage saved AI chat in Coach" onPress={onCoach} secondary accent={accent}/>
          <Button label="Reset app preferences" onPress={onReset} secondary accent={accent}/>
          <Text style={s.hint}>Resetting preferences does not delete your journal, vision boards, goals, chat, blog drafts or connection credentials.</Text>
        </Group>
        <Group title="ABOUT" accent={accent}><Text style={s.label}>PINKPRINT · v0.3.2</Text><Text style={s.hint}>Your personal blueprint. AI can make mistakes; use it as a thinking partner.</Text></Group></>}
      </ScrollView>
    </SafeAreaView></SafeAreaProvider>
  </Modal>;
}

const s=StyleSheet.create({
  safe:{flex:1,backgroundColor:DARK},header:{paddingHorizontal:18,paddingVertical:14,borderBottomWidth:1,flexDirection:'row',alignItems:'center',gap:12},
  brand:{fontSize:11,fontWeight:'900',letterSpacing:2},title:{fontSize:30,fontWeight:'900',color:TX},close:{borderWidth:1,borderRadius:13,paddingHorizontal:15,minHeight:48,justifyContent:'center'},
  sectionNav:{flexDirection:'row',flexWrap:'wrap',paddingHorizontal:12,paddingVertical:8,gap:6,backgroundColor:DARK},sectionTab:{paddingVertical:10,paddingHorizontal:9,borderWidth:1,borderColor:'#443748',borderRadius:10},preview:{minHeight:80,borderWidth:1,borderRadius:12,padding:14,gap:7},backgroundPreview:{width:'100%',height:150,borderRadius:12},profileRow:{flexDirection:'row',alignItems:'center',gap:12},profileImage:{width:72,height:72,borderRadius:36,borderWidth:2},
  content:{padding:16,paddingBottom:35,gap:14},group:{padding:16,borderRadius:20,backgroundColor:CARD,borderWidth:1,borderColor:'#443748',gap:11},
  groupTitle:{fontSize:12,fontWeight:'900',letterSpacing:1.2},label:{fontSize:14,fontWeight:'700',color:TX},hint:{color:MUTED,fontSize:13,lineHeight:19},
  input:{backgroundColor:DARK,borderWidth:1,borderColor:'#504352',borderRadius:12,padding:12,color:TX,minHeight:48,fontSize:14},
  tokenRow:{flexDirection:'row',alignItems:'center',gap:8},show:{paddingHorizontal:9,minHeight:48,justifyContent:'center'},
  button:{minHeight:48,borderRadius:13,borderWidth:1,alignItems:'center',justifyContent:'center',padding:12},buttonText:{fontSize:13,fontWeight:'900',textAlign:'center'},
  statusRow:{flexDirection:'row',alignItems:'center',gap:8},dot:{width:10,height:10,borderRadius:5},notice:{fontSize:13,lineHeight:20,fontWeight:'600'},
  option:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,paddingVertical:6},optionText:{flex:1,gap:3},
  chips:{flexDirection:'row',flexWrap:'wrap',gap:8},chip:{borderWidth:1,borderRadius:12,paddingHorizontal:13,paddingVertical:10},colorChip:{borderWidth:1,borderRadius:12,padding:10,flexDirection:'row',alignItems:'center',gap:7},swatch:{height:15,width:15,borderRadius:8,borderWidth:1},
});
