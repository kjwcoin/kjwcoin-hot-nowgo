import {unifiedSubscriptionUrl} from '@/lib/map-subscription';
import type {SiteVariant} from '@/lib/site-config';
import OwnerPlan from './owner-plan';
export default function OwnerSubscription({variant}:{variant:SiteVariant}){
 return <><OwnerPlan variant={variant}/><p><a href={unifiedSubscriptionUrl()}>나우고 통합 구독 확인</a></p></>;
}
