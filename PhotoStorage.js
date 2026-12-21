import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import {Alert} from 'react-native';

// Copy picker assets from the temporary cache into app-owned local documents.
export async function chooseLocalPhoto(purpose,{square=false,userId=null}={}){
 const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();
 if(!permission.granted){Alert.alert('Photo access needed','Allow photo access to choose an image.');return null}
 const picked=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:square,aspect:square?[1,1]:undefined,quality:.72,exif:false});
 if(picked.canceled||!picked.assets?.[0]?.uri)return null;
 const asset=picked.assets[0];
 if(!FileSystem.documentDirectory)throw new Error('Local photo storage is unavailable.');
 const dir=FileSystem.documentDirectory+'pinkprint-photos/'+(userId?userId+'/':'');
 await FileSystem.makeDirectoryAsync(dir,{intermediates:true});
 const ext=asset.mimeType==='image/png'?'png':asset.mimeType==='image/webp'?'webp':'jpg';
 const path=dir+purpose+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;
 await FileSystem.copyAsync({from:asset.uri,to:path});
 return path;
}
