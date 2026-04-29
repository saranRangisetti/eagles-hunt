-- Workday tenant/cluster/site triples are public knowledge (visible in any Workday career URL)
-- but they DO change. Some of these may not resolve on first crawl — that is fine; the
-- orchestrator catches per-company errors and skips. Fix specific rows later by editing them.
INSERT INTO public.companies (slug, name, ats_kind, ats_company_id, wd_tenant, wd_cluster, wd_site, website) VALUES
  ('apple-careers',     'Apple',          'workday', 'apple',         'apple',         'wd1',  'External',                  'https://apple.com'),
  ('nvidia-careers',    'NVIDIA',         'workday', 'nvidia',        'nvidia',        'wd5',  'NVIDIAExternalCareerSite',  'https://nvidia.com'),
  ('salesforce-careers','Salesforce',     'workday', 'salesforce',    'salesforce',    'wd12', 'External_Career_Site',      'https://salesforce.com'),
  ('cisco-careers',     'Cisco',          'workday', 'cisco',         'cisco',         'wd5',  'External',                  'https://cisco.com'),
  ('paypal-careers',    'PayPal',         'workday', 'paypal',        'paypal',        'wd1',  'jobs',                      'https://paypal.com'),
  ('att-careers',       'AT&T',           'workday', 'att',           'att',           'wd1',  'ATTExternal',               'https://att.com'),
  ('hp-careers',        'HP',             'workday', 'hp',            'hp',            'wd1',  'ExternalCareerSite',        'https://hp.com'),
  ('intuit-careers',    'Intuit',         'workday', 'intuit',        'intuit',        'wd5',  'usexperiencedhire',         'https://intuit.com'),
  ('verizon-careers',   'Verizon',        'workday', 'verizon',       'verizon',       'wd5',  'careers',                   'https://verizon.com'),
  ('cocacola-careers',  'Coca-Cola',      'workday', 'coca-cola',     'coca-cola',     'wd1',  'coca-colacareers',          'https://coca-colacompany.com')
ON CONFLICT (slug) DO NOTHING;
