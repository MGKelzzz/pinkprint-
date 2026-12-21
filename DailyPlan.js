import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {useWorkspaceStorage} from './WorkspaceStorage';

const STORE='pinkprint_daily_plan_v1';
const THEMES=[
 ['Self-trust','I can build self-trust by keeping one small promise.','Keep a manageable promise to yourself.','Choose one important task','Make room for a small win','Keep one promise to yourself','What promise did I keep?'],
 ['Courage','I can be brave without having everything figured out.','Take one imperfect step.','Name what you are avoiding','Try for ten minutes','Give yourself credit for trying','Where did I show courage?'],
 ['Rest','Rest supports the life I am building.','Make space for a slower pace.','Do the most necessary thing','Take a real break','Prepare one thing for tomorrow','What helped me recharge?'],
 ['Creativity','My ideas deserve room to grow.','Create something just for the joy of it.','Explore an idea','Gather inspiration','Make something without judging it','What surprised me creatively?'],
 ['Boundaries','I can be kind without giving away my peace.','Notice what you genuinely have capacity for.','Identify one boundary','Make one honest choice','Make time for your needs','Where did I respect my limits?'],
 ['Independence','I am capable of learning what I need.','Practice making one decision for yourself.','Pick a practical next step','Learn one useful skill','Celebrate your own effort','What did I do for myself?'],
 ['Play','I am allowed to enjoy my own company.','Make a little space for joy.','Finish one useful task','Try something fun','Notice something beautiful','What brought me joy?'],
 ['Patience','Small steps are still real progress.','Choose steady effort over urgency.','Break a task into pieces','Finish one small piece','Pause without guilt','What moved forward today?'],
 ['Authenticity','I do not have to perform to be worthy.','Listen to what actually matters to you.','Name one genuine preference','Make a choice that reflects it','Let go of one expectation','When did I feel most like myself?'],
 ['Confidence','I can support myself through uncertainty.','Practice speaking to yourself with respect.','Notice one strength','Take a manageable action','Do something that feels good','What strength did I use?'],
 ['Care','I deserve the same care I offer others.','Show yourself practical kindness.','Make your space a bit calmer','Eat and drink regularly','Take a moment just for you','How did I care for myself?'],
 ['Focus','I can choose what deserves my attention.','Give your attention to one meaningful thing.','Name the main priority','Reduce a distraction','Finish or pause intentionally','What was worth my attention?'],
 ['Growth','I can learn without judging my past self.','Treat mistakes as information.','Notice a lesson','Practice something useful','Reflect with compassion','What did I learn?'],
 ['Joy','I can notice good things even on imperfect days.','Make room for something uplifting.','Choose a small responsibility','Notice a pleasant moment','Do something you enjoy','What felt good today?'],
];
export function localDate(now=new Date()){
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
export function offlinePlan(date){
  const [y,m,d]=date.split('-').map(Number);
  const day=Math.floor(Date.UTC(y,m-1,d)/86400000);
  const t=THEMES[((day%THEMES.length)+THEMES.length)%THEMES.length];
  return {theme:t[0],quote:t[1],focus:t[2],priorities:t.slice(3,6),morning:'Start with a quiet moment and choose your intention: '+t[0].toLowerCase()+'.',movement:'Choose comfortable movement that supports '+t[0].toLowerCase()+' today.',meTime:'Make time for yourself: '+t[2],evening:t[6],source:'offline'};
}
function parsePlan(reply, fallback){
  const raw=String(reply||'').trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');
  const obj=JSON.parse(raw);
  const clean=(value,max=250)=>typeof value==='string'&&value.trim().length>0&&value.trim().length<=max?value.trim():null;
  const result={};
  for(const key of ['theme','quote','focus','morning','movement','meTime','evening']){
    const value=clean(obj[key],key==='theme'?45:250);
    if(!value)throw new Error('Incomplete daily plan');
    result[key]=value;
  }
  if(!Array.isArray(obj.priorities)||obj.priorities.length!==3||obj.priorities.some(x=>!clean(x,150)))throw new Error('Incomplete priorities');
  return {...result,priorities:obj.priorities.map(x=>x.trim()),source:'ai'};
}

export function useDailyPlan({ai,enabled,active}){
 const {async:AsyncStorage}=useWorkspaceStorage();
  const [date,setDate]=useState(()=>localDate());
  const [record,setRecord]=useState(null);
  const [loaded,setLoaded]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [retry,setRetry]=useState(0);
  const running=useRef(false), attempted=useRef('');
  useEffect(()=>{
    const update=()=>setDate(localDate());
    const sub=AppState.addEventListener('change',state=>{if(state==='active')update()});
    const timer=setInterval(update,60000);
    return ()=>{sub.remove();clearInterval(timer)};
  },[]);
  useEffect(()=>{
    let live=true;
    AsyncStorage.getItem(STORE).then(raw=>{if(live&&raw){try{setRecord(JSON.parse(raw))}catch{}}}).catch(()=>{}).finally(()=>{if(live)setLoaded(true)});
    return ()=>{live=false};
  },[]);
  useEffect(()=>{
    if(!loaded||!active||!enabled||!ai.configured||running.current||record?.date===date&&record?.plan?.source==='ai')return;
    const attemptKey=date+':'+retry;
    if(attempted.current===attemptKey||(record?.date===date&&record.attempted&&retry===0))return;
    attempted.current=attemptKey;running.current=true;setBusy(true);setError('');
    const fallback=offlinePlan(date);
    const current={date,plan:fallback,attempted:true};
    const previousQuote=record?.plan?.quote||'';
    (async()=>{
      let timer;
      try{
        // Save an attempt before requesting, so reopening Home cannot repeatedly spend credits.
        await AsyncStorage.setItem(STORE,JSON.stringify(current));
        setRecord(current);
        const controller=new AbortController();timer=setTimeout(()=>controller.abort(),25000);
        const prompt='Create an original, grounded personal-growth daily affirmation and cohesive practical reset for '+date+'. Theme inspiration: '+fallback.theme+'. Avoid repeating this previous quote: '+previousQuote+'. All suggestions should be gentle, optional, actionable and safe. No diet, medication, crisis or medical instructions. Return only JSON with keys theme (short), quote, focus, priorities (array of exactly 3 short items), morning, movement, meTime, evening (one reflection question). Keep each field under 200 characters and priorities under 100.';
        const response=await fetch(ai.endpoint+'/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+ai.token},body:JSON.stringify({messages:[{role:'user',content:prompt}]}),signal:controller.signal});
        const data=await response.json().catch(()=>({}));
        if(!response.ok)throw new Error('AI unavailable');
        const plan=parsePlan(data.reply,fallback);
        if(plan.quote===previousQuote)throw new Error('Repeated affirmation');
        const next={date,plan,attempted:true};
        await AsyncStorage.setItem(STORE,JSON.stringify(next));setRecord(next);
      }catch{setError('AI could not generate today’s plan. Your offline daily reset still works.')}
      finally{clearTimeout(timer);running.current=false;setBusy(false)}
    })();
  },[loaded,active,enabled,ai.configured,ai.endpoint,ai.token,date,record,retry]);
  return {date,plan:record?.date===date&&record?.plan?record.plan:offlinePlan(date),busy,error,
    attemptedToday:record?.date===date&&!!record?.attempted,retry:()=>{if(!running.current)setRetry(n=>n+1)}};
}
