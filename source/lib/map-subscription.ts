export const MAP_SUBSCRIPTION_AMOUNT_WON = 11000;
export const MAP_SUBSCRIPTION_TERMS_VERSION = '2026-10-08-paddle-krw-v1'; // Legacy version, never starts checkout.
export const MAP_OWNER_FEATURES = ['영업현황','사진 필수 메뉴등록','메뉴품절 관리','맛·단계·결 설정'] as const;
export const MAP_FREE_NOTICE = 'HOT·SWEET·RICH의 공개 지도와 메뉴 탐색은 이용할 수 있습니다.';
export const MAP_OWNER_SUBSCRIPTION_NOTICE = '매장당 월 11,000원(부가세 포함) 한 번 결제하면 나우고 스페이스·나우고 앱과 HOT·SWEET·RICH를 함께 이용할 수 있습니다.';
export function unifiedSubscriptionUrl(storeId?: unknown) {
 const base = 'https://www.nowgo.space/owner/subscribe';
 return typeof storeId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(storeId) ? base+'?store='+storeId : base;
}
