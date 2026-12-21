import React,{useMemo,useState} from 'react';
import {View,Text,TextInput,Pressable,StyleSheet} from 'react-native';
import Svg,{Path,Rect,Circle} from 'react-native-svg';
const SIZE=220,C=110,R=98;
function hsvToHex(h,s,v){
 const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1));};
 return '#'+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('').toUpperCase();
}
function hexToHsv(hex){
 const h=hex.replace('#','');
 if(!/^[a-f0-9]{6}$/i.test(h))return {h:330,s:1,v:1};
 const [r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
 const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
 let hue=0;
 if(d)hue=max===r?60*((g-b)/d%6):max===g?60*((b-r)/d+2):60*((r-g)/d+4);
 return {h:(hue+360)%360,s:max?d/max:0,v:max};
}
const pt=(radius,h)=>[C+radius*Math.cos(h*Math.PI/180),C+radius*Math.sin(h*Math.PI/180)];
const segment=(a,b,inner,outer)=>{
 const [x1,y1]=pt(outer,a),[x2,y2]=pt(outer,b),[x3,y3]=pt(inner,b),[x4,y4]=pt(inner,a);
 return inner===0?'M '+C+' '+C+' L '+x1+' '+y1+' A '+outer+' '+outer+' 0 0 1 '+x2+' '+y2+' Z':
 'M '+x1+' '+y1+' A '+outer+' '+outer+' 0 0 1 '+x2+' '+y2+' L '+x3+' '+y3+' A '+inner+' '+inner+' 0 0 0 '+x4+' '+y4+' Z';
};
export default function ColorWheel({initial,onApply,accent}){
 const [hsv,setHsv]=useState(()=>hexToHsv(initial||'#FF1493'));
 const [hex,setHex]=useState(()=>hsvToHex(...Object.values(hexToHsv(initial||'#FF1493'))));
 const wheel=useMemo(()=>Array.from({length:48},(_,i)=>Array.from({length:7},(_,j)=>({d:segment(i*7.5,(i+1)*7.5+.25,j*R/7,(j+1)*R/7+.2),fill:hsvToHex(i*7.5+3.75,(j+.5)/7,1),key:i+'-'+j}))).flat(),[]);
 const update=next=>{setHsv(next);setHex(hsvToHex(next.h,next.s,next.v))};
 const choose=e=>{const dx=e.nativeEvent.locationX-C,dy=e.nativeEvent.locationY-C,h=((Math.atan2(dy,dx)*180/Math.PI)+360)%360;update({...hsv,h,s:Math.min(1,Math.sqrt(dx*dx+dy*dy)/R)})};
 const brightness=e=>update({...hsv,v:Math.max(0,Math.min(1,e.nativeEvent.locationX/SIZE))});
 const changeHex=value=>{setHex(value);if(/^#?[0-9a-f]{6}$/i.test(value))setHsv(hexToHsv(value))};
 const valid=/^#?[0-9a-f]{6}$/i.test(hex);
 const color=valid?'#'+hex.replace('#','').toUpperCase():hsvToHex(hsv.h,hsv.s,hsv.v);
 const [x,y]=pt(R*hsv.s,hsv.h);
 return <View style={s.wrap}>
  <View accessibilityLabel="Color wheel: drag to choose hue and saturation" onStartShouldSetResponder={()=>true} onMoveShouldSetResponder={()=>true} onResponderGrant={choose} onResponderMove={choose} onResponderTerminationRequest={()=>false} style={s.wheel}>
    <Svg width={SIZE} height={SIZE} pointerEvents="none" viewBox={'0 0 '+SIZE+' '+SIZE}>{wheel.map(w=><Path key={w.key} d={w.d} fill={w.fill}/>)}<Circle cx={x} cy={y} r={7} stroke="#000" strokeWidth={4} fill="none"/><Circle cx={x} cy={y} r={7} stroke="#fff" strokeWidth={2} fill="none"/></Svg>
  </View>
  <Text style={s.label}>Brightness</Text>
  <View accessibilityLabel="Brightness control" onStartShouldSetResponder={()=>true} onMoveShouldSetResponder={()=>true} onResponderGrant={brightness} onResponderMove={brightness} onResponderTerminationRequest={()=>false} style={s.brightness}>
   <Svg width={SIZE} height={32} pointerEvents="none">{Array.from({length:40},(_,i)=><Rect key={i} x={i*SIZE/40} y={0} width={SIZE/40+1} height={32} fill={hsvToHex(hsv.h,hsv.s,i/39)}/>)}<Rect x={Math.max(0,Math.min(SIZE-4,hsv.v*SIZE-2))} y={0} width={4} height={32} fill="#fff" stroke="#000" strokeWidth={1}/></Svg>
  </View>
  <View style={s.row}><View style={[s.swatch,{backgroundColor:color}]}/><TextInput accessibilityLabel="Hex color code" autoCapitalize="characters" autoCorrect={false} value={hex} onChangeText={changeHex} maxLength={7} placeholder="#FF1493" placeholderTextColor="#aaa" style={s.input}/></View>
  <Pressable accessibilityRole="button" disabled={!valid} onPress={()=>onApply(color)} style={[s.button,{backgroundColor:accent},!valid&&{opacity:.45}]}><Text style={s.buttonText}>APPLY COLOR</Text></Pressable>
 </View>;
}
const s=StyleSheet.create({wrap:{alignItems:'center',gap:10,paddingVertical:6},wheel:{width:SIZE,height:SIZE},brightness:{width:SIZE,height:32,borderRadius:8,overflow:'hidden',borderWidth:1,borderColor:'#666'},label:{fontWeight:'700',color:'#fff7fb'},row:{flexDirection:'row',alignItems:'center',gap:10,width:'100%'},swatch:{width:45,height:45,borderRadius:12,borderWidth:1,borderColor:'#999'},input:{flex:1,color:'#fff7fb',backgroundColor:'#090910',borderWidth:1,borderColor:'#504352',minHeight:48,borderRadius:12,padding:12},button:{width:'100%',padding:13,borderRadius:12,alignItems:'center'},buttonText:{color:'#090910',fontWeight:'900'}});
