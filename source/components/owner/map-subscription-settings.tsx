import {unifiedSubscriptionUrl,MAP_OWNER_SUBSCRIPTION_NOTICE} from '@/lib/map-subscription';
export default function MapSubscriptionSettings({ownerVerified}:{ownerVerified:boolean;required?:boolean;onActivated?:()=>void}){
 return <section aria-label="나우고 통합 구독"><p>{MAP_OWNER_SUBSCRIPTION_NOTICE}</p>
 {ownerVerified?<a href={unifiedSubscriptionUrl()}>통합 구독 관리</a>:<a href="/account/join?type=owner&returnTo=%2Fowner">점주 통합계정 로그인</a>}
 </section>;
}
