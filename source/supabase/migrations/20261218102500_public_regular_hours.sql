create or replace function public.ng_map_public_regular_hours(p_store uuid)
returns jsonb language sql stable security definer set search_path='' as $$
select s.default_hours from public.stores s join public.owners a on a.id=s.owner_id and a.status='active'
where s.id=p_store and s.archived_at is null and s.trust_disabled_at is null
and s.owner_penalty_points<30 and s.publication_state in ('PUBLISHED','NOINDEX');
$$;
revoke all on function public.ng_map_public_regular_hours(uuid) from public;
grant execute on function public.ng_map_public_regular_hours(uuid) to anon,authenticated,service_role;
