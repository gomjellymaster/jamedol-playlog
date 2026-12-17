-- Remove only the 10 sample review rows and 7 sample moment rows requested by the owners.
-- Keep this migration after the original seed migration so fresh installs match production.
delete from public.game_reviews
where author_id is null
  and created_at in ('2026-08-15T00:00:00Z'::timestamptz, '2026-08-18T00:00:00Z'::timestamptz, '2026-06-30T00:00:00Z'::timestamptz, '2026-07-30T00:00:00Z'::timestamptz)
  and (game_id, author_name) in (
    ('little-nightmares-2', '수진'), ('little-nightmares-2', '언니'),
    ('little-nightmares-1', '수진'), ('little-nightmares-1', '언니'),
    ('reanimal', '수진'), ('reanimal', '언니'),
    ('limbo', '수진'), ('limbo', '언니'),
    ('inside', '수진'), ('inside', '언니')
  );

delete from public.game_moments
where id in ('ln2-m1', 'ln2-m2', 'ln1-m1', 'ln1-m2', 'ac-m1', 'oc2-m1', 'inside-m1');
