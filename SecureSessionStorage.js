// SecureStore's size limit varies by device. Write bounded UTF-8 chunks first,
// atomically switch the manifest, then clean old chunks; never use AsyncStorage for tokens.
export function createSecureSessionStorage(secrets) {
  const manifest=k=>k+'.manifest';
  const part=(k,g,i)=>k+'.'+g+'.'+i;
  async function meta(k){
    const raw=await secrets.getItemAsync(manifest(k));
    if(raw===null)return null;
    const {g,n}=JSON.parse(raw);
    if(!/^[a-z0-9]+$/.test(g)||!Number.isInteger(n)||n<1||n>128)throw new Error('Invalid saved session');
    return {g,n};
  }
  async function clearParts(k,m){
    if(m)await Promise.all(Array.from({length:m.n},(_,i)=>secrets.deleteItemAsync(part(k,m.g,i)).catch(()=>{})));
  }
  return {
    async getItem(k){
      const m=await meta(k);if(!m)return null;
      const parts=await Promise.all(Array.from({length:m.n},(_,i)=>secrets.getItemAsync(part(k,m.g,i))));
      if(parts.some(p=>p===null))throw new Error('Incomplete saved session');
      return parts.join('');
    },
    async setItem(k,value){
      const points=Array.from(value),chunks=[];
      for(let i=0;i<points.length;i+=400)chunks.push(points.slice(i,i+400).join(''));
      if(!chunks.length)chunks.push('');
      if(chunks.length>128)throw new Error('Saved session exceeds limit');
      const old=await meta(k),next={g:Date.now().toString(36)+Math.random().toString(36).slice(2),n:chunks.length};
      try{
        for(let i=0;i<chunks.length;i++)await secrets.setItemAsync(part(k,next.g,i),chunks[i]);
        await secrets.setItemAsync(manifest(k),JSON.stringify(next));
      }catch(err){await clearParts(k,next);throw err}
      await clearParts(k,old);
    },
    async removeItem(k){const old=await meta(k);await secrets.deleteItemAsync(manifest(k));await clearParts(k,old);}
  };
}
