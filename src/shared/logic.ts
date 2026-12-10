import type { Assessment, ModelProfile, TaskInput, Threshold, UsageWindow } from './types';
export const clamp=(v:number)=>Math.max(0,Math.min(100,Number.isFinite(v)?v:0));
export const makeThresholds=():Threshold[]=>[50,70,80,90,95,100].flatMap((value)=>(['session','weekly'] as const).map((window)=>({id:`default-${window}-${value}`,window,direction:'used',value,enabled:true,custom:false})));
export function crossed(prev:number|undefined,current:number,t:Threshold){
 const value=t.direction==='used'?current:100-current;
 const prior=t.direction==='used'?prev:prev===undefined?undefined:100-prev;
 if(prior===undefined) return t.direction==='used' ? value>=t.value : value<=t.value;
 return t.direction==='used' ? prior<t.value&&value>=t.value : prior>t.value&&value<=t.value;
}
export function isReset(prev:UsageWindow|undefined,next:UsageWindow){ return !!prev && (next.used < Math.max(5,prev.used-15) || (!!prev.resetAt&&prev.resetAt!==next.resetAt&&next.used<prev.used)); }
export function stale(observedAt:string, now=Date.now()){ return Date.parse(observedAt) < now-20*60_000; }
export function assess(task:TaskInput, remaining:number, models:ModelProfile[], historyCount=0):Assessment {
 const base={simple:3,moderate:7,complex:13,very_complex:20}[task.complexity]; const duration=Math.max(.5,task.minutes/60); const current=models.find(m=>m.id===task.selectedModelId)||models.find(m=>m.preferred)||models[0]; const intensity=current?.intensity??1; const low=clamp(Math.round(base*duration*intensity*.75)); const high=clamp(Math.ceil(base*duration*intensity*1.3));
 const recommendation=remaining<=high?'lightweight':remaining<high+15?'balanced':'continue'; const candidate=recommendation==='continue'?current:models.find(m=>m.category===recommendation&&m.available)||current;
 const confidence=historyCount>=10?'High':historyCount>=3?'Medium':'Low'; const enough=remaining>=high;
 return {recommendation,modelName:candidate?.name||'Configured model',low,high,afterLow:clamp(remaining-low),afterHigh:clamp(remaining-high),confidence,message:enough?`Your budget appears sufficient. Reserve higher capability for difficult reasoning.`:`Your budget may not cover this task at the current model intensity. Switch for routine work or wait for reset.`};
}
