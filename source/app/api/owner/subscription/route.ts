import {reply} from '@/lib/server';
import {unifiedSubscriptionUrl} from '@/lib/map-subscription';
export const dynamic='force-dynamic';
function centralized(request:Request){
 return reply(request,{error:'구독 결제와 해지는 나우고 통합 구독에서 관리해 주세요.',managementUrl:unifiedSubscriptionUrl()},410);
}
export const GET=centralized;
export const POST=centralized;
