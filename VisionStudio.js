import React, { useEffect, useRef, useState } from 'react';
import { View, Text as NativeText, Pressable, ScrollView, StyleSheet, Alert, Image, PanResponder } from 'react-native';
import {ThemeText as Text,ThemeInput as TextInput} from './Appearance';
import {chooseLocalPhoto} from './PhotoStorage';
import Svg, { Path } from 'react-native-svg';
import {useWorkspaceStorage} from './WorkspaceStorage';

const P='#ff1493', CY='#00f5ff', PU='#a855f7', BG='#090910', WHITE='#fff7fb';
const COLORS=[P,'#ff8ac8','#ffc8e6','#e91e63','#ff3333','#ff7f50','#ffb23f','#ffe600','#7cff6b','#1abc9c',CY,'#2795ff','#5352ed',PU,'#d6b3ff','#ffffff','#bdbdbd','#795548','#111111'];
const FONTS=[
 {label:'Bold',family:'sans-serif',weight:'900'},{label:'Classic',family:'serif',weight:'400'},
 {label:'Soft',family:'sans-serif-light',weight:'300'},{label:'Italic',family:'serif',weight:'400',style:'italic'},
 {label:'Handwritten',family:'casual',weight:'400'},{label:'Script',family:'cursive',weight:'400'},
 {label:'Typewriter',family:'monospace',weight:'400'},{label:'Condensed',family:'sans-serif-condensed',weight:'500'},
 {label:'Heavy',family:'sans-serif-black',weight:'900'},{label:'Modern',family:'sans-serif-medium',weight:'500'},
 {label:'Small caps',family:'sans-serif-smallcaps',weight:'400'},{label:'Thin',family:'sans-serif-thin',weight:'100'},
];
const fontStyle=f=>({fontFamily:f.family,fontWeight:f.weight,fontStyle:f.style||'normal'});
const STICKERS=['✦','★','♡','☾','☀','✿','⚡','✧','➤','☁','♛','✓','∞','💎','🦋','🌷','💖','💋','🎀','🌸','🪷','🌙','🪩','🫧','🕯️','👑','🪞','🌈','💅','👜','🖤','💗','🧿','✨','🪐','🎧','📚','🎨','☕','🌻','🪴','🦄','🌺','🧸','🦢','🍒','🧁','🍓','💸','🏡','✈️','🎯','🗝️','💌','📝','🪄','🌊','🧘','🪶','🛍️'];
const uid=()=>String(Date.now())+Math.random().toString(36).slice(2,7);
export default function VisionStudio({onJourney}){
 const {async:AsyncStorage,userId}=useWorkspaceStorage();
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
 const [font,setFont]=useState(FONTS[0]);
 const [brushSize,setBrushSize]=useState(4);
 const [customColor,setCustomColor]=useState('');
 const [redo,setRedo]=useState([]);
 const canvasSize=useRef({width:320,height:480});
 const brushRef=useRef({color,brushSize});brushRef.current={color,brushSize};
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
 const persistQueue=useRef(Promise.resolve());
 const persist=async(nextElements=elements,nextDrawings=drawings,nextTitle=title,nextBg=bg,nextBoards=boards,nextId=boardId)=>{const current={id:nextId,title:nextTitle,elements:nextElements,drawings:nextDrawings,bg:nextBg,updatedAt:new Date().toISOString()};const nextBoardList=[current,...nextBoards.filter(b=>b.id!==nextId)].slice(0,30);setBoards(nextBoardList);try{persistQueue.current=persistQueue.current.catch(()=>{}).then(()=>AsyncStorage.setItem('pinkprintVisionStudio',JSON.stringify({boards:nextBoardList,current})));await persistQueue.current}catch{Alert.alert('Save issue','Could not save your board. Check your device storage.')}};
 const addText=()=>{if(!text.trim())return;const item={id:uid(),type:'text',text:text.trim(),x:24,y:32,color,fontSize,...fontStyle(font)};const next=[...elements,item];setElements(next);setSelected(item.id);persist(next)};
 const addSticker=(sticker)=>{const item={id:uid(),type:'sticker',text:sticker,x:35+Math.random()*70,y:35+Math.random()*80,color,fontSize:38};const next=[...elements,item];setElements(next);setSelected(item.id);persist(next)};
 const addPhoto=async()=>{try{const uri=await chooseLocalPhoto('vision',{userId});if(!uri)return;const item={id:uid(),type:'image',uri,x:18,y:35,width:130,height:130};const next=[...elementsRef.current,item];setElements(next);setSelected(item.id);persistRef.current(next,drawingsRef.current)}catch{Alert.alert('Could not add photo','Check device storage and try again.')}};
 const updateSelected=(patch)=>{const next=elements.map(e=>e.id===selected?{...e,...patch}:e);setElements(next);persist(next)};
 const moveSelected=(dx,dy)=>{const e=elements.find(x=>x.id===selected);if(e)updateSelected({x:Math.max(0,Math.min(78,(e.x||0)+dx)),y:Math.max(0,Math.min(85,(e.y||0)+dy))})};
 const deleteSelected=()=>{const next=elements.filter(e=>e.id!==selected);setElements(next);setSelected(null);persist(next)};
 const clearBoard=()=>Alert.alert('Clear this board?','This removes its photos, text, stickers, and drawings.',[{text:'Cancel',style:'cancel'},{text:'Clear',style:'destructive',onPress:()=>{setElements([]);setDrawings([]);setRedo([]);setSelected(null);persist([],[])}}]);
 const undoDrawing=()=>{if(!drawings.length)return;setRedo(r=>[...r,drawings[drawings.length-1]]);const next=drawings.slice(0,-1);setDrawings(next);persist(elements,next)};
 const redoDrawing=()=>{if(!redo.length)return;const next=[...drawings,redo[redo.length-1]];setRedo(r=>r.slice(0,-1));setDrawings(next);persist(elements,next)};
 const persistRef=useRef(persist);persistRef.current=persist;
 const point=evt=>{const {locationX,locationY}=evt.nativeEvent;return {x:Math.max(0,Math.min(320,locationX/canvasSize.current.width*320)),y:Math.max(0,Math.min(480,locationY/canvasSize.current.height*480))}};
 const panResponder=useRef(PanResponder.create({
  onStartShouldSetPanResponder:()=>toolRef.current==='draw'||toolRef.current==='erase',
  onMoveShouldSetPanResponder:()=>toolRef.current==='draw'||toolRef.current==='erase',
  onPanResponderGrant:evt=>{const {x,y}=point(evt);pathRef.current='M '+x+' '+y+' L '+(x+.05)+' '+(y+.05);setCurrentPath(pathRef.current)},
  onPanResponderMove:evt=>{const {x,y}=point(evt);pathRef.current+=' L '+x+' '+y;setCurrentPath(pathRef.current)},
  onPanResponderRelease:()=>{if(pathRef.current){const brush=brushRef.current;const next=[...drawingsRef.current,{id:uid(),d:pathRef.current,color:toolRef.current==='erase'?bgRef.current:brush.color,width:toolRef.current==='erase'?brush.brushSize*4:brush.brushSize}];drawingsRef.current=next;setDrawings(next);setRedo([]);persistRef.current(elementsRef.current,next)}pathRef.current='';setCurrentPath('')},
  onPanResponderTerminate:()=>{pathRef.current='';setCurrentPath('')},
 })).current;
 const dragLayer=(id,x,y,commit)=>{const next=elementsRef.current.map(e=>e.id===id?{...e,x,y}:e);elementsRef.current=next;setElements(next);if(commit)persistRef.current(next,drawingsRef.current)};
 const addShape=(shape)=>{const item={id:uid(),type:'shape',shape,x:20,y:20,width:95,height:95,color};const next=[...elements,item];setElements(next);setSelected(item.id);persist(next)};
 const applyCustomColor=()=>{const c=customColor.trim().replace(/^#/,'');if(!/^[0-9a-f]{6}$/i.test(c)){Alert.alert('Use a six-digit hex color','Example: FF1493');return}setColor('#'+c);setCustomColor('')};
 const saveBoard=()=>persist();
 const duplicateSelected=()=>{const e=elements.find(x=>x.id===selected);if(!e)return;const copy={...e,id:uid(),x:Math.min(78,(e.x||0)+5),y:Math.min(85,(e.y||0)+5)};const next=[...elements,copy];setElements(next);setSelected(copy.id);persist(next)};
 const rotateSelected=()=>{const e=elements.find(x=>x.id===selected);if(e)updateSelected({rotation:((e.rotation||0)+15)%360})};
 const moveLayer=(direction)=>{const index=elements.findIndex(e=>e.id===selected);if(index<0)return;const target=index+direction;if(target<0||target>=elements.length)return;const next=[...elements];[next[index],next[target]]=[next[target],next[index]];setElements(next);persist(next)};
 const newBoard=()=>{const id=uid();setBoardId(id);setTitle('Untitled vision board');setElements([]);setDrawings([]);setRedo([]);setSelected(null);setBg('#211027');persist([],[],'Untitled vision board','#211027',boards,id)};
 const loadBoard=(b)=>{setBoardId(b.id);setTitle(b.title||'My next chapter');setElements(b.elements||[]);setDrawings(b.drawings||[]);setRedo([]);setBg(b.bg||'#211027');setSelected(null);persist(b.elements||[],b.drawings||[],b.title||'My next chapter',b.bg||'#211027',boards.filter(x=>x.id!==b.id),b.id)};
 const tiny=(label,fn,active=false)=> <Pressable key={label} onPress={fn} style={[v.tool,active&&v.toolOn]}><Text style={[v.toolText,active&&{color:'#08080b'}]}>{label}</Text></Pressable>;
 return <View style={v.wrap}>
  <Text style={v.kicker}>✦ VISION STUDIO / CREATIVE CANVAS ✦</Text>
  <TextInput value={title} onChangeText={setTitle} onEndEditing={()=>persist()} placeholder="Name your board" placeholderTextColor="#aaa" style={v.titleInput}/>
  <View style={v.tools}>{tiny('QUICK EDIT',()=>{setMode('simple');if(['draw','erase','shapes'].includes(tool))setTool('text')},mode==='simple')}{tiny('ADVANCED',()=>setMode('advanced'),mode==='advanced')}</View>
  <View style={v.panel}>
   <Text style={v.hint}>{mode==='simple'?'QUICK CREATE · Add a picture, a phrase, or a little decoration.':'FULL EDITOR · Choose a tool, customize it, then work on your canvas.'}</Text>
   <View style={v.tools}>{tiny('ADD PHOTO',addPhoto)}{tiny('ADD TEXT',()=>setTool('text'),tool==='text')}{tiny('STICKERS',()=>setTool('stickers'),tool==='stickers')}{mode==='advanced'&&tiny('SHAPES',()=>setTool('shapes'),tool==='shapes')}{mode==='advanced'&&tiny('DRAW',()=>setTool('draw'),tool==='draw')}{mode==='advanced'&&tiny('ERASER',()=>setTool('erase'),tool==='erase')}</View>
  </View>
  <View style={v.panel}>
   {tool==='text'&&<><TextInput value={text} onChangeText={setText} placeholder="Write your words…" placeholderTextColor="#888" style={v.input}/><View style={v.tools}>{FONTS.map(f=>tiny(f.label,()=>setFont(f),font.label===f.label))}{tiny('ADD TEXT',addText,true)}</View><View style={v.tools}>{[12,16,22,30,40,52,64].map(n=>tiny(String(n),()=>setFontSize(n),fontSize===n))}</View></>}
   {tool==='shapes'&&<View style={v.tools}>{['rectangle','circle','diamond','triangle'].map(shape=>tiny(shape.toUpperCase(),()=>addShape(shape)))}</View>}{tool==='stickers'&&<View style={v.stickers}>{STICKERS.map(st=>tiny(st,()=>addSticker(st)))}</View>}
   {(tool==='draw'||tool==='erase')&&<><Text style={v.hint}>{tool==='erase'?'Erase by painting over your strokes.':'Draw directly on the canvas with your finger.'} Brush size: {brushSize}</Text><View style={v.tools}>{[1,2,4,7,11,18,26].map(n=>tiny(String(n),()=>setBrushSize(n),brushSize===n))}{tiny('UNDO STROKE',undoDrawing)}</View></>}
   <View style={v.colors}>{COLORS.map(c=><Pressable key={c} onPress={()=>setColor(c)} accessibilityRole="button" accessibilityLabel={'Select '+c} style={[v.swatch,{backgroundColor:c,borderColor:color===c?CY:'#555'}]}/>)}</View>
   <View style={v.tools}><TextInput accessibilityLabel="Custom hex color" value={customColor} onChangeText={setCustomColor} placeholder="Hex color e.g. FF1493" placeholderTextColor="#999" autoCapitalize="characters" maxLength={7} style={[v.input,{flex:1,minWidth:140}]}/>{tiny('USE COLOR',applyCustomColor)}</View>
  </View>
  <View onLayout={e=>{canvasSize.current=e.nativeEvent.layout}} style={[v.canvas,{backgroundColor:bg}]} ref={canvasRef} {...((tool==='draw'||tool==='erase')?panResponder.panHandlers:{})}>
   <Text pointerEvents="none" style={v.canvasPrint}>◉  ●  ◎  ◉</Text>
   <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 320 480" preserveAspectRatio="none">
    {drawings.map(d=><Path key={d.id} d={d.d} stroke={d.color} strokeWidth={d.width} fill="none" strokeLinecap="round" strokeLinejoin="round"/>)}{currentPath?<Path d={currentPath} stroke={tool==='erase'?bg:color} strokeWidth={tool==='erase'?brushSize*4:brushSize} fill="none" strokeLinecap="round"/>:null}
   </Svg>
   {elements.map(e=><DraggableLayer key={e.id} item={e} active={selected===e.id} disabled={tool==='draw'||tool==='erase'} canvasSize={canvasSize} onSelect={setSelected} onDrag={dragLayer}/>)}
   {elements.length===0&&drawings.length===0&&<Text pointerEvents="none" style={v.canvasPlaceholder}>YOUR DREAMS LOOK GOOD ON YOU.{"\n"}Add photos, words, stickers & sketches.</Text>}
  </View>
  {selected&&<View style={v.panel}><Text style={v.hint}>SELECTED LAYER · Drag it on the canvas, or fine-tune below.</Text>{elements.find(e=>e.id===selected)?.type==='text'&&<TextInput accessibilityLabel="Edit selected text" value={elements.find(e=>e.id===selected)?.text||''} onChangeText={value=>updateSelected({text:value})} style={v.input}/>}<View style={v.tools}>{tiny('APPLY COLOR',()=>updateSelected({color}))}{tiny('APPLY FONT',()=>updateSelected(fontStyle(font)))}</View><View style={v.tools}>{tiny('←',()=>moveSelected(-5,0))}{tiny('→',()=>moveSelected(5,0))}{tiny('↑',()=>moveSelected(0,-5))}{tiny('↓',()=>moveSelected(0,5))}{tiny('BIGGER',()=>updateSelected({fontSize:Math.min(60,(elements.find(e=>e.id===selected)?.fontSize||22)+4),width:Math.min(240,(elements.find(e=>e.id===selected)?.width||130)+15),height:Math.min(240,(elements.find(e=>e.id===selected)?.height||130)+15)}))}{tiny('SMALLER',()=>updateSelected({fontSize:Math.max(10,(elements.find(e=>e.id===selected)?.fontSize||22)-4),width:Math.max(50,(elements.find(e=>e.id===selected)?.width||130)-15),height:Math.max(50,(elements.find(e=>e.id===selected)?.height||130)-15)}))}</View><View style={v.tools}>{tiny('ROTATE',rotateSelected)}{tiny('DUPLICATE',duplicateSelected)}{tiny('SEND BACK',()=>moveLayer(-1))}{tiny('BRING FRONT',()=>moveLayer(1))}{tiny('DELETE',deleteSelected)}</View></View>}
  {mode==='advanced'&&<><Text style={v.hint}>CANVAS BACKGROUND</Text><View style={v.tools}>{['#211027','#101927','#3b0c28','#090910','#341a12','#24133d','#fff0f7','#f6d8eb'].map(c=><Pressable key={c} accessibilityRole="button" accessibilityLabel={'Background '+c} onPress={()=>{setBg(c);persist(elements,drawings,title,c)}} style={[v.swatch,{backgroundColor:c,borderColor:bg===c?CY:'#555'}]}/>)}{tiny('USE SELECTED COLOR',()=>{setBg(color);persist(elements,drawings,title,color)})}{tiny('UNDO STROKE',undoDrawing)}</View></>}
  <View style={v.tools}>{tiny('SAVE BOARD',saveBoard,true)}{onJourney&&tiny('SAVE TO JOURNEY',async()=>{await persist();const summary=[title,...elements.filter(e=>e.type==='text').map(e=>e.text),elements.length+' layers · '+drawings.length+' strokes'].join('\n');if(await onJourney('VISION',summary))Alert.alert('Saved to My Journey','Your vision board summary is in your timeline.')})}{tiny('NEW BOARD',newBoard)}{tiny('CLEAR',clearBoard)}</View>
  <Text style={v.kicker}>SAVED BOARDS</Text><ScrollView horizontal showsHorizontalScrollIndicator={false}>{boards.filter(b=>b.id!==boardId).map(b=>tiny(b.title,()=>loadBoard(b)))}</ScrollView>
 </View>;
}

function DraggableLayer({item,active,disabled,canvasSize,onSelect,onDrag}){
 const ref=useRef({item,onSelect,onDrag,canvasSize});ref.current={item,onSelect,onDrag,canvasSize};
 const start=useRef({x:0,y:0}),last=useRef({x:0,y:0}),moved=useRef(false);
 const responder=useRef(PanResponder.create({
  onStartShouldSetPanResponder:()=>true,
  onMoveShouldSetPanResponder:()=>true,
  onPanResponderGrant:()=>{const e=ref.current.item;start.current={x:e.x||0,y:e.y||0};last.current=start.current;moved.current=false;ref.current.onSelect(e.id)},
  onPanResponderMove:(_,g)=>{if(Math.abs(g.dx)+Math.abs(g.dy)<4&&!moved.current)return;moved.current=true;const size=ref.current.canvasSize.current;last.current={x:Math.max(0,Math.min(90,start.current.x+g.dx/Math.max(1,size.width)*100)),y:Math.max(0,Math.min(94,start.current.y+g.dy/Math.max(1,size.height)*100))};ref.current.onDrag(ref.current.item.id,last.current.x,last.current.y,false)},
  onPanResponderRelease:()=>{if(moved.current)ref.current.onDrag(ref.current.item.id,last.current.x,last.current.y,true)},
  onPanResponderTerminate:()=>{if(moved.current)ref.current.onDrag(ref.current.item.id,last.current.x,last.current.y,true)},
  onPanResponderTerminationRequest:()=>false,
 })).current;
 const e=item;const w=e.width||95,h=e.height||95;
 const content=e.type==='image'?<Image source={{uri:e.uri}} resizeMode="cover" style={{width:e.width||130,height:e.height||130,borderRadius:10}}/>:
 e.type==='shape'?(e.shape==='triangle'?<View style={{width:0,height:0,borderLeftWidth:w/2,borderRightWidth:w/2,borderBottomWidth:h,borderLeftColor:'transparent',borderRightColor:'transparent',borderBottomColor:e.color||P}}/>:<View style={{width:w,height:h,backgroundColor:e.color||P,borderRadius:e.shape==='circle'?Math.min(w,h)/2:4,transform:e.shape==='diamond'?[{rotate:'45deg'},{scale:.72}]:[]}}/>):
 <NativeText style={{color:e.color||P,fontSize:e.fontSize||22,fontFamily:e.fontFamily||'sans-serif',fontWeight:e.fontWeight==='italic'?'500':(e.fontWeight||'900'),fontStyle:e.fontStyle||(e.fontWeight==='italic'?'italic':'normal'),textShadowColor:'#000',textShadowRadius:3}}>{e.text}</NativeText>;
 return <View accessibilityLabel={e.type==='image'?'Photo layer':e.text||e.shape||'Canvas layer'} pointerEvents={disabled?'none':'auto'} {...(!disabled?responder.panHandlers:{})} style={[v.element,{left:e.x+'%',top:e.y+'%',borderColor:active?CY:'transparent',transform:[{rotate:(e.rotation||0)+'deg'}]}]}>{content}</View>;
}

const v=StyleSheet.create({wrap:{gap:9},kicker:{color:CY,fontWeight:'900',fontSize:10,letterSpacing:1.5,marginTop:4},titleInput:{backgroundColor:'#0c0c11',borderColor:P,borderWidth:1,borderRadius:12,padding:12,color:WHITE,fontSize:18,fontWeight:'900'},tools:{flexDirection:'row',flexWrap:'wrap',gap:6,alignItems:'center'},tool:{borderWidth:1,borderColor:PU,borderRadius:12,paddingVertical:9,paddingHorizontal:11,backgroundColor:'#11111a',minWidth:32,alignItems:'center',justifyContent:'center'},toolOn:{backgroundColor:CY,borderColor:CY},toolText:{color:WHITE,fontWeight:'900',fontSize:10},panel:{backgroundColor:'#15151c',borderRadius:14,borderWidth:1,borderColor:'#39303b',padding:10,gap:8},input:{backgroundColor:'#090910',borderRadius:10,padding:10,color:WHITE,borderWidth:1,borderColor:'#333',minHeight:44},stickers:{flexDirection:'row',flexWrap:'wrap',gap:7},colors:{flexDirection:'row',flexWrap:'wrap',gap:9,alignItems:'center',paddingVertical:4},swatch:{width:25,height:25,borderRadius:14,borderWidth:3},hint:{color:'#b8b8c3',fontSize:11,lineHeight:17},canvas:{height:480,borderRadius:18,borderWidth:2,borderColor:P,overflow:'hidden',position:'relative'},canvasPrint:{position:'absolute',top:8,right:6,color:P,fontSize:23,opacity:.7,fontWeight:'900'},element:{position:'absolute',maxWidth:'92%',padding:5,borderWidth:1,borderRadius:8},canvasPlaceholder:{color:'#ffb9dd',textAlign:'center',fontWeight:'900',fontSize:18,lineHeight:28,marginTop:175,padding:20}});

