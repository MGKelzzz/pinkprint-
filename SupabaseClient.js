import 'react-native-url-polyfill/auto';
import {createClient,processLock} from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './SupabaseConfig';
import {createSecureSessionStorage} from './SecureSessionStorage';

const authStorage=createSecureSessionStorage(SecureStore);
export const supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{
  auth:{storage:authStorage,storageKey:'pinkprint.supabase.session.v1',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,lock:processLock},
});
// Only a local boolean, not a password or token. Keep a recovery session out of the workspace
// until the user finishes changing the password or signs out.
export const RECOVERY_KEY='pinkprint.supabase.recovery';
export const getRecovery=()=>SecureStore.getItemAsync(RECOVERY_KEY);
export const setRecovery=id=>id===null?SecureStore.deleteItemAsync(RECOVERY_KEY):SecureStore.setItemAsync(RECOVERY_KEY,id);
