import React, {createContext,useContext} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

// Bind every operation to an immutable workspace; old async saves cannot write to a new user.
export function makeWorkspaceStorage(userId, storage=AsyncStorage, secrets=SecureStore) {
  if(userId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId))throw new Error('Invalid workspace');
  const prefix=userId?'pinkprint.user.'+userId+'.':'';
  const key=k=>prefix+k;
  return {
    userId:userId||null,
    async:{
      getItem:k=>storage.getItem(key(k)),
      setItem:(k,v)=>storage.setItem(key(k),v),
      removeItem:k=>storage.removeItem(key(k)),
      multiGet:async keys=>(await storage.multiGet(keys.map(key))).map(([k,v])=>[k.slice(prefix.length),v]),
      multiSet:pairs=>storage.multiSet(pairs.map(([k,v])=>[key(k),v])),
      multiRemove:keys=>storage.multiRemove(keys.map(key)),
    },
    secure:{
      getItemAsync:k=>secrets.getItemAsync(key(k)),
      setItemAsync:(k,v)=>secrets.setItemAsync(key(k),v),
      deleteItemAsync:k=>secrets.deleteItemAsync(key(k)),
    }
  };
}
const WorkspaceContext=createContext(null);
export function WorkspaceProvider({storage,children}){return <WorkspaceContext.Provider value={storage}>{children}</WorkspaceContext.Provider>}
export function useWorkspaceStorage(){const scope=useContext(WorkspaceContext);if(!scope)throw new Error('Missing workspace scope');return scope}
