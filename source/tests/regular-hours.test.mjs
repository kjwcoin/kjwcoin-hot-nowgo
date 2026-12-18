import test from 'node:test';
import assert from 'node:assert/strict';
import {moduleAt} from './helpers/source-ui-components.mjs';
import * as weekly from '../lib/weekly-hours.ts';
import * as policy from '../lib/integration-policy.ts';
const hours=moduleAt('lib/registered-hours.ts',{'./weekly-hours':weekly});
for(const override of ['temporary_closed','ingredients_soldout','regular_closed',null])test(`owner status ${override??'expired'} precedes regular hours`,async()=>{
 const now=Date.now(),calls=[];
 const data=override?{place_id:'store',minihome_url:'https://nowgo.space/p/store',owner_verified:true,source:'owner',status:override,observed_at:new Date(now-1000).toISOString(),expires_at:new Date(now+60000).toISOString()}:null;
 const route=moduleAt('app/api/place-status/[id]/route.ts',{
  '@/lib/menu-catalog':{menuById:async()=>({id:'menu',placeId:'place',ownerStoreId:'store',ownerRegistered:true})},
  '@/lib/server':{reply:(_req,body)=>body},'@/lib/integration-policy':policy,'@/lib/registered-hours':hours,
  '@/lib/site-config':{variantForHost:()=> 'hot'},
  '@/lib/supabase':{publicDb:()=>({rpc:async name=>{calls.push(name);return {error:null,data:name==='ng_map_public_owner_status'?data:{open:'00:00',close:'24:00'}}}})},
 });
 const result=await route.GET(new Request('https://hot.nowgo.space/api/place-status/menu'),{params:Promise.resolve({id:'menu'})});
 assert.equal(result.open,override?{temporary_closed:'임시 휴무',ingredients_soldout:'재료 소진 마감',regular_closed:'정기휴무'}[override]:'영업 중');
 assert.equal(calls.includes('ng_map_public_regular_hours'),!override);
 if(!override){assert.equal(result.checkedAt,null);assert.equal(result.source,'정규 영업시간 기준')}
});
