'use client';
import { useEffect, useState } from 'react';
export default function PoweredByNowgo({ slug, variant }: { slug?: string | null; variant?: 'hot' | 'sweet' | 'rich' }) {
  const [eligibleSlug, setEligibleSlug] = useState<string | null>(null);
  useEffect(() => {
    if (!slug) return;
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch(`https://nowgo.space/api/public/branding/${encodeURIComponent(slug)}`, { cache: 'no-store', credentials: 'omit' });
        const data = response.ok ? await response.json() : null;
        if (active) setEligibleSlug(data?.visible === true ? slug : null);
      } catch { if (active) setEligibleSlug(null); }
    };
    void refresh();
    const timer = setInterval(() => { if (!document.hidden) void refresh(); }, 60_000);
    return () => { active = false; clearInterval(timer); };
  }, [slug]);
  if (!slug || eligibleSlug !== slug) return null;
  const source = variant || (typeof location !== 'undefined' && /^(hot|sweet|rich)\./.exec(location.hostname)?.[1]) || 'hot';
  const href = `https://nowgo.space/owner/signup?utm_source=${source}&utm_medium=powered_by&utm_campaign=store_status`;
  return <aside aria-label="나우고로 매장 상태 알리기" style={{ textAlign: 'center', padding: '12px 0' }}>
    <a href={href} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, fontWeight: 700 }}>Powered by 나우고 ↗</a>
    <p>우리 가게의 영업·품절 소식도 방문 전에 알려주세요.</p>
    <a href={href} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44 }}>무료로 우리 매장 시작하기 →</a>
  </aside>;
}
