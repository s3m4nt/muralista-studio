-- Photograph for the Prescott River Walk job.
--
-- Keyed on the slug. An earlier version of this matched on the name, which
-- is fragile in a different way than it looks: it depends on the job already
-- existing when the migration runs, and says nothing when it does not.

update projects
   set photo_path   = '/prescott-river-walk.webp',
       photo_alt    = 'A still lake at Prescott, ringed by cottonwoods turning yellow, with granite boulders along the far bank and the trees mirrored in the water under a clear blue sky.',
       photo_credit = 'Source unverified. Placeholder from a web search, December 2026. Replace before any public use.'
 where slug = 'prescott-river-walk';

-- Verify: one row, with the path set.
select name, slug, photo_path from projects where slug = 'prescott-river-walk';
