import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, TextInput, ScrollView, StyleSheet, Alert, Image, PanResponder } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Svg, { Path } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { AbrilFatface_400Regular } from '@expo-google-fonts/abril-fatface';
import { Anton_400Regular } from '@expo-google-fonts/anton';
import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import { Caveat_400Regular } from '@expo-google-fonts/caveat';
import { Cinzel_400Regular } from '@expo-google-fonts/cinzel';
import { DancingScript_400Regular } from '@expo-google-fonts/dancing-script';
import { Lobster_400Regular } from '@expo-google-fonts/lobster';
import { Oswald_400Regular } from '@expo-google-fonts/oswald';
import { Pacifico_400Regular } from '@expo-google-fonts/pacifico';
import { PlayfairDisplay_400Regular } from '@expo-google-fonts/playfair-display';
import { Raleway_400Regular } from '@expo-google-fonts/raleway';
import { Satisfy_400Regular } from '@expo-google-fonts/satisfy';

const P='#ff1493', CY='#00f5ff', PU='#a855f7', BG='#090910', WHITE='#fff7fb';
const COLORS=[P,CY,PU,'#ffffff','#ffe600','#ff7f50','#7cff6b','#111111','#ff69b4','#ffb6c1','#e6a8ff','#c084fc','#fb7185','#f97316','#facc15','#a3e635','#34d399','#2dd4bf','#38bdf8','#818cf8','#f5f5dc','#8b5e3c','#64748b','#000000'];
const FONTS=[{label:'Bold',value:'900'},{label:'Medium',value:'600'},{label:'Regular',value:'400'},{label:'Light',value:'300'},{label:'Italic',value:'italic'}];
const FONT_FAMILIES=[{label:'Modern',value:'sans-serif'},{label:'Bold Sans',value:'sans-serif-black'},{label:'Medium Sans',value:'sans-serif-medium'},{label:'Thin Sans',value:'sans-serif-thin'},{label:'Light Sans',value:'sans-serif-light'},{label:'Condensed',value:'sans-serif-condensed'},{label:'Narrow Light',value:'sans-serif-condensed-light'},{label:'Small Caps',value:'sans-serif-smallcaps'},{label:'Elegant Serif',value:'serif'},{label:'Serif Mono',value:'serif-monospace'},{label:'Typewriter',value:'monospace'},{label:'Casual',value:'casual'},{label:'Cursive',value:'cursive'},{label:'Playfair',value:'PlayfairDisplay',custom:true},{label:'Dancing Script',value:'DancingScript',custom:true},{label:'Pacifico',value:'Pacifico',custom:true},{label:'Lobster',value:'Lobster',custom:true},{label:'Caveat',value:'Caveat',custom:true},{label:'Satisfy',value:'Satisfy',custom:true},{label:'Cinzel',value:'Cinzel',custom:true},{label:'Bebas Neue',value:'BebasNeue',custom:true},{label:'Oswald',value:'Oswald',custom:true},{label:'Raleway',value:'Raleway',custom:true},{label:'Anton',value:'Anton',custom:true},{label:'Abril Fatface',value:'AbrilFatface',custom:true}];
const STICKER_GROUPS={
 'ALL':['✦','★','☆','♡','♥','ღ','☾','☀','✿','❀','⚡','✧','➤','☁','♛','✓','∞','💎','🦋','🌷','🌸','🌺','🌼','🌻','🍒','🍓','🍋','🍉','🍑','🍇','🪩','🎀','💄','💋','👑','💍','💅','🩷','💜','✨','🌈','☮','☯','☪','✝','♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓','🕊','🪷','🧿','🪞','🧸','🐆','🪻','🌙','⭐','🌟','💫','🔥','🪽','🦢','🦩','🦚','🐚','🌴','🏝','☕','📸','🎧','🎨','🛍','💸','💼','📚','📝','🏆','🚀','🪄','🧚','🫧','🍀','🌿','🌱','💐','🎁','🪡','🧵'],
 'GIRLY':['♡','♥','ღ','🎀','💄','💋','👑','💍','💅','🩷','💜','🪩','🧸','🦢','🦩','🪞','💎','🌷','🌸','🦋','🧚'],
 'NATURE':['✿','❀','🌷','🌸','🌺','🌼','🌻','🪷','🪻','🍀','🌿','🌱','💐','🦋','🐚','🌴','🏝','🦚','🐆'],
 'CELESTIAL':['☾','☀','☁','🌙','⭐','🌟','💫','✨','🌈','🪽','🪄'],
 'SYMBOLS':['✦','★','☆','⚡','✧','➤','✓','∞','♛','☮','☯','☪','✝','💎'],
 'ZODIAC':['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'],
 'LIFESTYLE':['☕','📸','🎧','🎨','🛍','💸','💼','📚','📝','🏆','🚀','🎁','🪡','🧵','🍒','🍓','🍋','🍉','🍑','🍇','🔥','🫧'],
 'SPIRITUAL':['🕊','🧿','☮','☯','☪','✝','🪷']
};
const STICKER_SEARCH_TERMS={
 '🎀':'bow ribbon coquette cute pink girly','💄':'lipstick makeup beauty glam','💋':'kiss lips beauty','👑':'crown queen princess royal','💍':'ring diamond engagement','💅':'nails manicure beauty','🩷':'pink heart love','💜':'purple heart love','🪩':'disco party sparkle','🧸':'teddy bear cute plush','🦢':'swan elegant ballet','🦩':'flamingo pink tropical','🪞':'mirror beauty self care','💎':'diamond gem luxury','🌷':'tulip flower spring','🌸':'cherry blossom flower pink','🦋':'butterfly pretty transformation','🧚':'fairy magic fantasy','🌻':'sunflower flower happy','🌈':'rainbow colorful','🌙':'moon night celestial','⭐':'star sparkle sky','✨':'sparkles glitter magic','💫':'dizzy star twinkle','☀':'sun sunshine summer','☁':'cloud sky weather','🍒':'cherries fruit red','🍓':'strawberry fruit','🍑':'peach fruit','🍇':'grapes fruit','☕':'coffee cafe drink','📸':'camera photo photography','🎧':'headphones music','🎨':'art paint creative','🛍':'shopping bags fashion','💸':'money cash income','💼':'briefcase work career','📚':'books reading study','📝':'writing notes journal','🏆':'trophy winner achievement','🚀':'rocket launch goals ambition','🎁':'gift present celebration','🪡':'needle sewing craft','🧵':'thread sewing craft','🕊':'dove peace faith','🧿':'evil eye protection','🪷':'lotus flower zen','🐆':'cheetah animal print pattern','🐚':'shell beach ocean','🌴':'palm tree tropical','🏝':'island beach vacation','🔥':'fire hot energy','🫧':'bubbles clean dreamy'
};
const uid=()=>String(Date.now())+Math.random().toString(36).slice(2,7);
function DraggableElement({item,selected,onSelect,onMove,onCommit}) {
 const start=useRef({x:item.x||0,y:item.y||0});
 const responder=useRef(PanResponder.create({onStartShouldSetPanResponder:()=>true,onMoveShouldSetPanResponder:(_,g)=>Math.abs(g.dx)>2||Math.abs(g.dy)>2,onPanResponderGrant:()=>{start.current={x:item.x||0,y:item.y||0};onSelect(item.id)},onPanResponderMove:(_,g)=>onMove(item.id,Math.max(0,Math.min(90,start.current.x+g.dx/3.2)),Math.max(0,Math.min(90,start.current.y+g.dy/4.8))),onPanResponderRelease:()=>onCommit()})).current;
 return <Pressable {...responder.panHandlers} onPress={()=>onSelect(item.id)} style={[v.element,{left:item.x+'%',top:item.y+'%',borderColor:selected?CY:'transparent',transform:[{rotate:(item.rotation||0)+'deg'}]}]}>{item.type==='image'||item.type==='stickerImage'?<Image source={{uri:item.uri}} resizeMode={item.type==='stickerImage'?'contain':'cover'} style={{width:item.width||130,height:item.height||130,borderRadius:item.type==='stickerImage'?0:10}}/>:<Text style={{color:item.color||P,fontSize:item.fontSize||22,fontWeight:item.fontWeight==='italic'?'500':(item.fontWeight||'900'),fontStyle:item.fontWeight==='italic'?'italic':'normal',fontFamily:item.fontFamily||'sans-serif',textDecorationLine:item.underline?'underline':'none',letterSpacing:item.letterSpacing||0,backgroundColor:item.textBackground||'transparent',padding:item.textBackground?5:0,textShadowColor:item.shadow?'#000':'transparent',textShadowRadius:item.shadow?5:0}}>{item.text}</Text>}</Pressable>;
}
export default function VisionStudio(){
 const [fontsLoaded]=useFonts({
  AbrilFatface:AbrilFatface_400Regular,Anton:Anton_400Regular,BebasNeue:BebasNeue_400Regular,
  Caveat:Caveat_400Regular,Cinzel:Cinzel_400Regular,DancingScript:DancingScript_400Regular,
  Lobster:Lobster_400Regular,Oswald:Oswald_400Regular,Pacifico:Pacifico_400Regular,
  PlayfairDisplay:PlayfairDisplay_400Regular,Raleway:Raleway_400Regular,Satisfy:Satisfy_400Regular
 });
 const [title,setTitle]=useState('My next chapter');
 const [boardId,setBoardId]=useState('current');
 const [boards,setBoards]=useState([]);
 const [elements,setElements]=useState([]);
 const [selected,setSelected]=useState(null);
 const [mode,setMode]=useState('simple');
 const [tool,setTool]=useState('text');
 const toolRef=useRef(tool);toolRef.current=tool;
 const [text,setText]=useState('My future is mine');
 const [color,setColor]=useState(P);
 const [fontSize,setFontSize]=useState(22);
 const [fontWeight,setFontWeight]=useState('900');
 const [fontFamily,setFontFamily]=useState('sans-serif');
 const [stickerSearch,setStickerSearch]=useState('');
 const [stickerCategory,setStickerCategory]=useState('ALL');
 const [fontSearch,setFontSearch]=useState('');
 const [underline,setUnderline]=useState(false);
 const [textBackground,setTextBackground]=useState('transparent');
 const [shadow,setShadow]=useState(true);
 const [brushSize,setBrushSize]=useState(4);
 const [bg,setBg]=useState('#211027');
 const [drawings,setDrawings]=useState([]);
 const [currentPath,setCurrentPath]=useState('');
 const canvasRef=useRef(null);
 const pathRef=useRef('');
 const elementsRef=useRef(elements);elementsRef.current=elements;
 const drawingsRef=useRef(drawings);drawingsRef.current=drawings;
 const titleRef=useRef(title);titleRef.current=title;
 const bgRef=useRef(bg);bgRef.current=bg;
 useEffect(()=>{(async()=>{try{const raw=await AsyncStorage.getItem('pinkprintVisionStudio');if(raw){const data=JSON.parse(raw);setBoards(data.boards||[]);if(data.current){setBoardId(data.current.id||'current');setTitle(data.current.title||'My next chapter');setElements(data.current.elements||[]);setDrawings(data.current.drawings||[]);setBg(data.current.bg||'#211027')}}}catch{}})()},[]);
 const persist=async(nextElements=elements,nextDrawings=drawings,nextTitle=title,nextBg=bg,nextBoards=boards,nextId=boardId)=>{const current={id:nextId,title:nextTitle,elements:nextElements,drawings:nextDrawings,bg:nextBg,updatedAt:new Date().toISOString()};const nextBoardList=[current,...nextBoards.filter(b=>b.id!==nextId)].slice(0,30);setBoards(nextBoardList);try{await AsyncStorage.setItem('pinkprintVisionStudio',JSON.stringify({boards:nextBoardList,current}))}catch{Alert.alert('Save issue','Could not save your board. Check your device storage.')}};
 const addText=()=>{if(!text.trim())return;const item={id:uid(),type:'text',text:text.trim(),x:24,y:32,color,fontSize,fontWeight,fontFamily,underline,textBackground,shadow};const next=[...elements,item];setElements(next);setSelected(item.id);persist(next)};
 const addSticker=(sticker)=>{const item={id:uid(),type:'sticker',text:sticker,x:15+Math.random()*45,y:18+Math.random()*55,color,fontSize:38};const next=[...elements,item];setElements(next);setSelected(item.id);persist(next)};
 const addPhoto=async()=>{const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();if(!permission.granted){Alert.alert('Photo permission needed','Allow photo-library access to add pictures to your vision board.');return}const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,quality:.85});if(result.canceled||!result.assets?.[0]?.uri)return;const item={id:uid(),type:'image',uri:result.assets[0].uri,x:18,y:35,width:130,height:130};const next=[...elements,item];setElements(next);setSelected(item.id);persist(next)};
 const addStickerImage=async()=>{const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();if(!permission.granted){Alert.alert('Photo permission needed','Allow photo-library access to import a transparent PNG sticker.');return}const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:false,quality:1});if(result.canceled||!result.assets?.[0]?.uri)return;const item={id:uid(),type:'stickerImage',uri:result.assets[0].uri,x:25,y:25,width:145,height:145};const next=[...elements,item];setElements(next);setSelected(item.id);persist(next)};
 const updateSelected=(patch)=>{const next=elements.map(e=>e.id===selected?{...e,...patch}:e);setElements(next);persist(next)};
 const moveElement=(id,x,y)=>setElements(current=>current.map(e=>e.id===id?{...e,x,y}:e));
 const commitElementMove=()=>persist(elementsRef.current,drawingsRef.current,titleRef.current,bgRef.current);
 const moveSelected=(dx,dy)=>{const e=elements.find(x=>x.id===selected);if(e)updateSelected({x:Math.max(0,Math.min(78,(e.x||0)+dx)),y:Math.max(0,Math.min(85,(e.y||0)+dy))})};
 const deleteSelected=()=>{const next=elements.filter(e=>e.id!==selected);setElements(next);setSelected(null);persist(next)};
 const clearBoard=()=>Alert.alert('Clear this board?','This removes its photos, text, stickers, and drawings.',[{text:'Cancel',style:'cancel'},{text:'Clear',style:'destructive',onPress:()=>{setElements([]);setDrawings([]);setSelected(null);persist([],[])}}]);
 const undoDrawing=()=>{const next=drawings.slice(0,-1);setDrawings(next);persist(elements,next)};
 const panResponder=useRef(PanResponder.create({onStartShouldSetPanResponder:()=>toolRef.current==='draw'||toolRef.current==='erase',onMoveShouldSetPanResponder:()=>toolRef.current==='draw'||toolRef.current==='erase',onPanResponderGrant:(evt)=>{const {locationX:x,locationY:y}=evt.nativeEvent;pathRef.current='M '+x+' '+y;setCurrentPath(pathRef.current)},onPanResponderMove:(evt)=>{const {locationX:x,locationY:y}=evt.nativeEvent;pathRef.current=pathRef.current+' L '+x+' '+y;setCurrentPath(pathRef.current)},onPanResponderRelease:()=>{if(pathRef.current){const next=[...drawings,{id:uid(),d:pathRef.current,color:toolRef.current==='erase'?bgRef.current:color,width:toolRef.current==='erase'?brushSize*4:brushSize}];setDrawings(next);persist(elements,next)}pathRef.current='';setCurrentPath('')}})).current;
 const saveBoard=()=>persist();
 const duplicateSelected=()=>{const e=elements.find(x=>x.id===selected);if(!e)return;const copy={...e,id:uid(),x:Math.min(78,(e.x||0)+5),y:Math.min(85,(e.y||0)+5)};const next=[...elements,copy];setElements(next);setSelected(copy.id);persist(next)};
 const rotateSelected=()=>{const e=elements.find(x=>x.id===selected);if(e)updateSelected({rotation:((e.rotation||0)+15)%360})};
 const moveLayer=(direction)=>{const index=elements.findIndex(e=>e.id===selected);if(index<0)return;const target=index+direction;if(target<0||target>=elements.length)return;const next=[...elements];[next[index],next[target]]=[next[target],next[index]];setElements(next);persist(next)};
 const newBoard=()=>{const id=uid();setBoardId(id);setTitle('Untitled vision board');setElements([]);setDrawings([]);setSelected(null);setBg('#211027');persist([],[],'Untitled vision board','#211027',boards,id)};
 const loadBoard=(b)=>{setBoardId(b.id);setTitle(b.title||'My next chapter');setElements(b.elements||[]);setDrawings(b.drawings||[]);setBg(b.bg||'#211027');setSelected(null);persist(b.elements||[],b.drawings||[],b.title||'My next chapter',b.bg||'#211027',boards.filter(x=>x.id!==b.id),b.id)};
 const tiny=(label,fn,active=false)=> <Pressable key={label} accessibilityRole="button" accessibilityLabel={String(label)} accessibilityState={{selected:active}} onPress={fn} style={[v.tool,active&&v.toolOn]}><Text style={[v.toolText,active&&{color:'#08080b'}]}>{label}</Text></Pressable>;
 return <View style={v.wrap}>
  <Text style={v.kicker}>✦ VISION STUDIO / CREATIVE CANVAS ✦</Text>
  <TextInput value={title} onChangeText={setTitle} onEndEditing={()=>persist()} placeholder="Name your board" placeholderTextColor="#aaa" style={v.titleInput}/>
  <View style={v.tools}>{tiny('QUICK EDIT',()=>setMode('simple'),mode==='simple')}{tiny('ADVANCED',()=>setMode('advanced'),mode==='advanced')}</View>
  <View style={v.panel}>
   <Text style={v.hint}>{mode==='simple'?'QUICK CREATE · Add a picture, a phrase, or a little decoration.':'FULL EDITOR · Choose a tool, customize it, then work on your canvas.'}</Text>
   <View style={v.tools}>{tiny('ADD PHOTO',addPhoto)}{tiny('ADD PNG STICKER',addStickerImage)}{tiny('ADD TEXT',()=>setTool('text'),tool==='text')}{tiny('STICKERS',()=>setTool('stickers'),tool==='stickers')}{mode==='advanced'&&tiny('DRAW',()=>setTool('draw'),tool==='draw')}{mode==='advanced'&&tiny('ERASER',()=>setTool('erase'),tool==='erase')}</View>
  </View>
  <View style={v.panel}>
   {tool==='text'&&<><TextInput value={text} onChangeText={setText} placeholder="Write your words…" placeholderTextColor="#888" style={v.input}/><View style={v.tools}>{FONTS.map(f=>tiny(f.label,()=>{setFontWeight(f.value);if(selected)updateSelected({fontWeight:f.value})},fontWeight===f.value))}{tiny('ADD TEXT',addText,true)}</View><View style={v.tools}>{[16,22,30,40,50,60].map(n=>tiny(String(n),()=>setFontSize(n),fontSize===n))}</View><Text style={v.hint}>FONT STYLE · {fontsLoaded?'25 choices, including 12 decorative fonts':'Loading decorative font pack…'}</Text><TextInput value={fontSearch} onChangeText={setFontSearch} placeholder="Search fonts by name…" placeholderTextColor="#888" style={v.input}/><View style={v.tools}>{FONT_FAMILIES.filter(f=>!fontSearch.trim()||f.label.toLowerCase().includes(fontSearch.trim().toLowerCase())||f.value.toLowerCase().includes(fontSearch.trim().toLowerCase())).map(f=><Pressable key={f.value} disabled={!!f.custom&&!fontsLoaded} accessibilityRole="button" accessibilityLabel={'Font '+f.label} accessibilityState={{selected:fontFamily===f.value,disabled:!!f.custom&&!fontsLoaded}} onPress={()=>{setFontFamily(f.value);if(selected)updateSelected({fontFamily:f.value})}} style={[v.tool,fontFamily===f.value&&v.toolOn,!!f.custom&&!fontsLoaded&&{opacity:.45}]}><Text style={[v.toolText,{fontFamily:f.custom&&fontsLoaded?f.value:'sans-serif'},fontFamily===f.value&&{color:'#08080b'}]}>{f.label} Aa</Text></Pressable>)}</View><View style={v.tools}>{tiny('UNDERLINE',()=>{const next=!underline;setUnderline(next);if(selected)updateSelected({underline:next})},underline)}{tiny('TEXT HIGHLIGHT',()=>{const next=textBackground==='transparent'?'#5b1745':'transparent';setTextBackground(next);if(selected)updateSelected({textBackground:next})},textBackground!=='transparent')}{tiny('SHADOW',()=>{const next=!shadow;setShadow(next);if(selected)updateSelected({shadow:next})},shadow)}</View></>}
   {tool==='stickers'&&<><TextInput value={stickerSearch} onChangeText={setStickerSearch} placeholder="Search emoji or browse a category…" placeholderTextColor="#888" style={v.input}/><View style={v.tools}>{Object.keys(STICKER_GROUPS).map(cat=>tiny(cat,()=>setStickerCategory(cat),stickerCategory===cat))}</View><View style={v.stickers}>{STICKER_GROUPS[stickerCategory].filter(st=>{const q=stickerSearch.trim().toLowerCase();return !q||st.toLowerCase().includes(q)||(STICKER_SEARCH_TERMS[st]||'').includes(q)||stickerCategory.toLowerCase().includes(q)}).map(st=>tiny(st,()=>addSticker(st)))}</View><Text style={v.hint}>{STICKER_GROUPS.ALL.length} built-in stickers across {Object.keys(STICKER_GROUPS).length-1} categories. Tap a sticker to add it, or import a transparent PNG with ADD PNG STICKER. Drag it around your board.</Text></>}
   {(tool==='draw'||tool==='erase')&&<><Text style={v.hint}>{tool==='erase'?'Erase by painting over your strokes.':'Draw directly on the canvas with your finger.'} Brush size: {brushSize}</Text><View style={v.tools}>{[2,4,7,11].map(n=>tiny(String(n),()=>setBrushSize(n),brushSize===n))}{tiny('UNDO STROKE',undoDrawing)}</View></>}
   <View style={v.colors}>{COLORS.map(c=><Pressable key={c} onPress={()=>{setColor(c);if(selected)updateSelected({color:c})}} accessibilityRole="button" accessibilityLabel={'Color '+c} accessibilityState={{selected:color===c}} style={[v.swatch,{backgroundColor:c,borderColor:color===c?CY:'#555'}]}/>)}</View>
  </View>
  <View style={[v.canvas,{backgroundColor:bg}]} ref={canvasRef} {...((tool==='draw'||tool==='erase')?panResponder.panHandlers:{})}>
   <Text pointerEvents="none" style={v.canvasPrint}>◉  ●  ◎  ◉</Text>
   <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 320 480" preserveAspectRatio="none">
    {drawings.map(d=><Path key={d.id} d={d.d} stroke={d.color} strokeWidth={d.width} fill="none" strokeLinecap="round" strokeLinejoin="round"/>)}{currentPath?<Path d={currentPath} stroke={tool==='erase'?bg:color} strokeWidth={tool==='erase'?brushSize*4:brushSize} fill="none" strokeLinecap="round"/>:null}
   </Svg>
   {elements.map(e=><DraggableElement key={e.id} item={e} selected={selected===e.id} onSelect={setSelected} onMove={moveElement} onCommit={commitElementMove}/>)}
   {elements.length===0&&drawings.length===0&&<Text pointerEvents="none" style={v.canvasPlaceholder}>YOUR DREAMS LOOK GOOD ON YOU.{"\n"}Add photos, words, stickers & sketches.</Text>}
  </View>
  {selected&&<View style={v.panel}><Text style={v.hint}>SELECTED LAYER · Adjust its position, size, angle, and stacking order.</Text><View style={v.tools}>{tiny('←',()=>moveSelected(-5,0))}{tiny('→',()=>moveSelected(5,0))}{tiny('↑',()=>moveSelected(0,-5))}{tiny('↓',()=>moveSelected(0,5))}{tiny('BIGGER',()=>updateSelected({fontSize:Math.min(60,(elements.find(e=>e.id===selected)?.fontSize||22)+4),width:Math.min(240,(elements.find(e=>e.id===selected)?.width||130)+15),height:Math.min(240,(elements.find(e=>e.id===selected)?.height||130)+15)}))}{tiny('SMALLER',()=>updateSelected({fontSize:Math.max(10,(elements.find(e=>e.id===selected)?.fontSize||22)-4),width:Math.max(50,(elements.find(e=>e.id===selected)?.width||130)-15),height:Math.max(50,(elements.find(e=>e.id===selected)?.height||130)-15)}))}</View><View style={v.tools}>{tiny('ROTATE',rotateSelected)}{tiny('DUPLICATE',duplicateSelected)}{tiny('SEND BACK',()=>moveLayer(-1))}{tiny('BRING FRONT',()=>moveLayer(1))}{tiny('DELETE',deleteSelected)}</View></View>}
  {mode==='advanced'&&<><Text style={v.hint}>CANVAS BACKGROUND</Text><View style={v.tools}>{['#211027','#101927','#3b0c28','#090910','#341a12','#24133d','#fff0f7','#f6d8eb'].map(c=>tiny(' ',()=>{setBg(c);persist(elements,drawings,title,c)},bg===c))}{tiny('UNDO STROKE',undoDrawing)}</View></>}
  <View style={v.tools}>{tiny('SAVE BOARD',saveBoard,true)}{tiny('NEW BOARD',newBoard)}{tiny('CLEAR',clearBoard)}</View>
  <Text style={v.kicker}>SAVED BOARDS</Text><ScrollView horizontal showsHorizontalScrollIndicator={false}>{boards.filter(b=>b.id!==boardId).map(b=>tiny(b.title,()=>loadBoard(b)))}</ScrollView>
 </View>;
}
const v=StyleSheet.create({wrap:{gap:9},kicker:{color:CY,fontWeight:'900',fontSize:10,letterSpacing:1.5,marginTop:4},titleInput:{backgroundColor:'#0c0c11',borderColor:P,borderWidth:1,borderRadius:12,padding:12,color:WHITE,fontSize:18,fontWeight:'900'},tools:{flexDirection:'row',flexWrap:'wrap',gap:6,alignItems:'center'},tool:{borderWidth:1,borderColor:PU,borderRadius:12,paddingVertical:9,paddingHorizontal:11,backgroundColor:'#11111a',minWidth:32,alignItems:'center',justifyContent:'center'},toolOn:{backgroundColor:CY,borderColor:CY},toolText:{color:WHITE,fontWeight:'900',fontSize:10},panel:{backgroundColor:'#15151c',borderRadius:14,borderWidth:1,borderColor:'#39303b',padding:10,gap:8},input:{backgroundColor:'#090910',borderRadius:10,padding:10,color:WHITE,borderWidth:1,borderColor:'#333',minHeight:44},stickers:{flexDirection:'row',flexWrap:'wrap',gap:7},colors:{flexDirection:'row',gap:9,alignItems:'center',paddingVertical:4},swatch:{width:25,height:25,borderRadius:14,borderWidth:3},hint:{color:'#b8b8c3',fontSize:11,lineHeight:17},canvas:{height:480,borderRadius:18,borderWidth:2,borderColor:P,overflow:'hidden',position:'relative'},canvasPrint:{position:'absolute',top:8,right:6,color:P,fontSize:23,opacity:.7,fontWeight:'900'},element:{position:'absolute',maxWidth:'92%',padding:5,borderWidth:1,borderRadius:8},canvasPlaceholder:{color:'#ffb9dd',textAlign:'center',fontWeight:'900',fontSize:18,lineHeight:28,marginTop:175,padding:20}});
