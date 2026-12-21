import { useEffect, useRef, useState } from 'react';
import {useWorkspaceStorage} from './WorkspaceStorage';

export const DEFAULT_AI_URL = 'https://pinkprint-api.dejun17.workers.dev';
export const HISTORY_KEY = 'pinkprint_ai_history_v1';
const URL_KEY = 'pinkprint_ai_endpoint_v1';
const TOKEN_KEY = 'pinkprint_ai_access_token_v1';
const CONNECTION_KEY = 'pinkprint_ai_connection_v2';

export function normalizeEndpoint(value) {
  const url = (value || '').trim().replace(/\/+$/, '').replace(/\/chat$/i, '');
  // Only an HTTPS origin: no credentials, queries, fragments, or arbitrary paths.
  if (!/^https:\/\/[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::\d{1,5})?$/i.test(url)) {
    throw new Error('Enter the HTTPS backend address, without a path or query.');
  }
  return url;
}

export function useAIConnection() {
 const {async:AsyncStorage,secure:SecureStore}=useWorkspaceStorage();
  const [connection, setConnection] = useState({ endpoint: DEFAULT_AI_URL, token: '' });
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const saving=useRef(false);
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const stored=await SecureStore.getItemAsync(CONNECTION_KEY);
        let savedUrl,savedToken;
        if(stored!==null){
          const saved=JSON.parse(stored);
          savedUrl=saved.endpoint;savedToken=saved.token;
        }else{
          [savedUrl,savedToken]=await Promise.all([AsyncStorage.getItem(URL_KEY),SecureStore.getItemAsync(TOKEN_KEY)]);
        }
        let endpoint=DEFAULT_AI_URL,token='';
        if(savedUrl){
          try{endpoint=normalizeEndpoint(savedUrl);token=typeof savedToken==='string'?savedToken:''}
          catch{/* Never send an old credential to an unexpected address. */}
        }
        if (mounted) setConnection({ endpoint, token });
      } catch { if (mounted) setLoadError(true); }
      finally { if (mounted) setReady(true); }
    })();
    return () => { mounted = false; };
  }, []);

  const save = async (endpoint, accessToken) => {
    if(saving.current)throw new Error('A connection change is already saving.');
    saving.current=true;
    try{
      const url=normalizeEndpoint(endpoint),token=accessToken.trim();
      // A single SecureStore record keeps the credential tied to its destination.
      await SecureStore.setItemAsync(CONNECTION_KEY,JSON.stringify({endpoint:url,token}));
      setConnection({endpoint:url,token});setLoadError(false);
      // Remove superseded legacy token after the new configuration exists.
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await AsyncStorage.removeItem(URL_KEY).catch(()=>{});
    }finally{saving.current=false}
  };
  return { ...connection, ready, loadError, configured: ready && !loadError && !!connection.token, save };
}

export function useAIHistory(){
 const {async:AsyncStorage}=useWorkspaceStorage();
 const [messages,setState]=useState([]),[ready,setReady]=useState(false),[busy,setBusy]=useState(false);
 const ref=useRef([]),queue=useRef(Promise.resolve());
 useEffect(()=>{let live=true;AsyncStorage.getItem(HISTORY_KEY).then(raw=>{if(raw&&live){const saved=JSON.parse(raw);if(Array.isArray(saved)){ref.current=saved;setState(saved)}}}).catch(()=>{}).finally(()=>{if(live)setReady(true)});return()=>{live=false}},[]);
 const setMessages=next=>{const value=typeof next==='function'?next(ref.current):next;ref.current=value;setState(value);queue.current=queue.current.catch(()=>{}).then(()=>AsyncStorage.setItem(HISTORY_KEY,JSON.stringify(value))).catch(()=>{});return value};
 return {messages,setMessages,ready,busy,setBusy};
}

async function safeFetch(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const data = await response.json().catch(() => ({}));
    return { status: response.status, data };
  } finally { clearTimeout(timer); }
}

export async function testAIConnection(endpoint, token) {
  const url = normalizeEndpoint(endpoint);
  const check = await safeFetch(url + '/chat', { method: 'GET' });
  if (check.status !== 405 || check.data.error !== 'Method not allowed') {
    throw new Error('Unexpected endpoint response (HTTP ' + check.status + '). Check the URL.');
  }
  // Only the already reviewed PINKPRINT Worker is known to reject an empty
  // message list before reaching the paid AI provider.
  if (url.toLowerCase() !== DEFAULT_AI_URL || !token.trim()) {
    return 'Backend reachable. Token and AI provider have not been tested.';
  }
  const auth = await safeFetch(url + '/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token.trim() },
    body: JSON.stringify({ messages: [] }),
  });
  if (auth.status === 400 && auth.data.error === 'Send between 1 and 20 messages.') {
    return 'Backend and token verified! No OpenAI call was made. Send a message in Coach to test the AI provider.';
  }
  if (auth.status === 401) throw new Error('Access token rejected. Check the private token with Justin.');
  if (auth.status === 503) throw new Error('The backend reports missing configuration.');
  throw new Error('Unexpected token-check response (HTTP ' + auth.status + ').');
}
