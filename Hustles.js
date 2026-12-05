import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AIChat from './AIChat';

const P='#ff1493', CY='#00f5ff', PU='#a855f7', TX='#fff7fb', M='#a8a8b3';
const starterSections=['Jobs & Career','Tattoo Practice','Neon Dahlia','Fiverr & Freelancing','Side Hustle Ideas','Income Tracker'];
export default function Hustles(){
 const [sections,setSections]=useState(starterSections);
 const [active,setActive]=useState('Jobs & Career');
 const [newName,setNewName]=useState('');
 const [notes,setNotes]=useState({});
 useEffect(()=>{(async()=>{try{const [s,n]=await Promise.all([AsyncStorage.getItem('pinkprint_hustle_sections'),AsyncStorage.getItem('pinkprint_hustle_notes')]);if(s){const v=JSON.parse(s);if(Array.isArray(v)&&v.length){setSections(v);setActive(v[0])}}if(n)setNotes(JSON.parse(n))}catch{}})()},[]);
 const saveSections=async next=>{setSections(next);await AsyncStorage.setItem('pinkprint_hustle_sections',JSON.stringify(next))};
 const saveNote=async(value)=>{const next={...notes,[active]:value};setNotes(next);await AsyncStorage.setItem('pinkprint_hustle_notes',JSON.stringify(next))};
 const addSection=async()=>{const name=newName.trim();if(!name)return;if(sections.some(s=>s.toLowerCase()===name.toLowerCase())){Alert.alert('Already added','That hustle section already exists.');return}const next=[...sections,name];await saveSections(next);setActive(name);setNewName('')};
 const removeSection=()=>Alert.alert('Remove this section?', 'Its saved notes will also be removed from this device.',[{text:'Keep it',style:'cancel'},{text:'Remove',style:'destructive',onPress:async()=>{const next=sections.filter(s=>s!==active);const nextNotes={...notes};delete nextNotes[active];setNotes(nextNotes);await AsyncStorage.setItem('pinkprint_hustle_notes',JSON.stringify(nextNotes));await saveSections(next);setActive(next[0]||'')}}]);
 return <View style={s.wrap}>
  <View style={s.hero}><Text style={s.heroTitle}>YOUR MONEY-MAKING HQ</Text><Text style={s.help}>Build income in ways that fit your skills, interests, schedule, and real life.</Text></View>
  <Text style={s.label}>YOUR HUSTLE AREAS</Text>
  <View style={s.chips}>{sections.map(name=><Pressable key={name} onPress={()=>setActive(name)} style={[s.chip,active===name&&s.active]}><Text style={[s.chipText,active===name&&{color:'#08080b'}]}>{name}</Text></Pressable>)}</View>
  <View style={s.addRow}><TextInput value={newName} onChangeText={setNewName} placeholder="Add another hustle or work area…" placeholderTextColor="#777" style={s.input}/><Pressable onPress={addSection} style={s.add}><Text style={s.addText}>＋ ADD</Text></Pressable></View>
  {!!active&&<View style={s.panel}>
   <View style={s.panelHead}><Text style={s.title}>{active}</Text><Pressable onPress={removeSection}><Text style={s.remove}>REMOVE</Text></Pressable></View>
   <Text style={s.help}>Keep your plans, ideas, links to research, next steps, and progress notes for this area.</Text>
   <TextInput value={notes[active]||''} onChangeText={saveNote} placeholder={'Notes, goals, ideas, questions, and next steps for '+active+'…'} placeholderTextColor="#777" multiline textAlignVertical="top" style={s.notes}/>
  </View>}
  <View style={s.aiHead}><Text style={s.aiTitle}>✦ HUSTLE AI ASSISTANT</Text><Text style={s.help}>Your practical AI partner for earning money, finding work, building skills, pricing services, researching opportunities, and taking action.</Text></View>
  <AIChat context={active ? 'My Hustles assistant. The currently selected work or income area is: '+active+'. Prioritize actionable, ethical, realistic money-making and career support. Ask clarifying questions only when needed. Never promise income or invent job listings.' : 'My Hustles money-making and career assistant.'}/>
 </View>;
}
const s=StyleSheet.create({
 wrap:{gap:10},hero:{backgroundColor:'#241022',borderColor:P,borderWidth:1,borderRadius:18,padding:15},heroTitle:{color:P,fontSize:16,fontWeight:'900',letterSpacing:1},help:{color:M,fontSize:11,lineHeight:17,marginTop:5},label:{color:CY,fontSize:10,fontWeight:'900',letterSpacing:1.3},chips:{flexDirection:'row',flexWrap:'wrap',gap:7},chip:{borderWidth:1,borderColor:PU,borderRadius:18,paddingVertical:9,paddingHorizontal:11,backgroundColor:'#11111a'},active:{backgroundColor:CY,borderColor:CY},chipText:{color:TX,fontSize:10,fontWeight:'800'},addRow:{flexDirection:'row',gap:7,alignItems:'center'},input:{flex:1,minHeight:44,borderWidth:1,borderColor:'#514252',borderRadius:11,color:TX,paddingHorizontal:11,backgroundColor:'#0c0c11'},add:{backgroundColor:P,borderRadius:11,padding:13},addText:{color:'#fff',fontWeight:'900',fontSize:10},panel:{backgroundColor:'#15151c',borderWidth:1,borderColor:'#493448',borderRadius:16,padding:13},panelHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},title:{color:TX,fontSize:17,fontWeight:'900'},remove:{color:'#ff8cbf',fontSize:9,fontWeight:'900'},notes:{marginTop:10,minHeight:105,borderWidth:1,borderColor:'#39303b',borderRadius:11,backgroundColor:'#0c0c11',color:TX,padding:11,fontSize:13},aiHead:{borderTopWidth:1,borderColor:'#493448',paddingTop:12},aiTitle:{color:P,fontSize:13,fontWeight:'900',letterSpacing:1}
});
