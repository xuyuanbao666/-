import {Capacitor} from '@capacitor/core';
import {Filesystem,Directory,Encoding} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';
import {TextToSpeech} from '@capacitor-community/text-to-speech';
if(Capacitor.isNativePlatform()){
 /**
  * Export only the chosen text to an app-private cache file and open the OS share sheet.
  * Do not grant access to arbitrary paths and do not send anything automatically.
  */
 window.buxueNativeFiles={
  async save(name,data){
   if(!/^[^\\/\u0000]+\.(?:json|csv)$/i.test(name))throw Error('无效的文件名');
   const path='exports/'+name;
   await Filesystem.writeFile({path,data,directory:Directory.Cache,encoding:Encoding.UTF8,recursive:true});
   const {uri}=await Filesystem.getUri({path,directory:Directory.Cache});
   await Share.share({title:name,files:[uri],dialogTitle:'保存或分享文件'});
  },
  async speak(text){await TextToSpeech.stop();await TextToSpeech.speak({text,lang:'en-US',rate:0.88});}
 };
}
