// Pure validation shared by trusted NOWGO integration boundaries and tests.
export function nowgoUrl(raw:unknown):URL|null {
 if(typeof raw!=='string')return null;
 try{const u=new URL(raw);return u.protocol==='https:'&&['nowgo.space','www.nowgo.space'].includes(u.hostname)&&!u.username&&!u.password&&!u.port?u:null}catch{return null}
}
export function returnPath(raw:unknown){
 if(raw==='#report')return '/suggestion#report';
 // Only the exact internal account destination is added; no query/encoded variants.
 if(raw==='/account')return '/account';
 if(typeof raw!=='string'||raw.length>1500||!raw.startsWith('/')||raw.startsWith('//')||/[\\\u0000-\u0020]/.test(raw))return '/';
 try{const u=new URL(raw,'https://hot.local');if(u.origin!=='https://hot.local'||!(/^(?:\/|\/map|\/owner|\/suggestion|\/naver-search|\/app\/(?:report-login|entry|report)|\/place\/[-a-zA-Z0-9_]{1,100}|\/p\/(?=[a-z0-9-]{1,80}$)[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(u.pathname)))return '/';
 for(const k of [...u.searchParams.keys()])if(!(u.pathname==='/app/report-login'?['channel','role','provider','mode','favoriteStoreId']:['q','taste','spice','budget','menu']).includes(k))u.searchParams.delete(k);
 if(u.hash&&!/^#[a-zA-Z0-9_-]{1,80}$/.test(u.hash))u.hash='';
 const path=u.pathname==='/map'?'/':u.pathname;
 if(path==='/'&&['#report','#owner','#photo-credits','#discover'].includes(u.hash))return '/suggestion'+u.search+u.hash;
 if(path==='/'&&u.searchParams.has('menu'))return '/suggestion'+u.search+u.hash;
 return path+u.search+u.hash;}catch{return '/'}
}
/** Owner web navigation only. The dashboard API still verifies every store and link. */
export function ownerReturnPath(raw: unknown): string | null {
 if(typeof raw!=='string'||raw!==raw.trim())return null;
 if(/^\/owner(?:\/dashboard(?:\/[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12})?|\/subscribe)?$/.test(raw))return raw;
 if(/^\/owner\/signup(?:\?sourceStore=[A-Za-z0-9_-]{1,120})?$/.test(raw))return raw;
 return null;
}
export type OfficialStatus={linked:boolean;open:string;menu:string;crowding:string;seating:string;checkedAt:string|null;source:string;fresh:boolean;url:string|null;validUntil:string|null};
export function resolveOfficialStatus(raw:unknown,placeId:string,menuId:string,now=Date.now()):OfficialStatus {
 const unknown:OfficialStatus={linked:false,open:'확인 필요',menu:'확인 필요',crowding:'확인 필요',seating:'확인 필요',checkedAt:null,source:'NOWGO 매장 연결 준비 중',fresh:false,url:null,validUntil:null};
 if(!raw||typeof raw!=='object')return unknown;
 const d=raw as Record<string,unknown>,url=nowgoUrl(d.minihome_url);
 if(d.hot_place_id!==placeId||typeof d.place_id!=='string'||!d.place_id||!url||!/^\/p\/[^/]+\/?$/.test(url.pathname))return unknown;
 const out={...unknown,linked:true,url:url.toString(),source:'NOWGO · 최신 점주 확인 필요'};
 const checked=Date.parse(String(d.observed_at)),expires=Date.parse(String(d.expires_at));
 if(d.owner_verified!==true||d.source!=='owner'||!Number.isFinite(checked)||!Number.isFinite(expires)||checked>now||expires<=now||expires<=checked||now-checked>86400000||expires-checked>86400000)return out;
 const statuses:Record<string,string>={OPEN:'영업 중',BUSY:'영업 중 · 혼잡',TEMPORARY_CLOSED:'임시 휴무',SOLD_OUT:'재료 소진 마감',BREAK_TIME:'브레이크 타임',CLOSED:'영업 종료',PERMANENTLY_CLOSED:'폐업',open:'영업 중',busy:'영업 중 · 혼잡',temporary_closed:'임시 휴무',sold_out:'재료 소진 마감',ingredients_soldout:'재료 소진 마감',break_time:'브레이크 타임',closed_for_day:'영업 종료',regular_closed:'정기휴무',permanently_closed:'폐업'};
 const crowding:Record<string,string>={QUIET:'여유',NORMAL:'보통',BUSY:'혼잡',VERY_BUSY:'매우 혼잡',available:'여유',full:'혼잡',relaxed:'여유',normal:'보통',busy:'혼잡',crowded:'매우 혼잡'};
 const seating:Record<string,string>={AVAILABLE:'여유 좌석',LIMITED:'좌석 거의 없음',FULL:'만석'};
 out.open=statuses[String(d.status)]||'확인 필요';out.checkedAt=new Date(checked).toISOString();out.source='NOWGO · 소유권 확인 점주';out.fresh=out.open!=='확인 필요';out.validUntil=new Date(expires).toISOString();
 out.crowding=crowding[String(d.crowding)]||'확인 필요';out.seating=seating[String(d.seating)]||'확인 필요';
 const m=d.menu as Record<string,unknown>|undefined;
 if(m&&m.hot_menu_id===menuId){const mc=Date.parse(String(m.observed_at)),me=Date.parse(String(m.expires_at));if(Number.isFinite(mc)&&Number.isFinite(me)&&mc<=now&&me>now&&me>mc&&me-mc<=86400000&&now-mc<=86400000){out.menu=m.status==='SOLD_OUT'?'품절':m.status==='AVAILABLE'?'주문 가능':'확인 필요';out.validUntil=new Date(Math.min(expires,me)).toISOString()}}
 return out;
}

export const APP_RETURN_COOKIE='nowgo-app-oauth-return';
export function appLoginReturn(value:unknown):string|null {const path=returnPath(value);return path.startsWith('/app/report-login?')||path==='/app/entry'?path:null}
export function readAppReturnCookie(cookies:string):string|null {try{const value=cookies.split(';').map(v=>v.trim()).find(v=>v.startsWith(APP_RETURN_COOKIE+'='));return value?appLoginReturn(decodeURIComponent(value.slice(APP_RETURN_COOKIE.length+1))):null}catch{return null}}
