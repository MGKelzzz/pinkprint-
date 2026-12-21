import React,{useEffect,useRef,useState} from 'react';
import {Alert,Pressable,StyleSheet,View} from 'react-native';
import {ThemeText as Text,ThemeInput as TextInput} from './Appearance';
import {useWorkspaceStorage} from './WorkspaceStorage';
const STORE='pinkprint_hustle_v1';
const INITIAL=['Career & jobs','Business','Money goals','Creative projects'].map((title,i)=>({id:'default-'+i,title,goal:'',step:'',notes:''}));
export default function HustleStudio({onAskCoach,onJourney,accent}){
 const {async:AsyncStorage}=useWorkspaceStorage();
  const [areas,setAreas]=useState(INITIAL),[selected,setSelected]=useState(INITIAL[0].id),[name,setName]=useState(''),[ready,setReady]=useState(false),[status,setStatus]=useState('');
  const ref=useRef(INITIAL),queue=useRef(Promise.resolve());
  useEffect(()=>{let live=true;AsyncStorage.getItem(STORE).then(raw=>{if(raw&&live){const saved=JSON.parse(raw);if(Array.isArray(saved)){ref.current=saved;setAreas(saved);setSelected(saved[0]?.id||'')}}}).catch(()=>{if(live)setStatus('Could not load saved sections.')}).finally(()=>{if(live)setReady(true)});return()=>{live=false}},[]);
  const save=next=>{ref.current=next;setAreas(next);setStatus('Saving…');queue.current=queue.current.catch(()=>{}).then(()=>AsyncStorage.setItem(STORE,JSON.stringify(next))).then(()=>setStatus('Saved on this device')).catch(()=>setStatus('Save failed. Check device storage.'));return queue.current};
  const current=areas.find(a=>a.id===selected);
  const change=(key,value)=>save(ref.current.map(a=>a.id===selected?{...a,[key]:value}:a));
  const add=()=>{const title=name.trim();if(!title)return;if(ref.current.some(a=>a.title.toLowerCase()===title.toLowerCase())){Alert.alert('Already exists','Choose a different section name.');return}const area={id:Date.now()+'-'+Math.random().toString(36).slice(2),title,goal:'',step:'',notes:''};save([...ref.current,area]);setSelected(area.id);setName('');};
  const remove=()=>{if(!current)return;Alert.alert('Delete '+current.title+'?','This removes this Hustle section and its notes from your phone. Journey entries already saved remain.',[{text:'Cancel',style:'cancel'},{text:'Delete',style:'destructive',onPress:()=>{const next=ref.current.filter(a=>a.id!==current.id);save(next);setSelected(next[0]?.id||'')}}])};
  const button=(label,fn,primary=false)=><Pressable accessibilityRole="button" onPress={fn} style={[s.btn,{borderColor:accent},primary&&{backgroundColor:accent}]}><Text style={[s.label,primary&&{color:'#0b0b10'}]}>{label}</Text></Pressable>;
  const field=(label,key,placeholder,multiline=false)=><View><Text style={s.label}>{label}</Text><TextInput value={current[key]} accessibilityLabel={label} onChangeText={v=>change(key,v)} placeholder={placeholder} placeholderTextColor="#8f8494" multiline={multiline} textAlignVertical={multiline?'top':'center'} style={[s.input,multiline&&{minHeight:104}]}/></View>;
  if(!ready)return <Text style={s.hint}>Opening your Hustle sections…</Text>;
  return <View style={s.wrap}>
    <Text style={s.hint}>Build a practical plan for the things that matter to you. Add any section—career, tattoo practice, your business, a skill or a personal project.</Text>
    <View style={s.chips}>{areas.map(a=><Pressable accessibilityRole="button" accessibilityState={{selected:a.id===selected}} key={a.id} onPress={()=>setSelected(a.id)} style={[s.btn,{borderColor:accent},a.id===selected&&{backgroundColor:accent}]}><Text style={[s.label,a.id===selected&&{color:'#0b0b10'}]}>{a.title}</Text></Pressable>)}</View>
    <View style={s.panel}><Text style={[s.heading,{color:accent}]}>ADD YOUR OWN SECTION</Text><TextInput accessibilityLabel="New section name" value={name} onChangeText={setName} maxLength={50} placeholder="e.g. Tattoo practice" placeholderTextColor="#8f8494" style={s.input}/>{button('ADD SECTION',add,true)}</View>
    {current&&<View style={s.panel}><Text style={[s.heading,{color:accent}]}>{current.title}</Text>{field('What am I working toward?','goal','My goal…',true)}{field('My next action','step','One practical next step…')}{field('Notes & ideas','notes','Save your ideas, progress and resources…',true)}
      <Text style={s.hint}>{status}</Text>
      {button('PLAN WITH AI COACH',()=>onAskCoach('Help me create a practical action plan for my '+current.title+' section. Here is what I want to work on: '+(current.goal||'I am still exploring this goal.')+'\nNext action: '+current.step+'\nNotes: '+current.notes),true)}
      <Text style={s.hint}>This opens Coach with a draft. You can edit it before sending any details to AI.</Text>
      {button('SAVE TO MY JOURNEY',()=>{const summary=[current.goal,current.step,current.notes].filter(x=>x?.trim()).join('\n');if(!summary){Alert.alert('Add a little detail','Write something in this section first.');return}onJourney('HUSTLE · '+current.title,summary)})}
      {button('Delete this section',remove)}
    </View>}
  </View>;
}
const s=StyleSheet.create({wrap:{gap:12},panel:{backgroundColor:'#18151e',borderRadius:18,padding:15,gap:10,borderWidth:1,borderColor:'#443748'},heading:{fontSize:16,fontWeight:'900'},hint:{fontSize:13,color:'#b1a7b5',lineHeight:20},label:{color:'#fff7fb',fontSize:13,fontWeight:'700'},input:{marginTop:6,minHeight:48,borderWidth:1,borderColor:'#504352',backgroundColor:'#0b0b10',color:'#fff7fb',borderRadius:12,padding:12,fontSize:14},chips:{flexDirection:'row',flexWrap:'wrap',gap:8},btn:{borderRadius:12,borderWidth:1,padding:12,alignItems:'center',justifyContent:'center',minHeight:44}});
