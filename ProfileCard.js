import React from 'react';
import {View,Image,Pressable,StyleSheet} from 'react-native';
import {ThemeText as Text} from './Appearance';
export default function ProfileCard({prefs,accent,onEdit,cloud=false}){
 const fields=[['About me',prefs.about],['Interests',prefs.interests],['My goals',prefs.profileGoals]].filter(([,value])=>typeof value==='string'&&value.trim());
 return <View style={[s.card,{borderColor:accent}]}>
  <View style={s.top}>
   {prefs.profilePhoto?<Image source={{uri:prefs.profilePhoto}} style={[s.photo,{borderColor:accent}]} resizeMode="cover"/>:<View style={[s.photo,s.empty,{borderColor:accent}]}><Text style={[s.initial,{color:accent}]}>{(prefs.name||prefs.username||'P').charAt(0).toUpperCase()}</Text></View>}
   <View style={{flex:1}}><Text style={s.name}>{prefs.name.trim()||'My profile'}</Text>{!!prefs.username&&<Text style={s.alias}>@{prefs.username}</Text>}<Text style={s.hint}>{cloud?'Private • account profile':'Private • saved on this device'}</Text></View>
  </View>
  {fields.map(([label,value])=><View key={label} style={s.field}><Text style={[s.label,{color:accent}]}>{label}</Text><Text style={s.text}>{value}</Text></View>)}
  <Pressable accessibilityRole="button" onPress={onEdit} style={[s.edit,{borderColor:accent}]}><Text style={s.text}>Edit my profile</Text></Pressable>
 </View>;
}
const s=StyleSheet.create({card:{backgroundColor:'#18151e',borderRadius:20,borderWidth:1,padding:16,gap:12,marginBottom:13},top:{flexDirection:'row',alignItems:'center',gap:13},photo:{width:76,height:76,borderRadius:38,borderWidth:2},empty:{backgroundColor:'#2d1a30',alignItems:'center',justifyContent:'center'},initial:{fontSize:34,fontWeight:'900'},name:{color:'#fff7fb',fontSize:22,fontWeight:'900'},alias:{color:'#00f5ff',fontSize:13,fontWeight:'700'},hint:{color:'#b1a7b5',fontSize:12,marginTop:4},field:{gap:4},label:{fontSize:12,fontWeight:'800'},text:{color:'#fff7fb',fontWeight:'600',fontSize:14,lineHeight:21},edit:{borderWidth:1,borderRadius:13,padding:12,alignItems:'center'}});
