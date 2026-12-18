import {menuById} from '@/lib/menu-catalog';
import {reply} from '@/lib/server';
import {nowgoUrl,resolveOfficialStatus} from '@/lib/integration-policy';
import {variantForHost} from '@/lib/site-config';
import {publicDb} from '@/lib/supabase';
import {resolveRegisteredHours,regularStatusLabels} from '@/lib/registered-hours';
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 const unknown=resolveOfficialStatus(null,'','');
 try{
  const variant=variantForHost(req.headers.get('host'));
  const {id}=await params,menu=await menuById(id,variant);
  if(!menu)return reply(req,unknown,404);
  if(menu.isDemo||!menu.ownerRegistered)return reply(req,{...unknown,open:'영업현황 확인불가',source:menu.isDemo?'가매장 · 실제 영업하지 않음':'제보자 등록매장'});
  if(menu.ownerStoreId){
   const {data,error}=await publicDb().rpc('ng_map_public_owner_status',{p_store:menu.ownerStoreId});
   if(error)return reply(req,{...unknown,source:'NOWGO 상태 확인 지연'});
   const official=resolveOfficialStatus(data?{...data,hot_place_id:menu.placeId}:null,menu.placeId,menu.id);
   if(official.fresh)return reply(req,official);
   const {data:hours,error:hoursError}=await publicDb().rpc('ng_map_public_regular_hours',{p_store:menu.ownerStoreId});
   const regular=!hoursError?resolveRegisteredHours(hours,new Date()):null;
   return reply(req,regular?{...official,open:regularStatusLabels[regular.value],source:'정규 영업시간 기준',checkedAt:null,fresh:true,validUntil:regular.expiresAt.toISOString()}:official);
  }
  const u=nowgoUrl(process.env.NOWGO_STATUS_API_URL);if(!u)return reply(req,unknown);
  u.searchParams.set('hot_place_id',menu.placeId);u.searchParams.set('hot_menu_id',menu.id);
  const r=await fetch(u,{headers:process.env.NOWGO_STATUS_API_TOKEN?{Authorization:'Bearer '+process.env.NOWGO_STATUS_API_TOKEN}:{},redirect:'error',signal:AbortSignal.timeout(5000),cache:'no-store'});
  if(!r.ok)return reply(req,{...unknown,source:'NOWGO 상태 확인 지연'});
  return reply(req,resolveOfficialStatus(await r.json(),menu.placeId,menu.id));
 }catch{return reply(req,{...unknown,source:'NOWGO 상태 확인 지연'})}
}
