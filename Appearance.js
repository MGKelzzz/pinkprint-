import React,{createContext,useContext} from 'react';
import {Text as NativeText,TextInput as NativeInput,StyleSheet} from 'react-native';

export const AppearanceContext=createContext({textColor:'#fff7fb',compact:false,photo:false});
export const useAppearance=()=>useContext(AppearanceContext);
const baseColors=new Set(['#fff7fb','#f5ddea','#ddd']);
export function ThemeText({style,...props}){
 const {textColor}=useAppearance();
 const color=StyleSheet.flatten(style)?.color;
 const custom=baseColors.has(String(color).toLowerCase());
 return <NativeText {...props} style={[style,custom&&{color:textColor}]}/>;
}
export function ThemeInput({style,...props}){
 const {textColor}=useAppearance();
 return <NativeInput {...props} style={[style,{color:textColor}]}/>;
}
