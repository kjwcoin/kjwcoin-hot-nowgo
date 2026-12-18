import {resolveWeeklyHours} from './weekly-hours';
export function resolveRegisteredHours(value:unknown,now:Date){
 if(!value||typeof value!=='object')return null;
 const d=value as Record<string,unknown>;
 if(d.version===1)return resolveWeeklyHours(d,now);
 if(typeof d.open!=='string'||typeof d.close!=='string')return null;
 const day={open:d.open,close:d.close,...(d.breakStart&&d.breakEnd?{breakStart:d.breakStart,breakEnd:d.breakEnd}:{})};
 return resolveWeeklyHours({version:1,timezone:'Asia/Seoul',days:Object.fromEntries(['sun','mon','tue','wed','thu','fri','sat'].map(k=>[k,day]))},now);
}
export const regularStatusLabels={open:'영업 중',break_time:'브레이크타임',closed_for_day:'영업시간 외',regular_closed:'정기휴무'};
