import {redirect} from 'next/navigation';
import {unifiedSubscriptionUrl} from '@/lib/map-subscription';
export const dynamic='force-dynamic';
export const metadata={title:'월 11,000원 통합 구독 | NOWGO',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{store?:string|string[]}>}){
 redirect(unifiedSubscriptionUrl((await searchParams).store));
}
