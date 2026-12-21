import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Image, Pressable, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {useWorkspaceStorage,makeWorkspaceStorage,WorkspaceProvider} from './WorkspaceStorage';
import AccountGate,{useAccount} from './AccountGate';
import {useCloudProfile} from './CloudProfile';
import VisionStudio from './VisionStudio';
import BlogStudio from './BlogStudio';
import AIChat from './AIChat';
import SettingsScreen,{DEFAULT_PREFS,PREFS_KEY} from './SettingsScreen';
import {useAIConnection,useAIHistory} from './AIConnection';
import {AppearanceContext,useAppearance,ThemeText as Text,ThemeInput as TextInput} from './Appearance';
import ProfileCard from './ProfileCard';
import {useDailyPlan} from './DailyPlan';
import HustleStudio from './HustleStudio';

const P='#ff1493', CY='#00f5ff', PU='#a855f7', BK='#07070a', CD='#15151c', TX='#fff7fb', M='#a8a8b3';
const tabs=['Home','Me','Coach','Create','Hustle','Goals','Journey'];
const moods=['LOW','MEH','OKAY','GOOD','GREAT'];
const habitList=['Morning reset','Move my body','Do one thing for future me'];
const challengeOptions=[{id:'confidence7',name:'7-Day Confidence',days:7,desc:'Practice keeping small promises to yourself.'},{id:'discipline30',name:'30-Day Self-Discipline',days:30,desc:'Build consistency with tiny repeatable actions.'},{id:'selflove7',name:'7-Day Self-Love',days:7,desc:'Practice kindness, boundaries, and care.'},{id:'declutter7',name:'7-Day Declutter',days:7,desc:'Create more calm in your space.'},{id:'money7',name:'7-Day Money Reset',days:7,desc:'Get intentional about money.'}]
const valuePrompts=['What matters to me?','What makes me feel most like myself?','What am I ready to outgrow?','What do I want more of in my life?'];
const coachModes=[
  {id:'reflect',label:'Reflect',intro:'Let’s slow down and separate the facts from the story your mind is telling.'},
  {id:'plan',label:'Make a plan',intro:'Make this smaller. Choose one next step you can realistically do today.'},
  {id:'confidence',label:'Confidence',intro:'Confidence grows when you keep small promises to yourself. What is one promise you can keep today?'},
  {id:'stuck',label:'Get unstuck',intro:'You do not have to solve your whole life right now. Name the next useful action, not the entire outcome.'},
  {id:'gratitude',label:'Find a win',intro:'Progress counts even when it is quiet. What did you handle, learn, or try today?'}
];
function Card({title,children,cyan=false,style}){const appearance=useAppearance();return <View style={[s.card,appearance.compact&&{padding:11,marginBottom:8,borderRadius:14},appearance.photo&&{backgroundColor:'rgba(21,21,28,.88)'},cyan&&s.cyan,style]}><Text style={[s.ct,cyan&&{color:CY}]}>{title}</Text>{children}</View>}
function Field({value,onChangeText,placeholder,multiline=false,style}){return <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#686875" multiline={multiline} style={[s.input,multiline&&s.multiline,style]} textAlignVertical={multiline?'top':'center'}/> }
function Action({label,onPress,secondary=false}){return <Pressable accessibilityRole="button" onPress={onPress} style={[s.btn,secondary&&s.btnSecondary]}><Text style={[s.btnText,secondary&&s.btnTextSecondary]}>{label}</Text></Pressable>}
function Empty({children}){return <Text style={s.empty}>{children}</Text>}
export default function App(){
 const account=useAccount();
 const userId=account.session?.user?.id||null;
 const scope=useMemo(()=>makeWorkspaceStorage(userId),[userId]);
 if(!account.ready||account.recovering&&userId||!userId&&!account.guest)return <AccountGate account={account}/>;
 return <WorkspaceProvider key={userId||'guest'} storage={scope}><AppWorkspace account={account}/></WorkspaceProvider>;
}
function AppWorkspace({account}){
 const {async:AsyncStorage,userId}=useWorkspaceStorage();
 const cloud=useCloudProfile(userId);
 const [tab,setTab]=useState('Home');
 const [settingsOpen,setSettingsOpen]=useState(false);
 const [settingsSection,setSettingsSection]=useState('AI');
 const openSettings=(section='AI')=>{setSettingsSection(section);setSettingsOpen(true)};
 const [prefs,setPrefs]=useState(DEFAULT_PREFS);
 const prefsRef=useRef(DEFAULT_PREFS),prefQueue=useRef(Promise.resolve());
 const [coachPrompt,setCoachPrompt]=useState(null);
 const ai=useAIConnection();
 const aiHistory=useAIHistory();
 const openCoach=()=>{setSettingsOpen(false);setTab('Coach')};
 const askCoach=prompt=>{setCoachPrompt({text:prompt,id:Date.now()});openCoach()};
 const updatePrefs=next=>{prefsRef.current=next;setPrefs(next);prefQueue.current=prefQueue.current.catch(()=>{}).then(()=>AsyncStorage.setItem(PREFS_KEY,JSON.stringify(next))).catch(()=>Alert.alert('Could not save preferences','Please try again.'))};
 const onPref=(key,value)=>updatePrefs({...prefsRef.current,[key]:value});
 const resetPrefs=()=>Alert.alert('Reset app preferences?','Your personal content and connections will be kept.',[{text:'Cancel',style:'cancel'},{text:'Reset',onPress:()=>{updatePrefs({...DEFAULT_PREFS,name:prefsRef.current.name,username:prefsRef.current.username,about:prefsRef.current.about,interests:prefsRef.current.interests,profileGoals:prefsRef.current.profileGoals,profilePhoto:prefsRef.current.profilePhoto});setAppTheme('pink')}}]);

 const [section,setSection]=useState('Journal'); const [journeyFilter,setJourneyFilter]=useState('ALL');
 const [journal,setJournal]=useState(''); const [entries,setEntries]=useState([]); const [journeyEvents,setJourneyEvents]=useState([]); const journeyRef=useRef([]),journeyQueue=useRef(Promise.resolve());
 const [goal,setGoal]=useState(''); const [goals,setGoals]=useState([]);
 const [focus,setFocus]=useState(''); const [focusStatus,setFocusStatus]=useState('');
 const [priorities,setPriorities]=useState(['','','']); const [eveningReflection,setEveningReflection]=useState('');
 const [morningPlan,setMorningPlan]=useState({reset:'',movement:'',meTime:''});
 const [challenge,setChallenge]=useState(null); const [challengeDays,setChallengeDays]=useState([]);
 const [vaultItems,setVaultItems]=useState([]); const [vaultText,setVaultText]=useState(''); const [vaultType,setVaultType]=useState('QUOTE');
 const [futureSelf,setFutureSelf]=useState(''); const [theme,setTheme]=useState('pink'); const focusSaveQueue=useRef(Promise.resolve()); const [mood,setMood]=useState('');
 const [done,setDone]=useState([]); const [doneDate,setDoneDate]=useState('');
 const [xp,setXp]=useState(0);
 const [values,setValues]=useState({matters:'',myself:'',outgrow:'',more:''});
 const [coachMode,setCoachMode]=useState('reflect'); const [coachNote,setCoachNote]=useState(''); const [coachSaved,setCoachSaved]=useState([]);
 const [boardTitle,setBoardTitle]=useState('My next chapter'); const [boardNote,setBoardNote]=useState(''); const [boardItems,setBoardItems]=useState([]);
 const [draftTitle,setDraftTitle]=useState(''); const [draftBody,setDraftBody]=useState(''); const [drafts,setDrafts]=useState([]);
 const [loaded,setLoaded]=useState(false);
 const daily=useDailyPlan({ai,enabled:prefs.dailyAI,active:loaded&&tab==='Home'&&!settingsOpen});
 const dailyPlan=daily.plan;
 useEffect(()=>{if(!loaded)return;const today=new Date().toDateString();if(doneDate!==today){setDone([]);setDoneDate(today);AsyncStorage.multiSet([['habits','[]'],['habitDate',JSON.stringify(today)]]).catch(()=>{})}},[daily.date,loaded,doneDate]);

 useEffect(()=>{(async()=>{try{
  const keys=['entries','goals','focus','mood','habits','habitDate','xp','values','coachSaved','boardItems','drafts','journeyEvents','priorities','eveningReflection','morningPlan','challenge','challengeDays','vaultItems','futureSelf','theme',PREFS_KEY];
  const pairs=await AsyncStorage.multiGet(keys); const d=Object.fromEntries(pairs);
  const read=(k,fallback)=>{try{return d[k]?JSON.parse(d[k]):fallback}catch{return fallback}};
  const savedPrefs={...DEFAULT_PREFS,...read(PREFS_KEY,{})};if(!tabs.includes(savedPrefs.startTab))savedPrefs.startTab='Home';prefsRef.current=savedPrefs;setPrefs(savedPrefs);setTab(savedPrefs.startTab);
  const oldEntries=read('entries',[]).map((e,i)=>({...e,id:e.id||'legacy-entry-'+i,createdAt:e.createdAt||e.date||'Earlier',date:e.date||e.createdAt||'Earlier',timestamp:e.timestamp||0}));const oldGoals=read('goals',[]).map((g,i)=>({...g,id:g.id||'legacy-goal-'+i,createdAt:g.createdAt||''}));setEntries(oldEntries);setGoals(oldGoals);journeyRef.current=read('journeyEvents',[]);setJourneyEvents(journeyRef.current);setFocus(read('focus',''));setMood(read('mood',''));
  setPriorities(read('priorities',['','','']));setEveningReflection(read('eveningReflection',''));setMorningPlan(read('morningPlan',{reset:'',movement:'',meTime:''}));setChallenge(read('challenge',null));setChallengeDays(read('challengeDays',[]));setVaultItems(read('vaultItems',[]));setFutureSelf(read('futureSelf',''));setTheme(read('theme','pink'));
  const today=new Date().toDateString(); const oldDate=read('habitDate','');
  setDone(oldDate===today?read('habits',[]):[]);setDoneDate(today);setXp(read('xp',0));
  setValues(read('values',{matters:'',myself:'',outgrow:'',more:''}));setCoachSaved(read('coachSaved',[]));setBoardItems(read('boardItems',[]));setDrafts(read('drafts',[]));
 }catch(e){console.warn('PINKPRINT data load failed',e)}finally{setLoaded(true)}})()},[]);
 const persist=async(key,value,setter)=>{setter(value);try{await AsyncStorage.setItem(key,JSON.stringify(value))}catch(e){Alert.alert('Could not save','Your device could not save this change. Please check available storage and try again.')}};
 const setFocusSaved=(v)=>{setFocus(v);setFocusStatus('Saving…');focusSaveQueue.current=focusSaveQueue.current.catch(()=>{}).then(()=>AsyncStorage.setItem('focus',JSON.stringify(v))).then(()=>setFocusStatus('Saved on this device')).catch(()=>setFocusStatus('Could not save — tap SAVE FOCUS to retry'));};
 const recordJourney=async(label,text)=>{
  const now=Date.now(),next=[{id:String(now)+'-'+Math.random().toString(36).slice(2,7),label,text,date:new Date(now).toLocaleString(),timestamp:now},...journeyRef.current];
  journeyRef.current=next;setJourneyEvents(next);
  journeyQueue.current=journeyQueue.current.catch(()=>{}).then(()=>AsyncStorage.setItem('journeyEvents',JSON.stringify(next)));
  try{await journeyQueue.current;return true}catch{Alert.alert('Could not save to Journey','Check device storage and try again.');return false}
 };
 const saveFocus=async()=>{setFocusStatus('Saving…');try{await focusSaveQueue.current.catch(()=>{});await AsyncStorage.setItem('focus',JSON.stringify(focus));if(focus.trim()){const saved=await recordJourney('DAILY FOCUS',focus.trim());setFocusStatus(saved?'Saved to My Journey':'Could not save to Journey — tap to retry')}else setFocusStatus('Add a focus first')}catch{setFocusStatus('Could not save — check device storage and try again')}};
 const addXp=async(n)=>{const next=xp+n;setXp(next);try{await AsyncStorage.setItem('xp',JSON.stringify(next))}catch{}};
 const level=Math.floor(xp/100)+1;
 const completedGoals=goals.filter(g=>g.done).length;
 const timeline=useMemo(()=>[
  ...entries.map(e=>({date:e.createdAt,label:'JOURNAL',text:e.text,sort:e.timestamp||0})),
  ...goals.filter(g=>g.doneAt).map(g=>({date:g.doneAt,label:'GOAL COMPLETED',text:g.text,sort:g.doneAtMs||0})),
  ...coachSaved.map(c=>({date:c.date,label:'COACH NOTE',text:c.note,sort:c.timestamp||0})),
  ...boardItems.map(b=>({date:b.date,label:'VISION',text:b.title+(b.note?' — '+b.note:''),sort:b.timestamp||0})),
  ...journeyEvents.map(e=>({date:e.date,label:e.label,text:e.text,sort:e.timestamp||0})),
  ...vaultItems.map(v=>({date:v.date,label:v.type,text:v.text,sort:v.timestamp||0}))
 ].sort((a,b)=>b.sort-a.sort),[entries,goals,coachSaved,boardItems,journeyEvents,vaultItems]);

 const saveEntry=async()=>{if(!journal.trim())return;const now=Date.now();const next=[{id:String(now),text:journal.trim(),date:new Date(now).toLocaleString(),createdAt:new Date(now).toLocaleString(),timestamp:now},...entries];await persist('entries',next,setEntries);setJournal('');await addXp(10)};
 const addGoal=async()=>{if(!goal.trim())return;const next=[{id:String(Date.now()),text:goal.trim(),done:false,createdAt:new Date().toLocaleDateString()},...goals];await persist('goals',next,setGoals);setGoal('')};
 const toggleGoal=async(g)=>{const next=goals.map(x=>x.id===g.id?{...x,done:!x.done,doneAt:!x.done?new Date().toLocaleString():'',doneAtMs:!x.done?Date.now():0}:x);await persist('goals',next,setGoals);if(!g.done)await addXp(15)};
 const deleteGoal=(g)=>Alert.alert('Delete this goal?','This removes it from your list.',[{text:'Cancel',style:'cancel'},{text:'Delete',style:'destructive',onPress:()=>persist('goals',goals.filter(x=>x.id!==g.id),setGoals)}]);
 const toggleHabit=async(h)=>{const next=done.includes(h)?done.filter(x=>x!==h):[...done,h];setDone(next);setDoneDate(new Date().toDateString());try{await AsyncStorage.multiSet([['habits',JSON.stringify(next)],['habitDate',JSON.stringify(new Date().toDateString())]])}catch{}if(!done.includes(h))await addXp(5)};
 const chooseMood=async(m)=>{setMood(m);try{await AsyncStorage.setItem('mood',JSON.stringify(m))}catch{}};
 const saveValues=async(next)=>{setValues(next);try{await AsyncStorage.setItem('values',JSON.stringify(next))}catch{Alert.alert('Could not save','Please try again.')}};
 const saveMeToJourney=async()=>{const lines=[['What matters to me',values.matters],['What makes me feel like myself',values.myself],['What I am ready to outgrow',values.outgrow],['What I want more of',values.more]].filter(x=>x[1]?.trim());if(!lines.length){Alert.alert('Add a little about yourself','Write at least one answer first, then save it to My Journey.');return}await recordJourney('MY BLUEPRINT',lines.map(x=>x[0]+': '+x[1].trim()).join('\n'));Alert.alert('Added to My Journey','Your Me section reflection is now part of your timeline.')};
 const saveCoach=async()=>{if(!coachNote.trim())return;const now=Date.now();const next=[{id:String(now),mode:coachMode,note:coachNote.trim(),date:new Date(now).toLocaleString(),timestamp:now},...coachSaved];await persist('coachSaved',next,setCoachSaved);setCoachNote('');await addXp(5)};
 const saveBoard=async()=>{if(!boardTitle.trim()&&!boardNote.trim())return;const now=Date.now();const next=[{id:String(now),title:boardTitle.trim()||'Untitled vision',note:boardNote.trim(),date:new Date(now).toLocaleDateString(),timestamp:now},...boardItems];await persist('boardItems',next,setBoardItems);setBoardNote('');await addXp(5)};
 const saveDraft=async()=>{if(!draftTitle.trim()&&!draftBody.trim())return;const now=Date.now();const next=[{id:String(now),title:draftTitle.trim()||'Untitled draft',body:draftBody.trim(),date:new Date(now).toLocaleString(),timestamp:now},...drafts];await persist('drafts',next,setDrafts);setDraftTitle('');setDraftBody('')};
 const deleteDraft=(d)=>Alert.alert('Delete draft?','This cannot be undone.',[{text:'Cancel',style:'cancel'},{text:'Delete',style:'destructive',onPress:()=>persist('drafts',drafts.filter(x=>x.id!==d.id),setDrafts)}]);
 const deleteEntry=(e)=>Alert.alert('Delete journal entry?','This cannot be undone.',[{text:'Cancel',style:'cancel'},{text:'Delete',style:'destructive',onPress:()=>persist('entries',entries.filter(x=>x.id!==e.id),setEntries)}]);
 const mode=coachModes.find(m=>m.id===coachMode)||coachModes[0];
 const savePriorities=async(next)=>{setPriorities(next);try{await AsyncStorage.setItem('priorities',JSON.stringify(next))}catch{}};
 const saveMorningPlan=async(key,value)=>{const next={...morningPlan,[key]:value};setMorningPlan(next);try{await AsyncStorage.setItem('morningPlan',JSON.stringify(next))}catch{Alert.alert('Could not save','Please try again.')}};
 const saveEvening=async()=>{try{await AsyncStorage.setItem('eveningReflection',JSON.stringify(eveningReflection));if(eveningReflection.trim())await recordJourney('EVENING REFLECTION',eveningReflection.trim());Alert.alert('Day wrapped up','Your reflection is saved. Rest is part of the plan, too.')}catch{Alert.alert('Could not save','Please try again.')}};
 const startChallenge=async(ch)=>{if(challenge?.id===ch.id)return;if(challenge&&challengeDays.length){Alert.alert('Start a different challenge?','This replaces the current challenge checklist. Journey entries already saved stay.',[{text:'Cancel',style:'cancel'},{text:'Start',onPress:()=>activateChallenge(ch)}]);return}activateChallenge(ch)};
 const activateChallenge=async(ch)=>{setChallenge(ch);setChallengeDays([]);try{await AsyncStorage.multiSet([['challenge',JSON.stringify(ch)],['challengeDays','[]']])}catch{Alert.alert('Could not save','Please try again.')}};
 const challengeRef=useRef(challengeDays);challengeRef.current=challengeDays;
 const challengeQueue=useRef(Promise.resolve());
 const toggleChallengeDay=async(day)=>{
  if(!challenge||day<1||day>challenge.days)return;
  const previous=challengeRef.current,wasDone=previous.includes(day);
  const next=(wasDone?previous.filter(n=>n!==day):[...previous,day]).sort((a,b)=>a-b);
  challengeRef.current=next;setChallengeDays(next);
  challengeQueue.current=challengeQueue.current.catch(()=>{}).then(()=>AsyncStorage.setItem('challengeDays',JSON.stringify(next)));
  try{await challengeQueue.current}catch{Alert.alert('Could not save challenge day','Check storage and try again.');return}
  if(!wasDone&&next.length===challenge.days){await recordJourney('CHALLENGE COMPLETED',challenge.name+' — '+challenge.days+' days');Alert.alert('Challenge complete!','You showed up for yourself. That matters.')}
 };
 const undoChallengeDay=()=>{if(challengeRef.current.length)toggleChallengeDay(challengeRef.current[challengeRef.current.length-1])};
 const completeChallengeDay=()=>{if(!challenge)return;const day=Array.from({length:challenge.days},(_,i)=>i+1).find(n=>!challengeRef.current.includes(n));if(day)toggleChallengeDay(day)};
 const challengeGrid=()=>challenge&&<View style={s.chips}>{Array.from({length:challenge.days},(_,i)=>i+1).map(day=><Pressable key={day} accessibilityRole="checkbox" accessibilityLabel={'Challenge day '+day} accessibilityState={{checked:challengeDays.includes(day)}} onPress={()=>toggleChallengeDay(day)} style={[s.challengeDay,challengeDays.includes(day)&&{backgroundColor:CY,borderColor:CY}]}><Text style={[s.chipText,challengeDays.includes(day)&&{color:BK}]}>{day}{challengeDays.includes(day)?' ✓':''}</Text></Pressable>)}</View>;
 const saveVaultItem=async()=>{if(!vaultText.trim())return;const now=Date.now();const next=[{id:String(now),type:vaultType,text:vaultText.trim(),date:new Date(now).toLocaleDateString(),timestamp:now},...vaultItems];await persist('vaultItems',next,setVaultItems);setVaultText('');await addXp(2)};
 const saveFutureSelf=async()=>{await AsyncStorage.setItem('futureSelf',JSON.stringify(futureSelf));if(futureSelf.trim())await recordJourney('LETTER TO FUTURE ME',futureSelf.trim());Alert.alert('Saved','Your letter is saved in your blueprint and Journey.')};
 const setAppTheme=async(v)=>{setTheme(v);try{await AsyncStorage.setItem('theme',JSON.stringify(v))}catch{}};
 const accent=theme==='custom'?prefs.customAccent:theme==='cyan'?CY:theme==='purple'?PU:P;
 const appearance={textColor:prefs.textColor,compact:prefs.layout==='compact',photo:prefs.backgroundMode==='photo'&&!!prefs.backgroundPhoto};
 const badges=[...(entries.length>=1?[{name:'FIRST PAGE',desc:'You wrote your first journal page.'}]:[]),...(goals.filter(g=>g.done).length>=1?[{name:'GOAL GETTER',desc:'You completed a goal.'}]:[]),...(prefs.showXP&&xp>=100?[{name:'100 XP CLUB',desc:'You earned 100 experience points.'}]:[]),...(challenge&&challengeDays.length>=challenge.days?[{name:'COMMITMENT KEEPER',desc:'You completed a growth challenge.'}]:[]),...(timeline.length>=10?[{name:'STORY BUILDER',desc:'You saved ten moments in your Journey.'}]:[])];
 const monthMoments=timeline.filter(x=>{const d=new Date(x.sort||0),n=new Date();return x.sort&&d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear()}).length;
 if(!loaded)return <SafeAreaProvider><SafeAreaView edges={['top','bottom','left','right']} style={s.safe}><StatusBar style="light"/><View style={s.loading}><Text style={[s.logo,{color:accent,textShadowColor:accent}]}>PINKPRINT</Text><Text style={s.dim}>Opening your blueprint…</Text></View></SafeAreaView></SafeAreaProvider>;
 return <AppearanceContext.Provider value={appearance}><SafeAreaProvider><SafeAreaView edges={['top','bottom','left','right']} style={[s.safe,{backgroundColor:prefs.backgroundColor}]}><StatusBar style="light"/>
  {appearance.photo&&<Image pointerEvents="none" accessible={false} source={{uri:prefs.backgroundPhoto}} resizeMode="cover" style={[StyleSheet.absoluteFillObject,{width:'100%',height:'100%',opacity:prefs.backgroundOpacity}]} />}
  <View style={[s.head,{borderBottomColor:accent}]}>{prefs.showPrint&&<View pointerEvents="none" style={[s.print,{backgroundColor:accent}]}><Text style={s.spots}>◉　●　◎　◉{'\n'}●　◎　◉　●{'\n'}◎　◉　●　◎</Text></View>}<View style={s.headerRow}><View style={{flex:1,minWidth:0}}><Text numberOfLines={1} adjustsFontSizeToFit style={[s.logo,{color:accent,textShadowColor:accent}]}>PINKPRINT</Text><Text style={s.tag}>YOUR LIFE • YOUR BLUEPRINT</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Open PinkPrint settings" onPress={()=>openSettings('Account')} style={[s.gear,{borderColor:accent}]}><Text style={[s.gearIcon,{color:accent}]}>⚙</Text><Text style={s.gearLabel}>Settings</Text></Pressable></View></View>
  <ScrollView key={tab} contentContainerStyle={[s.body,appearance.compact&&{padding:10,paddingBottom:24}]} keyboardShouldPersistTaps="handled">
   {tab==='Home'&&<><Text style={s.hero}>{prefs.name.trim()?'HEY, '+prefs.name.trim().toUpperCase()+'.':'YOUR NEXT CHAPTER.'}</Text><Text style={s.sub}>Small choices. Real progress. No perfection required.</Text>
    {prefs.showAffirmation&&<Card title={'TODAY’S AFFIRMATION · '+dailyPlan.theme.toUpperCase()}><Text style={s.quote}>“{dailyPlan.quote}”</Text><Text style={s.dim}>{dailyPlan.source==='ai'?'AI-generated daily reset':daily.busy?'Preparing your AI-powered reset…':'Daily inspiration · available offline'}</Text>{!!daily.error&&<Text style={s.dim}>{daily.error}</Text>}{prefs.dailyAI&&ai.configured&&daily.attemptedToday&&dailyPlan.source!=='ai'&&!daily.busy&&<Action label="RETRY AI DAILY RESET" onPress={daily.retry} secondary/>}{!ai.configured&&<Action label="CONNECT AI FOR PERSONALIZED DAILY RESETS" onPress={()=>openSettings('AI')} secondary/>}</Card>}
    <Card title={'TODAY’S THEME · '+dailyPlan.theme.toUpperCase()} cyan><Text style={s.text}>{dailyPlan.focus}</Text><Action label="OPEN HUSTLE" onPress={()=>setTab('Hustle')} secondary/></Card>
    <Card title="TODAY'S FOCUS"><Text style={s.dim}>{dailyPlan.focus}</Text><Field value={focus} onChangeText={setFocusSaved} placeholder="What matters most today?"/>{!focus.trim()&&<Action label="USE TODAY’S SUGGESTED FOCUS" onPress={()=>setFocusSaved(dailyPlan.focus)} secondary/>}<Text style={s.dim}>{focusStatus||'Your focus is saved automatically on this device.'}</Text><Action label="SAVE FOCUS TO MY JOURNEY" onPress={saveFocus} secondary/></Card>
    {prefs.showPriorities&&<Card title="THREE LITTLE PRIORITIES" cyan><Text style={s.dim}>Keep today realistic. One is enough if that's what you have.</Text>{priorities.map((p,i)=><Field key={i} value={p} onChangeText={v=>savePriorities(priorities.map((x,j)=>j===i?v:x))} placeholder={dailyPlan.priorities[i]||('Priority '+(i+1)+'…')}/>)}</Card>}
    {prefs.showMood&&<Card title="QUICK CHECK-IN" cyan><Text style={s.text}>How are you feeling?</Text><View style={s.chips}>{moods.map(m=><Pressable accessibilityRole="button" key={m} onPress={()=>chooseMood(m)} style={[s.chip,mood===m&&s.chipOn]}><Text style={[s.chipText,mood===m&&{color:BK}]}>{m}</Text></Pressable>)}</View></Card>}
    <Card title="DAILY RESET"><Text style={s.dim}>A gentle check-in with yourself. Choose what each step looks like today, then check it off when you've done it.</Text>{habitList.map(h=><Pressable accessibilityRole="checkbox" accessibilityState={{checked:done.includes(h)}} key={h} onPress={()=>toggleHabit(h)} style={s.line}><Text style={[s.box,done.includes(h)&&{color:CY}]}>{done.includes(h)?'◆':'◇'}</Text><Text style={[s.text,done.includes(h)&&s.done]}>{h}</Text></Pressable>)}<Text style={s.dim}>Your checklist resets each day. Your progress is saved on this device.</Text><View style={s.divider}/><Text style={[s.ct,{color:CY,marginTop:5}]}>YOUR GUIDED MORNING ROUTINE</Text><Text style={s.dim}>Make these steps yours. Short answers are perfect, and you can change them whenever you like.</Text><Text style={s.text}>1. MORNING RESET</Text>{prefs.showRoutineHelp&&<Text style={s.dim}>{dailyPlan.morning} Examples: drink water, wash up, open your curtains, or take a few breaths.</Text>}<Field value={morningPlan.reset} onChangeText={v=>saveMorningPlan('reset',v)} placeholder={dailyPlan.morning}/><Text style={s.text}>2. MOVE MY BODY</Text>{prefs.showRoutineHelp&&<Text style={s.dim}>{dailyPlan.movement} Try a comfortable stretch, walk or dance.</Text>}<Field value={morningPlan.movement} onChangeText={v=>saveMorningPlan('movement',v)} placeholder={dailyPlan.movement}/><Text style={s.text}>3. DO ONE THING FOR ME</Text>{prefs.showRoutineHelp&&<Text style={s.dim}>{dailyPlan.meTime} Try skincare, reading, a hobby or relaxing. It doesn’t have to be productive.</Text>}<Field value={morningPlan.meTime} onChangeText={v=>saveMorningPlan('meTime',v)} placeholder={dailyPlan.meTime}/><Text style={s.dim}>Your routine plan saves automatically on this device. It is a guide, not a rulebook.</Text>
    {prefs.showEvening&&<><View style={s.divider}/><Text style={[s.ct,{color:CY,marginTop:8}]}>EVENING RESET</Text><Text style={s.text}>{dailyPlan.evening}</Text><Field value={eveningReflection} onChangeText={setEveningReflection} placeholder="A win, a lesson, or something you're letting go of…" multiline/><Action label="CLOSE OUT MY DAY" onPress={saveEvening}/></>}</Card>
    {challenge&&<Card title={'YOUR CHALLENGE · '+challenge.name}><Text style={s.text}>{challenge.desc}</Text><Text style={s.num}>{challengeDays.length} / {challenge.days} days</Text><View style={s.progressTrack}><View style={[s.progressFill,{width:(challengeDays.length/challenge.days*100)+'%'}]}/></View>{challengeGrid()}<Action label="MARK NEXT DAY COMPLETE" onPress={completeChallengeDay}/>{challengeDays.length>0&&<Action label="UNDO LAST COMPLETED DAY" onPress={undoChallengeDay} secondary/>}</Card>}
    <View style={s.chips}><Pressable style={s.chip} onPress={()=>setTab('Goals')}><Text style={s.chipText}>OPEN CHALLENGES</Text></Pressable><Pressable style={s.chip} onPress={()=>{setSection('Vision');setTab('Create')}}><Text style={s.chipText}>OPEN VISION BOARD</Text></Pressable><Pressable style={s.chip} onPress={()=>setTab('Journey')}><Text style={s.chipText}>VIEW MY JOURNEY</Text></Pressable></View>
    <View style={s.row}>{prefs.showXP&&<View style={s.stat}><Text style={s.num}>{xp}</Text><Text style={s.dim}>XP • LEVEL {level}</Text></View>}<View style={s.stat}><Text style={[s.num,{color:CY}]}>{completedGoals}</Text><Text style={s.dim}>GOALS DONE</Text></View></View>
   </>}
   {tab==='Me'&&<><Text style={s.hero}>MY BLUEPRINT</Text><Text style={s.sub}>You're the author. This is a space to discover, not define, you.</Text><ProfileCard cloud={!!userId} prefs={userId?{...prefs,name:cloud.record?.display_name||'',username:cloud.record?.username||'',about:cloud.record?.about||'',interests:cloud.record?.interests||'',profileGoals:cloud.record?.goals||'',profilePhoto:cloud.avatar}:prefs} accent={accent} onEdit={()=>openSettings('Profile')}/>
    {valuePrompts.map((p,i)=>{const k=['matters','myself','outgrow','more'][i];return <Card key={k} title={p.toUpperCase()}><Field value={values[k]} onChangeText={v=>saveValues({...values,[k]:v})} placeholder="Write what feels true for you…" multiline/></Card>})}
    <Action label="SAVE MY BLUEPRINT TO MY JOURNEY" onPress={saveMeToJourney}/>
    <Card title="LETTER TO MY FUTURE SELF" cyan><Text style={s.dim}>Write to the version of you you're becoming.</Text><Field value={futureSelf} onChangeText={setFutureSelf} placeholder="Dear future me…" multiline/><Action label="SAVE LETTER TO MY JOURNEY" onPress={saveFutureSelf}/></Card>
    <Card title="MAKE PINKPRINT YOURS"><Text style={s.dim}>Choose your accent mood.</Text><View style={s.chips}>{[{id:'pink',label:'PINK',color:P},{id:'cyan',label:'CYAN',color:CY},{id:'purple',label:'PURPLE',color:PU}].map(t=><Pressable key={t.id} onPress={()=>setAppTheme(t.id)} style={[s.chip,{borderColor:t.color},theme===t.id&&{backgroundColor:t.color}]}><Text style={[s.chipText,theme===t.id&&{color:BK}]}>{t.label}</Text></Pressable>)}</View></Card>
    <Card title="LIFE AREAS" cyan><Text style={s.text}>Self • Style • Relationships • Home • Money • Career • Creativity • Fun</Text><Text style={s.dim}>You get to decide what each area means to you.</Text></Card>
   </>}
   {tab==='Coach'&&<><Text style={s.hero}>YOUR POCKET COACH</Text><Text style={s.sub}>A real AI thinking partner for reflection, planning, self-discovery, and creativity. Connect your private AI service in settings to start chatting.</Text>
    <AIChat ai={ai} history={aiHistory} onSettings={()=>openSettings('AI')} showSuggestions={prefs.showCoachSuggestions} prompt={coachPrompt} onPromptUsed={()=>setCoachPrompt(null)}/>
    <Card title="OFFLINE REFLECTION" cyan><Text style={s.dim}>Want to write without AI? Your original guided reflection tools still work offline.</Text><View style={s.chips}>{coachModes.map(m=><Pressable key={m.id} onPress={()=>setCoachMode(m.id)} style={[s.chip,coachMode===m.id&&s.chipOn]}><Text style={[s.chipText,coachMode===m.id&&{color:BK}]}>{m.label.toUpperCase()}</Text></Pressable>)}</View><Text style={s.text}>{mode.intro}</Text><Field value={coachNote} onChangeText={setCoachNote} placeholder="Write your thoughts or next step…" multiline/><Action label={prefs.showXP?"SAVE REFLECTION  +5 XP":"SAVE REFLECTION"} onPress={saveCoach}/></Card>
    {coachSaved.map(c=><Card key={c.id} title={c.mode.toUpperCase()+' • '+c.date}><Text style={s.text}>{c.note}</Text></Card>)}
   </>}{tab==='Create'&&<><Text style={s.hero}>CREATE STUDIO</Text><Text style={s.sub}>Ideas, dreams, words, and little pieces of your next chapter.</Text>
    <View style={s.chips}>{['Journal','Vision','Blog'].map(x=><Pressable key={x} onPress={()=>setSection(x)} style={[s.chip,section===x&&s.chipOn]}><Text style={[s.chipText,section===x&&{color:BK}]}>{x.toUpperCase()}</Text></Pressable>)}</View>
    {section==='Journal'&&<><Card title="PRIVATE JOURNAL" cyan><Field value={journal} onChangeText={setJournal} placeholder="What happened? What did you feel? What do you need?" multiline/><Action label={prefs.showXP?"SAVE ENTRY  +10 XP":"SAVE ENTRY"} onPress={saveEntry}/></Card>{entries.map(e=><Card key={e.id} title={e.date}><Text style={s.text}>{e.text}</Text><Pressable onPress={()=>deleteEntry(e)}><Text style={s.delete}>DELETE ENTRY</Text></Pressable></Card>)}{!entries.length&&<Empty>Your first entry can be messy. It just has to be yours.</Empty>}</>}
    {section==='Vision'&&<VisionStudio onJourney={recordJourney}/>}
    {section==='Blog'&&<BlogStudio/>}
   </>}
   {tab==='Hustle'&&<><Text style={s.hero}>MY HUSTLE</Text><Text style={s.sub}>Build your independence, skills and ambitions one practical step at a time.</Text><HustleStudio accent={accent} onAskCoach={askCoach} onJourney={recordJourney}/></>}
   {tab==='Goals'&&<><Text style={s.hero}>GOALS THAT FEEL LIKE YOU.</Text><Text style={s.sub}>Make it meaningful. Make it manageable. Keep going.</Text>
    {challenge&&<Card title={'CURRENT CHALLENGE · '+challenge.name}><Text style={s.dim}>Tap an individual day to check or uncheck it.</Text>{challengeGrid()}<Text style={s.text}>{challengeDays.length} / {challenge.days} completed</Text></Card>}<Card title="GROWTH CHALLENGES" cyan><Text style={s.dim}>Choose a guided challenge. This is support, not pressure.</Text>{challengeOptions.map(ch=><View key={ch.id} style={{marginBottom:9}}><Text style={s.text}>{ch.name} · {ch.days} days</Text><Text style={s.dim}>{ch.desc}</Text><Action label={challenge?.id===ch.id?'CURRENT CHALLENGE':'START THIS CHALLENGE'} secondary onPress={()=>startChallenge(ch)}/></View>)}{challenge&&<Action label="CLEAR CURRENT CHALLENGE" secondary onPress={()=>Alert.alert('Clear challenge?','Your completed days will remain in your history.',[{text:'Keep it',style:'cancel'},{text:'Clear',style:'destructive',onPress:async()=>{setChallenge(null);setChallengeDays([]);await AsyncStorage.multiRemove(['challenge','challengeDays'])}}])}/>}</Card><Card title="NEW GOAL" cyan><Field value={goal} onChangeText={setGoal} placeholder="Something I want to build…"/><Action label="ADD GOAL" onPress={addGoal}/></Card>{goals.map(g=><Card key={g.id} title={g.done?'◆ COMPLETED':'◇ IN PROGRESS'}><Pressable onPress={()=>toggleGoal(g)} style={s.line}><Text style={[s.box,g.done&&{color:CY}]}>{g.done?'◆':'◇'}</Text><Text style={[s.text,g.done&&s.done,{flex:1}]}>{g.text}</Text></Pressable><Pressable onPress={()=>deleteGoal(g)}><Text style={s.delete}>DELETE GOAL</Text></Pressable></Card>)}{!goals.length&&<Empty>One small goal is enough to start.</Empty>}</>}
   {tab==='Journey'&&<><Text style={s.hero}>YOUR STORY IS UNFOLDING.</Text><Text style={s.sub}>Every page, promise, brave choice, and little win belongs here. Look back with pride—and keep writing forward.</Text><Card title="YOUR GROWTH AT A GLANCE" cyan><View style={s.row}>{prefs.showXP&&<View style={s.stat}><Text style={s.num}>LEVEL {level}</Text><Text style={s.dim}>{xp} total XP</Text></View>}<View style={s.stat}><Text style={[s.num,{color:CY}]}>{timeline.length}</Text><Text style={s.dim}>MOMENTS SAVED</Text></View></View><View style={s.row}><View style={s.stat}><Text style={s.num}>{entries.length}</Text><Text style={s.dim}>JOURNAL PAGES</Text></View><View style={s.stat}><Text style={s.num}>{completedGoals}</Text><Text style={s.dim}>GOALS COMPLETED</Text></View></View><Text style={s.dim}>{coachSaved.length} coach reflections • {boardItems.length} visions • {journeyEvents.length} personal milestones</Text><Text style={s.dim}>THIS MONTH · {monthMoments} moments saved</Text></Card><Card title="BADGES YOU'VE EARNED"><View style={s.chips}>{badges.map(b=><View key={b.name} style={s.badge}><Text style={[s.badgeName,{color:accent}]}>{b.name}</Text><Text style={s.dim}>{b.desc}</Text></View>)}</View>{!badges.length&&<Empty>Your first badge is waiting. Save a journal page or complete a goal to unlock one.</Empty>}</Card><Text style={s.ct}>YOUR LIFE, IN CHAPTERS</Text><View style={s.chips}>{['ALL','JOURNAL','DAILY FOCUS','MY BLUEPRINT','GOAL COMPLETED','COACH NOTE','VISION'].map(f=><Pressable key={f} onPress={()=>setJourneyFilter(f)} style={[s.chip,journeyFilter===f&&s.chipOn]}><Text style={[s.chipText,journeyFilter===f&&{color:BK}]}>{f}</Text></Pressable>)}</View>{timeline.filter(item=>journeyFilter==='ALL'||item.label===journeyFilter).map((item,i)=><View key={item.label+item.sort+i} style={s.timelineRow}><View style={s.timelineRail}><View style={s.timelineDot}/>{i<timeline.length-1&&<View style={s.timelineLine}/>}</View><View style={{flex:1}}><Text style={s.timelineDate}>{item.date}</Text><Card title={item.label}><Text style={s.text}>{item.text}</Text></Card></View></View>)}{!timeline.filter(item=>journeyFilter==='ALL'||item.label===journeyFilter).length&&<Empty>{timeline.length?'No moments in this chapter yet. Save one and it will appear here.':'Your story starts with one small moment. Save a focus, journal page, blueprint, vision, coach reflection, or completed goal to begin.'}</Empty>}<Card title="MEMORY VAULT" cyan><Text style={s.dim}>Save quotes, reminders, and moments you never want to lose.</Text><View style={s.chips}>{['QUOTE','REMINDER','MEMORY'].map(t=><Pressable key={t} onPress={()=>setVaultType(t)} style={[s.chip,vaultType===t&&s.chipOn]}><Text style={[s.chipText,vaultType===t&&{color:BK}]}>{t}</Text></Pressable>)}</View><Field value={vaultText} onChangeText={setVaultText} placeholder="Save a line, reminder, or memory…" multiline/><Action label="SAVE TO MY VAULT" onPress={saveVaultItem}/>{vaultItems.slice(0,8).map(v=><View key={v.id} style={s.vaultItem}><Text style={s.text}>{v.text}</Text><Text style={s.dim}>{v.type} · {v.date}</Text></View>)}</Card>
    <Card title="A LITTLE REMINDER"><Text style={s.quote}>“You are allowed to be a work in progress and still be proud of yourself.”</Text><Text style={s.dim}>Your journey is not a race or a score. The timeline is here to help you notice your growth.</Text></Card></>}
  </ScrollView>
  <View style={s.nav}>{tabs.map(t=><Pressable accessibilityRole="tab" accessibilityState={{selected:tab===t}} key={t} onPress={()=>setTab(t)} style={[s.navBtn,tab===t&&[s.navOn,{backgroundColor:accent}]]}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[s.navText,tab===t&&[s.navTextOn,{color:BK}]]}>{t}</Text></Pressable>)}</View>
  <SettingsScreen initialSection={settingsSection} open={settingsOpen} onClose={()=>setSettingsOpen(false)} prefs={prefs} onPref={onPref} theme={theme} onTheme={setAppTheme} accent={accent} ai={ai} onCoach={openCoach} onBlog={()=>{setSettingsOpen(false);setSection('Blog');setTab('Create')}} onReset={resetPrefs} account={account} cloud={cloud}/>
 </SafeAreaView></SafeAreaProvider></AppearanceContext.Provider>;
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:BK},loading:{flex:1,alignItems:'center',justifyContent:'center',gap:12},
 headerRow:{flexDirection:'row',alignItems:'center',gap:8},gear:{minHeight:48,minWidth:70,borderRadius:13,borderWidth:1.5,backgroundColor:'#101016',justifyContent:'center',alignItems:'center',paddingHorizontal:8,paddingVertical:4},gearIcon:{fontSize:20,fontWeight:'900'},gearLabel:{fontSize:11,color:TX,fontWeight:'800'},
 head:{backgroundColor:'#0b0b10',paddingHorizontal:18,paddingTop:8,paddingBottom:13,borderBottomWidth:2,borderBottomColor:P,overflow:'hidden'},
 print:{position:'absolute',right:-8,top:-8,width:155,height:92,backgroundColor:P,transform:[{rotate:'-8deg'}],opacity:.98},
 spots:{fontSize:22,color:'#08080b',fontWeight:'900',lineHeight:27,letterSpacing:1,padding:9},
 logo:{color:P,fontSize:30,fontWeight:'900',letterSpacing:2,textShadowColor:PU,textShadowRadius:10},
 tag:{color:CY,fontSize:9,fontWeight:'800',letterSpacing:1.2},
 body:{padding:18,paddingBottom:32},hero:{color:TX,fontSize:27,fontWeight:'900',letterSpacing:.2,textShadowColor:P,textShadowRadius:8},sub:{color:M,marginTop:4,marginBottom:16,fontSize:13,lineHeight:19},
 card:{backgroundColor:CD,borderRadius:20,padding:16,marginBottom:13,borderWidth:1,borderColor:'#39303b'},cyan:{borderColor:CY},ct:{color:P,fontWeight:'900',fontSize:12,letterSpacing:1.2,marginBottom:10},
 text:{color:TX,fontSize:15,lineHeight:22},dim:{color:M,fontSize:12,lineHeight:18,marginTop:5},empty:{color:M,fontSize:13,lineHeight:20,paddingVertical:12},
 input:{backgroundColor:'#0c0c11',color:TX,minHeight:50,borderRadius:13,padding:13,borderWidth:1,borderColor:'#35353e',marginTop:7,marginBottom:8,fontSize:14},multiline:{minHeight:105,paddingTop:13},
 challengeDay:{borderWidth:1,borderColor:PU,borderRadius:10,minWidth:42,minHeight:42,padding:7,alignItems:'center',justifyContent:'center'},
 chips:{flexDirection:'row',flexWrap:'wrap',gap:7,marginTop:8,marginBottom:12},chip:{borderWidth:1,borderColor:PU,borderRadius:20,paddingHorizontal:11,paddingVertical:9},chipOn:{backgroundColor:CY,borderColor:CY},chipText:{color:TX,fontSize:10,fontWeight:'900'},
 line:{flexDirection:'row',alignItems:'center',paddingVertical:8},box:{color:P,fontSize:19,marginRight:10},done:{textDecorationLine:'line-through',opacity:.55},
 row:{flexDirection:'row',gap:8,marginTop:8},stat:{flex:1,backgroundColor:CD,borderRadius:20,padding:16,borderWidth:1,borderColor:PU},num:{color:P,fontSize:29,fontWeight:'900'},quote:{color:TX,fontSize:18,fontWeight:'700',fontStyle:'italic',lineHeight:26},
 btn:{backgroundColor:P,borderRadius:14,padding:13,alignItems:'center',marginTop:8,marginBottom:3,flex:1},btnSecondary:{backgroundColor:'transparent',borderWidth:1,borderColor:PU},btnText:{color:'#fff',fontWeight:'900',letterSpacing:.5,fontSize:11},btnTextSecondary:{color:TX},
 delete:{color:'#ff8cbf',fontSize:10,fontWeight:'900',letterSpacing:1,marginTop:12,alignSelf:'flex-start'},
 timelineRow:{flexDirection:'row',alignItems:'stretch',gap:10},timelineRail:{width:15,alignItems:'center'},timelineDot:{width:11,height:11,borderRadius:6,backgroundColor:P,borderWidth:2,borderColor:CY,marginTop:5},timelineLine:{width:2,flex:1,backgroundColor:'#67345a',marginTop:4,marginBottom:10},timelineDate:{color:CY,fontSize:10,fontWeight:'800',marginBottom:5,letterSpacing:.5},boardGrid:{gap:10},boardCard:{borderRadius:18,padding:17,borderWidth:1,borderColor:'#ff79c8',minHeight:115},boardPink:{backgroundColor:'#4b1034'},boardPurple:{backgroundColor:'#26143d',borderColor:PU},boardLabel:{color:CY,fontSize:9,fontWeight:'900',letterSpacing:1.5,marginBottom:8},boardTitle:{color:TX,fontSize:19,fontWeight:'900'},boardText:{color:'#f5ddea',fontSize:13,lineHeight:19,marginTop:6},boardDate:{color:'#d3b4d0',fontSize:10,marginTop:12},
 badge:{backgroundColor:'#211827',borderWidth:1,borderColor:'#70405f',borderRadius:12,padding:10,minWidth:'46%',flexGrow:1},badgeName:{fontSize:11,fontWeight:'900',letterSpacing:.7},progressTrack:{height:8,backgroundColor:'#29202d',borderRadius:8,overflow:'hidden',marginTop:8},progressFill:{height:8,backgroundColor:CY,borderRadius:8},vaultItem:{paddingVertical:9,borderBottomWidth:1,borderBottomColor:'#39303b'},
 nav:{minHeight:60,backgroundColor:'#0b0b10',borderTopWidth:1,borderTopColor:'#33243a',flexDirection:'row',alignItems:'stretch',paddingHorizontal:4,paddingTop:6,paddingBottom:6},navBtn:{flex:1,minWidth:0,alignItems:'center',justifyContent:'center',paddingVertical:10,paddingHorizontal:2,borderRadius:12,marginHorizontal:1},navOn:{backgroundColor:P},navText:{color:'#8e8e9a',fontWeight:'800',fontSize:10,textAlign:'center'},navTextOn:{color:'#fff'}
});

