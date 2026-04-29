-- Expanded Workday seed: well-known public companies. Cluster/site discovered by
-- scripts/discover-workday.ts and patched in afterward.
INSERT INTO public.companies (slug, name, ats_kind, ats_company_id, wd_tenant, wd_cluster, wd_site, website) VALUES
  -- Tech
  ('netflix-wd',         'Netflix',                 'workday', 'netflix',         'netflix',         NULL, NULL, 'https://netflix.com'),
  ('adobe-wd',           'Adobe',                   'workday', 'adobe',           'adobe',           NULL, NULL, 'https://adobe.com'),
  ('autodesk-wd',        'Autodesk',                'workday', 'autodesk',        'autodesk',        NULL, NULL, 'https://autodesk.com'),
  ('vmware-wd',          'VMware',                  'workday', 'vmware',          'vmware',          NULL, NULL, 'https://vmware.com'),
  ('servicenow-wd',      'ServiceNow',              'workday', 'servicenow',      'servicenow',      NULL, NULL, 'https://servicenow.com'),
  ('workday-wd',         'Workday',                 'workday', 'workday',         'workday',         NULL, NULL, 'https://workday.com'),
  ('twilio-wd',          'Twilio',                  'workday', 'twilio',          'twilio',          NULL, NULL, 'https://twilio.com'),
  ('zoom-wd',            'Zoom',                    'workday', 'zoom',            'zoom',            NULL, NULL, 'https://zoom.us'),
  ('docusign-wd',        'DocuSign',                'workday', 'docusign',        'docusign',        NULL, NULL, 'https://docusign.com'),
  ('atlassian-wd',       'Atlassian',               'workday', 'atlassian',       'atlassian',       NULL, NULL, 'https://atlassian.com'),

  -- Finance
  ('jpmorgan-wd',        'JPMorgan Chase',          'workday', 'jpmc',            'jpmc',            NULL, NULL, 'https://jpmorganchase.com'),
  ('capitalone-wd',      'Capital One',             'workday', 'capitalone',      'capitalone',      NULL, NULL, 'https://capitalone.com'),
  ('goldmansachs-wd',    'Goldman Sachs',           'workday', 'goldmansachs',    'goldmansachs',    NULL, NULL, 'https://goldmansachs.com'),
  ('citi-wd',            'Citigroup',               'workday', 'citi',            'citi',            NULL, NULL, 'https://citi.com'),
  ('wellsfargo-wd',      'Wells Fargo',             'workday', 'wellsfargo',      'wellsfargo',      NULL, NULL, 'https://wellsfargo.com'),
  ('blackrock-wd',       'BlackRock',               'workday', 'blackrock',       'blackrock',       NULL, NULL, 'https://blackrock.com'),
  ('americanexpress-wd', 'American Express',        'workday', 'aexp',            'aexp',            NULL, NULL, 'https://americanexpress.com'),

  -- Retail / consumer
  ('walmart-wd',         'Walmart',                 'workday', 'walmart',         'walmart',         NULL, NULL, 'https://walmart.com'),
  ('target-wd',          'Target',                  'workday', 'target',          'target',          NULL, NULL, 'https://target.com'),
  ('costco-wd',          'Costco',                  'workday', 'costco',          'costco',          NULL, NULL, 'https://costco.com'),
  ('home-depot-wd',      'The Home Depot',          'workday', 'homedepot',       'homedepot',       NULL, NULL, 'https://homedepot.com'),
  ('lowes-wd',           'Lowe''s',                 'workday', 'lowes',           'lowes',           NULL, NULL, 'https://lowes.com'),
  ('kroger-wd',          'Kroger',                  'workday', 'kroger',          'kroger',          NULL, NULL, 'https://kroger.com'),
  ('disney-wd',          'The Walt Disney Company', 'workday', 'disney',          'disney',          NULL, NULL, 'https://disney.com'),
  ('starbucks-wd',       'Starbucks',               'workday', 'starbucks',       'starbucks',       NULL, NULL, 'https://starbucks.com'),
  ('mcdonalds-wd',       'McDonald''s',             'workday', 'mcdonalds',       'mcdonalds',       NULL, NULL, 'https://mcdonalds.com'),

  -- Healthcare / pharma
  ('pfizer-wd',          'Pfizer',                  'workday', 'pfizer',          'pfizer',          NULL, NULL, 'https://pfizer.com'),
  ('merck-wd',           'Merck',                   'workday', 'merck',           'merck',           NULL, NULL, 'https://merck.com'),
  ('jnj-wd',             'Johnson & Johnson',       'workday', 'jnj',             'jnj',             NULL, NULL, 'https://jnj.com'),
  ('humana-wd',          'Humana',                  'workday', 'humana',          'humana',          NULL, NULL, 'https://humana.com'),
  ('cvs-wd',             'CVS Health',              'workday', 'cvshealth',       'cvshealth',       NULL, NULL, 'https://cvshealth.com'),
  ('moderna-wd',         'Moderna',                 'workday', 'moderna',         'moderna',         NULL, NULL, 'https://modernatx.com'),

  -- Industrial / energy / auto
  ('ge-wd',              'GE Aerospace',            'workday', 'ge',              'ge',              NULL, NULL, 'https://geaerospace.com'),
  ('honeywell-wd',       'Honeywell',               'workday', 'honeywell',       'honeywell',       NULL, NULL, 'https://honeywell.com'),
  ('lockheedmartin-wd',  'Lockheed Martin',         'workday', 'lmco',            'lmco',            NULL, NULL, 'https://lockheedmartin.com'),
  ('boeing-wd',          'Boeing',                  'workday', 'boeing',          'boeing',          NULL, NULL, 'https://boeing.com'),
  ('raytheon-wd',        'RTX (Raytheon)',          'workday', 'rtx',             'rtx',             NULL, NULL, 'https://rtx.com'),
  ('northropgrumman-wd', 'Northrop Grumman',        'workday', 'ngc',             'ngc',             NULL, NULL, 'https://northropgrumman.com'),
  ('chevron-wd',         'Chevron',                 'workday', 'chevron',         'chevron',         NULL, NULL, 'https://chevron.com'),
  ('exxonmobil-wd',      'ExxonMobil',              'workday', 'exxonmobil',      'exxonmobil',      NULL, NULL, 'https://exxonmobil.com'),
  ('shell-wd',           'Shell',                   'workday', 'shell',           'shell',           NULL, NULL, 'https://shell.com'),
  ('bp-wd',              'BP',                      'workday', 'bp',              'bp',              NULL, NULL, 'https://bp.com'),
  ('ford-wd',            'Ford',                    'workday', 'ford',            'ford',            NULL, NULL, 'https://ford.com'),
  ('gm-wd',              'General Motors',          'workday', 'gm',              'gm',              NULL, NULL, 'https://gm.com'),

  -- Logistics / telecom
  ('fedex-wd',           'FedEx',                   'workday', 'fedex',           'fedex',           NULL, NULL, 'https://fedex.com'),
  ('ups-wd',             'UPS',                     'workday', 'ups',             'ups',             NULL, NULL, 'https://ups.com'),
  ('tmobile-wd',         'T-Mobile',                'workday', 'tmobile',         'tmobile',         NULL, NULL, 'https://t-mobile.com'),
  ('comcast-wd',         'Comcast',                 'workday', 'comcast',         'comcast',         NULL, NULL, 'https://comcast.com'),

  -- Consumer goods
  ('pepsico-wd',         'PepsiCo',                 'workday', 'pepsico',         'pepsico',         NULL, NULL, 'https://pepsico.com'),
  ('nike-wd',            'Nike',                    'workday', 'nike',            'nike',            NULL, NULL, 'https://nike.com'),
  ('estee-wd',           'Estée Lauder',            'workday', 'estee',           'estee',           NULL, NULL, 'https://elcompanies.com'),
  ('clorox-wd',          'Clorox',                  'workday', 'clorox',          'clorox',          NULL, NULL, 'https://thecloroxcompany.com'),
  ('mondelez-wd',        'Mondelez',                'workday', 'mondelez',        'mondelez',        NULL, NULL, 'https://mondelezinternational.com'),

  -- Travel / hospitality
  ('delta-wd',           'Delta Air Lines',         'workday', 'delta',           'delta',           NULL, NULL, 'https://delta.com'),
  ('united-wd',          'United Airlines',         'workday', 'united',          'united',          NULL, NULL, 'https://united.com'),
  ('marriott-wd',        'Marriott',                'workday', 'marriott',        'marriott',        NULL, NULL, 'https://marriott.com'),
  ('hilton-wd',          'Hilton',                  'workday', 'hilton',          'hilton',          NULL, NULL, 'https://hilton.com'),

  -- Misc
  ('accenture-wd',       'Accenture',               'workday', 'accenture',       'accenture',       NULL, NULL, 'https://accenture.com'),
  ('deloitte-wd',        'Deloitte',                'workday', 'deloitte',        'deloitte',        NULL, NULL, 'https://deloitte.com'),
  ('pwc-wd',             'PwC',                     'workday', 'pwc',             'pwc',             NULL, NULL, 'https://pwc.com'),
  ('kpmg-wd',            'KPMG',                    'workday', 'kpmg',            'kpmg',            NULL, NULL, 'https://kpmg.com'),
  ('thomsonreuters-wd',  'Thomson Reuters',         'workday', 'thomsonreuters',  'thomsonreuters',  NULL, NULL, 'https://thomsonreuters.com'),
  ('brookfield-wd',      'Brookfield',              'workday', 'brookfield',      'brookfield',      NULL, NULL, 'https://brookfield.com')
ON CONFLICT (slug) DO NOTHING;
