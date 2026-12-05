import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import VisionStudio from './VisionStudio';
import BlogStudio from './BlogStudio';
import AIChat from './AIChat';
import Hustles from './Hustles';

const P='#ff1493', CY='#00f5ff', PU='#a855f7', BK='#07070a', CD='#15151c', TX='#fff7fb', M='#a8a8b3';
const tabs=['Home','Blueprint','Hustles','Coach','Create','Goals','Journey'];
const moods=['LOW','MEH','OKAY','GOOD','GREAT'];
const dailyAffirmations=[
'I am allowed to build a life that feels like mine.',
'I can begin again without being behind.',
'My small choices are shaping a life I am proud to live.',
'I deserve patience while I learn what works for me.',
'I can be soft with myself and still follow through.',
'I do not need a perfect plan to take one meaningful step.',
'I am becoming more honest about what I want and need.',
'I can create stability one practical choice at a time.',
'I trust myself to learn, adjust, and keep going.',
'My worth is not measured by my productivity.',
'I can choose progress without punishing myself.',
'I am allowed to make room for joy, beauty, and rest.',
'I can do hard things one manageable step at a time.',
'I am building confidence by keeping promises to myself.',
'I can protect my peace and stay open to growth.',
'I do not have to earn the right to care for myself.',
'I can turn an idea into action, one step at a time.',
'I am capable of creating new opportunities.',
'I can learn from yesterday without living in it.',
'I am worthy of relationships that include respect and honesty.',
'I can make today meaningful without making it perfect.',
'I am allowed to outgrow habits that no longer help me.',
'I can be intentional with my time, energy, and money.',
'I can trust the person I am learning to become.',
'I bring creativity and resourcefulness to what I build.',
'I can pause, reset, and choose my next step.',
'I deserve a home and life that feel peaceful and welcoming.',
'I can take myself seriously without taking every moment heavily.',
'I am more than what I have been through.',
'I can make choices that support the future I want.',
'I am here, I am learning, and that is a worthy beginning.'
];
const dayNumber=()=>Math.floor((new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())-new Date(new Date().getFullYear(),0,0))/86400000);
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
function Card({title,children,cyan=false,style}){return <View style={[s.card,cyan&&s.cyan,style]}><Text style={[s.ct,cyan&&{color:CY}]}>{title}</Text>{children}</View>}
function Field({value,onChangeText,placeholder,multiline=false,style}){return <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#686875" multiline={multiline} style={[s.input,multiline&&s.multiline,style]} textAlignVertical={multiline?'top':'center'}/> }
function Action({label,onPress,secondary=false,disabled=false}){return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[s.btn,secondary&&s.btnSecondary,disabled&&{opacity:.4}]}><Text style={[s.btnText,secondary&&s.btnTextSecondary]}>{label}</Text></Pressable>}
function Empty({children}){return <Text style={s.empty}>{children}</Text>}
export default function App(){
 const [tab,setTab]=useState('Home');
 const [dailyAffirmation,setDailyAffirmation]=useState(dailyAffirmations[(dayNumber()-1)%dailyAffirmations.length]);
 const todayKey=new Date().toDateString();
 const [section,setSection]=useState('Journal'); const [journeyFilter,setJourneyFilter]=useState('ALL');
 const [journal,setJournal]=useState(''); const [entries,setEntries]=useState([]); const [journeyEvents,setJourneyEvents]=useState([]);
 const [goal,setGoal]=useState(''); const [goals,setGoals]=useState([]);
 const [focus,setFocus]=useState(''); const [focusStatus,setFocusStatus]=useState('');
 const [priorities,setPriorities]=useState(['','','']); const [eveningReflection,setEveningReflection]=useState('');
 const [morningPlan,setMorningPlan]=useState({reset:'',movement:'',meTime:''});
 const [challenge,setChallenge]=useState(null); const [challengeDays,setChallengeDays]=useState([]); const [challengeCompletedDate,setChallengeCompletedDate]=useState('');
 const [vaultItems,setVaultItems]=useState([]); const [vaultText,setVaultText]=useState(''); const [vaultType,setVaultType]=useState('QUOTE');
 const [futureSelf,setFutureSelf]=useState(''); const [theme,setTheme]=useState('pink'); const focusSaveQueue=useRef(Promise.resolve()); const [mood,setMood]=useState('');
 const [done,setDone]=useState([]); const [doneDate,setDoneDate]=useState('');
 const [xp,setXp]=useState(0);
 const [values,setValues]=useState({matters:'',myself:'',outgrow:'',more:''});
 const [coachMode,setCoachMode]=useState('reflect'); const [coachNote,setCoachNote]=useState(''); const [coachSaved,setCoachSaved]=useState([]);
 const [boardTitle,setBoardTitle]=useState('My next chapter'); const [boardNote,setBoardNote]=useState(''); const [boardItems,setBoardItems]=useState([]);
 const [draftTitle,setDraftTitle]=useState(''); const [draftBody,setDraftBody]=useState(''); const [drafts,setDrafts]=useState([]);
 const [loaded,setLoaded]=useState(false);

 useEffect(()=>{(async()=>{try{const [saved,url,token]=await Promise.all([AsyncStorage.getItem('pinkprint_daily_affirmation'),AsyncStorage.getItem('pinkprint_ai_endpoint_v1'),SecureStore.getItemAsync('pinkprint_ai_access_token_v1')]);if(saved){const cached=JSON.parse(saved);if(cached.date===todayKey&&cached.text){setDailyAffirmation(cached.text);return}}if(url&&token){const response=await fetch(url.replace(/\/+$/,'')+'/daily-affirmation',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({date:todayKey})});const data=await response.json();if(response.ok&&typeof data.affirmation==='string'&&data.affirmation.trim()){setDailyAffirmation(data.affirmation.trim());await AsyncStorage.setItem('pinkprint_daily_affirmation',JSON.stringify({date:todayKey,text:data.affirmation.trim()}))}}}catch(e){console.warn('Daily affirmation generation unavailable; using today’s saved affirmation.',e)}})()},[todayKey]);
 useEffect(()=>{(async()=>{try{
  const keys=['entries','goals','focus','mood','habits','habitDate','xp','values','coachSaved','boardItems','drafts','journeyEvents','priorities','eveningReflection','morningPlan','challenge','challengeDays','challengeCompletedDate','vaultItems','futureSelf','theme'];
  const pairs=await AsyncStorage.multiGet(keys); const d=Object.fromEntries(pairs);
  const read=(k,fallback)=>{try{return d[k]?JSON.parse(d[k]):fallback}catch{return fallback}};
  const oldEntries=read('entries',[]).map((e,i)=>({...e,id:e.id||'legacy-entry-'+i,createdAt:e.createdAt||e.date||'Earlier',date:e.date||e.createdAt||'Earlier',timestamp:e.timestamp||0}));const oldGoals=read('goals',[]).map((g,i)=>({...g,id:g.id||'legacy-goal-'+i,createdAt:g.createdAt||''}));setEntries(oldEntries);setGoals(oldGoals);setJourneyEvents(read('journeyEvents',[]));setFocus(read('focus',''));setMood(read('mood',''));
  setPriorities(read('priorities',['','','']));setEveningReflection(read('eveningReflection',''));setMorningPlan(read('morningPlan',{reset:'',movement:'',meTime:''}));setChallenge(read('challenge',null));setChallengeDays(read('challengeDays',[]));setChallengeCompletedDate(read('challengeCompletedDate',''));setVaultItems(read('vaultItems',[]));setFutureSelf(read('futureSelf',''));setTheme(read('theme','pink'));
  const today=new Date().toDateString(); const oldDate=read('habitDate','');
  setDone(oldDate===today?read('habits',[]):[]);setDoneDate(today);setXp(read('xp',0));
  setValues(read('values',{matters:'',myself:'',outgrow:'',more:''}));setCoachSaved(read('coachSaved',[]));setBoardItems(read('boardItems',[]));setDrafts(read('drafts',[]));
 }catch(e){console.warn('PINKPRINT data load failed',e)}finally{setLoaded(true)}})()},[]);
 const persist=async(key,value,setter)=>{setter(value);try{await AsyncStorage.setItem(key,JSON.stringify(value))}catch(e){Alert.alert('Could not save','Your device could not save this change. Please check available storage and try again.')}};
 const setFocusSaved=(v)=>{setFocus(v);setFocusStatus('Saving…');focusSaveQueue.current=focusSaveQueue.current.catch(()=>{}).then(()=>AsyncStorage.setItem('focus',JSON.stringify(v))).then(()=>setFocusStatus('Saved on this device')).catch(()=>setFocusStatus('Could not save — tap SAVE FOCUS to retry'));};
 const recordJourney=async(label,text)=>{const now=Date.now();const next=[{id:String(now),label,text,date:new Date(now).toLocaleString(),timestamp:now},...journeyEvents];await persist('journeyEvents',next,setJourneyEvents)};
 const saveFocus=async()=>{setFocusStatus('Saving…');try{await focusSaveQueue.current.catch(()=>{});await AsyncStorage.setItem('focus',JSON.stringify(focus));if(focus.trim())await recordJourney('DAILY FOCUS',focus.trim());setFocusStatus('Saved to My Journey')}catch{setFocusStatus('Could not save — check device storage and try again')}};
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
 const startChallenge=async(ch)=>{setChallenge(ch);setChallengeDays([]);setChallengeCompletedDate('');try{await AsyncStorage.multiSet([['challenge',JSON.stringify(ch)],['challengeDays','[]'],['challengeCompletedDate','\"\"']])}catch{}};
 const completeChallengeDay=async()=>{const today=new Date().toDateString();if(!challenge||challengeDays.length>=challenge.days||challengeCompletedDate===today)return;const next=[...challengeDays,challengeDays.length+1];await persist('challengeDays',next,setChallengeDays);setChallengeCompletedDate(today);await AsyncStorage.setItem('challengeCompletedDate',JSON.stringify(today));await addXp(5);if(next.length===challenge.days){await recordJourney('CHALLENGE COMPLETED',challenge.name+' — '+challenge.days+' days');Alert.alert('Challenge complete!','You showed up for yourself. That matters.')}};
 const undoChallengeDay=async()=>{if(!challenge||challengeCompletedDate!==new Date().toDateString()||!challengeDays.length)return;const wasFinalDay=challengeDays.length>=challenge.days;const next=challengeDays.slice(0,-1);await persist('challengeDays',next,setChallengeDays);setChallengeCompletedDate('');await AsyncStorage.setItem('challengeCompletedDate',JSON.stringify(''));await addXp(-5);if(wasFinalDay){const events=journeyEvents.filter(e=>!(e.label==='CHALLENGE COMPLETED'&&e.text===challenge.name+' — '+challenge.days+' days'));await persist('journeyEvents',events,setJourneyEvents)}};
 const saveVaultItem=async()=>{if(!vaultText.trim())return;const now=Date.now();const next=[{id:String(now),type:vaultType,text:vaultText.trim(),date:new Date(now).toLocaleDateString(),timestamp:now},...vaultItems];await persist('vaultItems',next,setVaultItems);setVaultText('');await addXp(2)};
 const saveFutureSelf=async()=>{await AsyncStorage.setItem('futureSelf',JSON.stringify(futureSelf));if(futureSelf.trim())await recordJourney('LETTER TO FUTURE ME',futureSelf.trim());Alert.alert('Saved','Your letter is saved in your blueprint and Journey.')};
 const setAppTheme=async(v)=>{setTheme(v);try{await AsyncStorage.setItem('theme',JSON.stringify(v))}catch{}};
 const accent=theme==='cyan'?CY:theme==='purple'?PU:P;
 const badges=[...(entries.length>=1?[{name:'FIRST PAGE',desc:'You wrote your first journal page.'}]:[]),...(goals.filter(g=>g.done).length>=1?[{name:'GOAL GETTER',desc:'You completed a goal.'}]:[]),...(xp>=100?[{name:'100 XP CLUB',desc:'You earned 100 experience points.'}]:[]),...(challenge&&challengeDays.length>=challenge.days?[{name:'COMMITMENT KEEPER',desc:'You completed a growth challenge.'}]:[]),...(timeline.length>=10?[{name:'STORY BUILDER',desc:'You saved ten moments in your Journey.'}]:[])];
 const monthMoments=timeline.filter(x=>{const d=new Date(x.sort||0),n=new Date();return x.sort&&d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear()}).length;
 if(!loaded)return <SafeAreaProvider><SafeAreaView edges={['top','bottom']} style={s.safe}><StatusBar style="light"/><View style={s.loading}><Text style={[s.logo,{color:accent,textShadowColor:accent}]}>PINKPRINT</Text><Text style={s.dim}>Opening your blueprint…</Text></View></SafeAreaView></SafeAreaProvider>;
 return <SafeAreaProvider><SafeAreaView edges={['top','bottom']} style={s.safe}><StatusBar style="light"/>
  <View style={[s.head,{borderBottomColor:accent}]}><View pointerEvents="none" style={s.print}><Text style={s.spots}>◉　●　◎　◉{'\n'}●　◎　◉　●{'\n'}◎　◉　●　◎</Text></View><Text style={s.logo}>PINKPRINT</Text><Text style={s.tag}>YOUR LIFE • YOUR PATTERNS • YOUR BLUEPRINT</Text></View>
  <ScrollView key={tab} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
   {tab==='Home'&&<><Text style={s.hero}>A LIFE THAT FEELS LIKE YOU.</Text><Text style={s.sub}>A fresh beginning, one intentional day at a time.</Text><Card title="TODAY'S AFFIRMATION"><Text style={s.quote}>“{dailyAffirmation}”</Text><Text style={s.dim}>A fresh reminder for {new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}.</Text></Card>
    <Card title="TODAY'S FOCUS"><Text style={s.dim}>Let today's affirmation guide your intention: {dailyAffirmation}</Text><Field value={focus} onChangeText={setFocusSaved} placeholder="What would help you live this affirmation today?"/><Text style={s.dim}>{focusStatus||'Your focus is saved automatically on this device.'}</Text><Action label="SAVE FOCUS TO MY JOURNEY" onPress={saveFocus} secondary/></Card>
    <Card title="THREE LITTLE PRIORITIES" cyan><Text style={s.dim}>Choose small actions that bring today's affirmation into real life.</Text>{priorities.map((p,i)=><Field key={i} value={p} onChangeText={v=>savePriorities(priorities.map((x,j)=>j===i?v:x))} placeholder={'Priority '+(i+1)+'…'}/>)}</Card>
    <Card title="QUICK CHECK-IN" cyan><Text style={s.text}>How are you feeling?</Text><View style={s.chips}>{moods.map(m=><Pressable accessibilityRole="button" key={m} onPress={()=>chooseMood(m)} style={[s.chip,mood===m&&s.chipOn]}><Text style={[s.chipText,mood===m&&{color:BK}]}>{m}</Text></Pressable>)}</View></Card>
    <Card title="DAILY ROUTINE"><Text style={s.dim}>Shape your morning and evening around today's affirmation. Keep it flexible and make it yours.</Text>{habitList.map(h=><Pressable accessibilityRole="checkbox" accessibilityState={{checked:done.includes(h)}} key={h} onPress={()=>toggleHabit(h)} style={s.line}><Text style={[s.box,done.includes(h)&&{color:CY}]}>{done.includes(h)?'◆':'◇'}</Text><Text style={[s.text,done.includes(h)&&s.done]}>{h}</Text></Pressable>)}<Text style={s.dim}>Your checklist resets each day. Your progress is saved on this device.</Text><View style={s.divider}/><Text style={[s.ct,{color:CY,marginTop:5}]}>MORNING ROUTINE</Text><Text style={s.dim}>Make these steps yours. Short answers are perfect, and you can change them whenever you like.</Text><Text style={s.text}>1. MORNING INTENTION</Text><Text style={s.dim}>Choose one gentle action that helps you practice today's affirmation: drink water, wash up, make your bed, open the curtains, or take a few deep breaths.</Text><Field value={morningPlan.reset} onChangeText={v=>saveMorningPlan('reset',v)} placeholder="My affirmation-led morning intention…"/><Text style={s.text}>2. MOVE MY BODY</Text><Text style={s.dim}>Choose movement that supports the energy you want today. Stretch, walk, dance, or try gentle yoga—even five minutes counts.</Text><Field value={morningPlan.movement} onChangeText={v=>saveMorningPlan('movement',v)} placeholder="Today I'll move by…"/><Text style={s.text}>3. DO ONE THING FOR ME</Text><Text style={s.dim}>Choose one act of care that reinforces today's affirmation. Skincare, doing your hair, reading, a favorite breakfast, a hobby, or simply relaxing.</Text><Field value={morningPlan.meTime} onChangeText={v=>saveMorningPlan('meTime',v)} placeholder="One thing I'll do for myself…"/><Text style={s.dim}>Your routine plan saves automatically on this device. It is a guide, not a rulebook.</Text>
    <View style={s.divider}/><Text style={[s.ct,{color:CY,marginTop:5}]}>EVENING ROUTINE</Text><Text style={s.dim}>Close the day by noticing where today's affirmation showed up, without judging yourself.</Text><Text style={s.text}>What felt aligned with today's affirmation? What would you like to carry into tomorrow?</Text><Field value={eveningReflection} onChangeText={setEveningReflection} placeholder="A win, a lesson, or something you're letting go of…" multiline/><Action label="SAVE EVENING REFLECTION" onPress={saveEvening}/></Card>
    {challenge&&<Card title={'YOUR CHALLENGE · '+challenge.name}><Text style={s.text}>{challenge.desc}</Text><Text style={s.num}>{challengeDays.length} / {challenge.days} days</Text><View style={s.progressTrack}><View style={[s.progressFill,{width:(challengeDays.length/challenge.days*100)+'%'}]}/></View>{challengeCompletedDate===new Date().toDateString()?<Action label="UNDO TODAY'S COMPLETION  −5 XP" onPress={undoChallengeDay} secondary/>:<Action label="MARK TODAY COMPLETE  +5 XP" onPress={completeChallengeDay} disabled={challengeDays.length>=challenge.days}/>} </Card>}
    <View style={s.row}><View style={s.stat}><Text style={[s.num,{color:CY}]}>{completedGoals}</Text><Text style={s.dim}>GOALS COMPLETED</Text></View><View style={s.stat}><Text style={s.num}>{goals.length}</Text><Text style={s.dim}>TOTAL GOALS</Text></View></View>
   </>}
   {tab==='Blueprint'&&<><Text style={s.hero}>MY BLUEPRINT</Text><Text style={s.sub}>You're the author. This is a space to discover, not define, you.</Text>
    {valuePrompts.map((p,i)=>{const k=['matters','myself','outgrow','more'][i];return <Card key={k} title={p.toUpperCase()}><Field value={values[k]} onChangeText={v=>saveValues({...values,[k]:v})} placeholder="Write what feels true for you…" multiline/></Card>})}
    <Action label="SAVE MY BLUEPRINT TO MY JOURNEY" onPress={saveMeToJourney}/>
    <Card title="LETTER TO MY FUTURE SELF" cyan><Text style={s.dim}>Write to the version of you you're becoming.</Text><Field value={futureSelf} onChangeText={setFutureSelf} placeholder="Dear future me…" multiline/><Action label="SAVE LETTER TO MY JOURNEY" onPress={saveFutureSelf}/></Card>
    <Card title="MAKE PINKPRINT YOURS"><Text style={s.dim}>Choose your accent mood.</Text><View style={s.chips}>{[{id:'pink',label:'PINK',color:P},{id:'cyan',label:'CYAN',color:CY},{id:'purple',label:'PURPLE',color:PU}].map(t=><Pressable key={t.id} onPress={()=>setAppTheme(t.id)} style={[s.chip,{borderColor:t.color},theme===t.id&&{backgroundColor:t.color}]}><Text style={[s.chipText,theme===t.id&&{color:BK}]}>{t.label}</Text></Pressable>)}</View></Card>
    <Card title="LIFE AREAS" cyan><Text style={s.text}>Your life areas are ready to become editable spaces for notes, intentions, and goals.</Text></Card>
   </>}
   {tab==='Hustles'&&<><Text style={s.hero}>MY HUSTLES</Text><Text style={s.sub}>Your money-making headquarters: ideas, work, businesses, skills, and income plans.</Text><Hustles/></>}
   {tab==='Coach'&&<><Text style={s.hero}>YOUR POCKET COACH</Text><Text style={s.sub}>A real AI thinking partner for reflection, planning, self-discovery, and creativity. Connect your private AI service in settings to start chatting.</Text>
    <AIChat/>
    <Card title="OFFLINE REFLECTION" cyan><Text style={s.dim}>Want to write without AI? Your original guided reflection tools still work offline.</Text><View style={s.chips}>{coachModes.map(m=><Pressable key={m.id} onPress={()=>setCoachMode(m.id)} style={[s.chip,coachMode===m.id&&s.chipOn]}><Text style={[s.chipText,coachMode===m.id&&{color:BK}]}>{m.label.toUpperCase()}</Text></Pressable>)}</View><Text style={s.text}>{mode.intro}</Text><Field value={coachNote} onChangeText={setCoachNote} placeholder="Write your thoughts or next step…" multiline/><Action label="SAVE REFLECTION  +5 XP" onPress={saveCoach}/></Card>
    {coachSaved.map(c=><Card key={c.id} title={c.mode.toUpperCase()+' • '+c.date}><Text style={s.text}>{c.note}</Text></Card>)}
   </>}{tab==='Create'&&<><Text style={s.hero}>CREATE STUDIO</Text><Text style={s.sub}>Ideas, dreams, words, and little pieces of your next chapter.</Text>
    <View style={s.chips}>{['Journal','Vision','Blog'].map(x=><Pressable key={x} onPress={()=>setSection(x)} style={[s.chip,section===x&&s.chipOn]}><Text style={[s.chipText,section===x&&{color:BK}]}>{x.toUpperCase()}</Text></Pressable>)}</View>
    {section==='Journal'&&<><Card title="PRIVATE JOURNAL" cyan><Field value={journal} onChangeText={setJournal} placeholder="What happened? What did you feel? What do you need?" multiline/><Action label="SAVE ENTRY  +10 XP" onPress={saveEntry}/></Card>{entries.map(e=><Card key={e.id} title={e.date}><Text style={s.text}>{e.text}</Text><Pressable onPress={()=>deleteEntry(e)}><Text style={s.delete}>DELETE ENTRY</Text></Pressable></Card>)}{!entries.length&&<Empty>Your first entry can be messy. It just has to be yours.</Empty>}</>}
    {section==='Vision'&&<VisionStudio/>}
    {section==='Blog'&&<BlogStudio/>}
   </>}
   {tab==='Goals'&&<><Text style={s.hero}>GOALS THAT FEEL LIKE YOU.</Text><Text style={s.sub}>Make it meaningful. Make it manageable. Keep going.</Text>
    <Card title="GROWTH CHALLENGES" cyan><Text style={s.dim}>Choose a guided challenge. This is support, not pressure.</Text>{challengeOptions.map(ch=><View key={ch.id} style={{marginBottom:9}}><Text style={s.text}>{ch.name} · {ch.days} days</Text><Text style={s.dim}>{ch.desc}</Text><Action label={challenge?.id===ch.id?'CURRENT CHALLENGE':'START THIS CHALLENGE'} secondary onPress={()=>startChallenge(ch)}/></View>)}{challenge&&<Action label="CLEAR CURRENT CHALLENGE" secondary onPress={()=>Alert.alert('Clear challenge?','Your completed days will remain in your history.',[{text:'Keep it',style:'cancel'},{text:'Clear',style:'destructive',onPress:async()=>{setChallenge(null);setChallengeDays([]);await AsyncStorage.multiRemove(['challenge','challengeDays','challengeCompletedDate'])}}])}/>}</Card><Card title="NEW GOAL" cyan><Field value={goal} onChangeText={setGoal} placeholder="Something I want to build…"/><Action label="ADD GOAL" onPress={addGoal}/></Card>{goals.map(g=><Card key={g.id} title={g.done?'◆ COMPLETED':'◇ IN PROGRESS'}><Pressable onPress={()=>toggleGoal(g)} style={s.line}><Text style={[s.box,g.done&&{color:CY}]}>{g.done?'◆':'◇'}</Text><Text style={[s.text,g.done&&s.done,{flex:1}]}>{g.text}</Text></Pressable><Pressable onPress={()=>deleteGoal(g)}><Text style={s.delete}>DELETE GOAL</Text></Pressable></Card>)}{!goals.length&&<Empty>One small goal is enough to start.</Empty>}</>}
   {tab==='Journey'&&<><Text style={s.hero}>YOUR STORY IS UNFOLDING.</Text><Text style={s.sub}>Every page, promise, brave choice, and little win belongs here. Look back with pride—and keep writing forward.</Text><Card title="YOUR GROWTH AT A GLANCE" cyan><View style={s.row}><View style={s.stat}><Text style={s.num}>LEVEL {level}</Text><Text style={s.dim}>{xp} total XP</Text></View><View style={s.stat}><Text style={[s.num,{color:CY}]}>{timeline.length}</Text><Text style={s.dim}>MOMENTS SAVED</Text></View></View><View style={s.row}><View style={s.stat}><Text style={s.num}>{entries.length}</Text><Text style={s.dim}>JOURNAL PAGES</Text></View><View style={s.stat}><Text style={s.num}>{completedGoals}</Text><Text style={s.dim}>GOALS COMPLETED</Text></View></View><Text style={s.dim}>{coachSaved.length} coach reflections • {boardItems.length} visions • {journeyEvents.length} personal milestones</Text><Text style={s.dim}>THIS MONTH · {monthMoments} moments saved</Text></Card><Card title="BADGES YOU'VE EARNED"><View style={s.chips}>{badges.map(b=><View key={b.name} style={s.badge}><Text style={[s.badgeName,{color:accent}]}>{b.name}</Text><Text style={s.dim}>{b.desc}</Text></View>)}</View>{!badges.length&&<Empty>Your first badge is waiting. Save a journal page or complete a goal to unlock one.</Empty>}</Card><Text style={s.ct}>YOUR LIFE, IN CHAPTERS</Text><View style={s.chips}>{['ALL','JOURNAL','DAILY FOCUS','MY BLUEPRINT','GOAL COMPLETED','COACH NOTE','VISION'].map(f=><Pressable key={f} onPress={()=>setJourneyFilter(f)} style={[s.chip,journeyFilter===f&&s.chipOn]}><Text style={[s.chipText,journeyFilter===f&&{color:BK}]}>{f}</Text></Pressable>)}</View>{timeline.filter(item=>journeyFilter==='ALL'||item.label===journeyFilter).map((item,i)=><View key={item.label+item.sort+i} style={s.timelineRow}><View style={s.timelineRail}><View style={s.timelineDot}/>{i<timeline.length-1&&<View style={s.timelineLine}/>}</View><View style={{flex:1}}><Text style={s.timelineDate}>{item.date}</Text><Card title={item.label}><Text style={s.text}>{item.text}</Text></Card></View></View>)}{!timeline.filter(item=>journeyFilter==='ALL'||item.label===journeyFilter).length&&<Empty>{timeline.length?'No moments in this chapter yet. Save one and it will appear here.':'Your story starts with one small moment. Save a focus, journal page, blueprint, vision, coach reflection, or completed goal to begin.'}</Empty>}<Card title="MEMORY VAULT" cyan><Text style={s.dim}>Save quotes, reminders, and moments you never want to lose.</Text><View style={s.chips}>{['QUOTE','REMINDER','MEMORY'].map(t=><Pressable key={t} onPress={()=>setVaultType(t)} style={[s.chip,vaultType===t&&s.chipOn]}><Text style={[s.chipText,vaultType===t&&{color:BK}]}>{t}</Text></Pressable>)}</View><Field value={vaultText} onChangeText={setVaultText} placeholder="Save a line, reminder, or memory…" multiline/><Action label="SAVE TO MY VAULT" onPress={saveVaultItem}/>{vaultItems.slice(0,8).map(v=><View key={v.id} style={s.vaultItem}><Text style={s.text}>{v.text}</Text><Text style={s.dim}>{v.type} · {v.date}</Text></View>)}</Card>
    <Card title="A LITTLE REMINDER"><Text style={s.quote}>“You are allowed to be a work in progress and still be proud of yourself.”</Text><Text style={s.dim}>Your journey is not a race or a score. The timeline is here to help you notice your growth.</Text></Card></>}
  </ScrollView>
  <View style={s.nav}>{tabs.map(t=><Pressable accessibilityRole="tab" accessibilityState={{selected:tab===t}} key={t} onPress={()=>setTab(t)} style={[s.navBtn,tab===t&&s.navOn]}><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[s.navText,tab===t&&s.navTextOn]}>{t}</Text></Pressable>)}</View>
 </SafeAreaView></SafeAreaProvider>;
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:BK},loading:{flex:1,alignItems:'center',justifyContent:'center',gap:12},
 head:{backgroundColor:'#0b0b10',paddingHorizontal:18,paddingTop:8,paddingBottom:13,borderBottomWidth:2,borderBottomColor:P,overflow:'hidden'},
 print:{position:'absolute',right:-8,top:-8,width:155,height:92,backgroundColor:P,transform:[{rotate:'-8deg'}],opacity:.98},
 spots:{fontSize:22,color:'#08080b',fontWeight:'900',lineHeight:27,letterSpacing:1,padding:9},
 logo:{color:P,fontSize:30,fontWeight:'900',letterSpacing:2,textShadowColor:PU,textShadowRadius:10},
 tag:{color:CY,fontSize:9,fontWeight:'800',letterSpacing:1.2},
 body:{padding:18,paddingBottom:32},hero:{color:TX,fontSize:27,fontWeight:'900',letterSpacing:.2,textShadowColor:P,textShadowRadius:8},sub:{color:M,marginTop:4,marginBottom:16,fontSize:13,lineHeight:19},
 card:{backgroundColor:CD,borderRadius:20,padding:16,marginBottom:13,borderWidth:1,borderColor:'#39303b'},cyan:{borderColor:CY},ct:{color:P,fontWeight:'900',fontSize:12,letterSpacing:1.2,marginBottom:10},
 text:{color:TX,fontSize:15,lineHeight:22},dim:{color:M,fontSize:12,lineHeight:18,marginTop:5},empty:{color:M,fontSize:13,lineHeight:20,paddingVertical:12},
 input:{backgroundColor:'#0c0c11',color:TX,minHeight:50,borderRadius:13,padding:13,borderWidth:1,borderColor:'#35353e',marginTop:7,marginBottom:8,fontSize:14},multiline:{minHeight:105,paddingTop:13},
 chips:{flexDirection:'row',flexWrap:'wrap',gap:7,marginTop:8,marginBottom:12},chip:{borderWidth:1,borderColor:PU,borderRadius:20,paddingHorizontal:11,paddingVertical:9},chipOn:{backgroundColor:CY,borderColor:CY},chipText:{color:TX,fontSize:10,fontWeight:'900'},
 line:{flexDirection:'row',alignItems:'center',paddingVertical:8},box:{color:P,fontSize:19,marginRight:10},done:{textDecorationLine:'line-through',opacity:.55},
 row:{flexDirection:'row',gap:8,marginTop:8},stat:{flex:1,backgroundColor:CD,borderRadius:20,padding:16,borderWidth:1,borderColor:PU},num:{color:P,fontSize:29,fontWeight:'900'},quote:{color:TX,fontSize:18,fontWeight:'700',fontStyle:'italic',lineHeight:26},
 btn:{backgroundColor:P,borderRadius:14,padding:13,alignItems:'center',marginTop:8,marginBottom:3,flex:1},btnSecondary:{backgroundColor:'transparent',borderWidth:1,borderColor:PU},btnText:{color:'#fff',fontWeight:'900',letterSpacing:.5,fontSize:11},btnTextSecondary:{color:TX},
 delete:{color:'#ff8cbf',fontSize:10,fontWeight:'900',letterSpacing:1,marginTop:12,alignSelf:'flex-start'},
 timelineRow:{flexDirection:'row',alignItems:'stretch',gap:10},timelineRail:{width:15,alignItems:'center'},timelineDot:{width:11,height:11,borderRadius:6,backgroundColor:P,borderWidth:2,borderColor:CY,marginTop:5},timelineLine:{width:2,flex:1,backgroundColor:'#67345a',marginTop:4,marginBottom:10},timelineDate:{color:CY,fontSize:10,fontWeight:'800',marginBottom:5,letterSpacing:.5},boardGrid:{gap:10},boardCard:{borderRadius:18,padding:17,borderWidth:1,borderColor:'#ff79c8',minHeight:115},boardPink:{backgroundColor:'#4b1034'},boardPurple:{backgroundColor:'#26143d',borderColor:PU},boardLabel:{color:CY,fontSize:9,fontWeight:'900',letterSpacing:1.5,marginBottom:8},boardTitle:{color:TX,fontSize:19,fontWeight:'900'},boardText:{color:'#f5ddea',fontSize:13,lineHeight:19,marginTop:6},boardDate:{color:'#d3b4d0',fontSize:10,marginTop:12},
 badge:{backgroundColor:'#211827',borderWidth:1,borderColor:'#70405f',borderRadius:12,padding:10,minWidth:'46%',flexGrow:1},badgeName:{fontSize:11,fontWeight:'900',letterSpacing:.7},progressTrack:{height:8,backgroundColor:'#29202d',borderRadius:8,overflow:'hidden',marginTop:8},progressFill:{height:8,backgroundColor:CY,borderRadius:8},vaultItem:{paddingVertical:9,borderBottomWidth:1,borderBottomColor:'#39303b'},
 nav:{minHeight:60,backgroundColor:'#0b0b10',borderTopWidth:1,borderTopColor:'#33243a',flexDirection:'row',alignItems:'stretch',paddingHorizontal:4,paddingTop:6,paddingBottom:6},navBtn:{flex:1,minWidth:0,alignItems:'center',justifyContent:'center',paddingVertical:10,paddingHorizontal:2,borderRadius:12,marginHorizontal:1},navOn:{backgroundColor:P},navText:{color:'#8e8e9a',fontWeight:'800',fontSize:10,textAlign:'center'},navTextOn:{color:'#fff'}
});
