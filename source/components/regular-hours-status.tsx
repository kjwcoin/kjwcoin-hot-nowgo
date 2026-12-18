'use client';
import {useEffect,useState} from 'react';
import {publicDb} from '@/lib/supabase';
import {resolveWeeklyHours} from '@/lib/weekly-hours';
import {resolveOfficialStatus,type OfficialStatus} from '@/lib/integration-policy';
type Hours={schedule:unknown;source_url:string;scraped_at:string};
const labels={open:'영업 중',break_time:'브레이크타임',closed_for_day:'영업시간 외',regular_closed:'정기휴무'};
export default function RegularHoursStatus({storeId}:{storeId:string}){
 const [hours,setHours]=useState<Hours|null>(null);
 const [owner,setOwner]=useState<OfficialStatus|null>(null);
 const [now,setNow]=useState<Date|null>(null);
 const [loadedId,setLoadedId]=useState<string|null>(null);
 useEffect(()=>{let alive=true;
  const load=async()=>{try{
   const db=publicDb();
   const [h,o]=await Promise.all([db.from('ng_place_regular_hours').select('schedule,source_url,scraped_at').eq('place_id',storeId).maybeSingle(),db.rpc('ng_map_public_owner_status',{p_store:storeId})]);
   if(!alive)return;
   if(o.error||h.error){setHours(null);setOwner(null);return;}
   setLoadedId(storeId);setNow(new Date());setHours(h.data);setOwner(resolveOfficialStatus(o.data?{...o.data,hot_place_id:storeId}:null,storeId,''));
  }catch{if(alive){setHours(null);setOwner(null)}}};
  void load();
  const refresh=()=>{if(!document.hidden){setNow(new Date());void load()}};
  const timer=setInterval(refresh,15000);document.addEventListener('visibilitychange',refresh);
  return()=>{alive=false;clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
 },[storeId]);
 const status=hours&&now?resolveWeeklyHours(hours.schedule,now):null;
 if(loadedId!==storeId)return null;
 if(owner?.fresh&&owner.validUntil&&now&&Date.parse(owner.validUntil)>now.getTime())return <p className="regular-hours-status"><strong>{owner.open}</strong><small> · 점주 설정 우선 적용</small></p>;
 if(!status||!hours)return null;
 return <p className="regular-hours-status"><strong>{labels[status.value]}</strong><small> · 정규 영업시간 기준</small><br/><a href={hours.source_url} target="_blank" rel="noopener noreferrer">네이버 플레이스</a><small> · {hours.scraped_at.slice(0,10)} 확인</small></p>;
}
