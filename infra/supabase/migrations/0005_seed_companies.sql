-- ============================================================================
-- Seed: 30 modern tech companies that publish public Greenhouse or Lever boards
-- These slugs map to https://boards-api.greenhouse.io/v1/boards/<slug>/jobs
-- and https://api.lever.co/v0/postings/<slug>
-- ============================================================================
INSERT INTO public.companies (slug, name, ats_kind, ats_company_id, website) VALUES
  -- Greenhouse-hosted
  ('anthropic',    'Anthropic',    'greenhouse', 'anthropic',    'https://anthropic.com'),
  ('stripe',       'Stripe',       'greenhouse', 'stripe',       'https://stripe.com'),
  ('airbnb',       'Airbnb',       'greenhouse', 'airbnb',       'https://airbnb.com'),
  ('pinterest',    'Pinterest',    'greenhouse', 'pinterest',    'https://pinterest.com'),
  ('asana',        'Asana',        'greenhouse', 'asana',        'https://asana.com'),
  ('coinbase',     'Coinbase',     'greenhouse', 'coinbase',     'https://coinbase.com'),
  ('robinhood',    'Robinhood',    'greenhouse', 'robinhood',    'https://robinhood.com'),
  ('discord',      'Discord',      'greenhouse', 'discord',      'https://discord.com'),
  ('cloudflare',   'Cloudflare',   'greenhouse', 'cloudflare',   'https://cloudflare.com'),
  ('reddit',       'Reddit',       'greenhouse', 'reddit',       'https://reddit.com'),
  ('roblox',       'Roblox',       'greenhouse', 'roblox',       'https://roblox.com'),
  ('shopify',      'Shopify',      'greenhouse', 'shopify',      'https://shopify.com'),
  ('snowflake',    'Snowflake',    'greenhouse', 'snowflake',    'https://snowflake.com'),
  ('twilio',       'Twilio',       'greenhouse', 'twilio',       'https://twilio.com'),
  ('atlassian',    'Atlassian',    'greenhouse', 'atlassian',    'https://atlassian.com'),
  -- Lever-hosted
  ('netflix',      'Netflix',      'lever',      'netflix',      'https://netflix.com'),
  ('spotify',      'Spotify',      'lever',      'spotify',      'https://spotify.com'),
  ('figma',        'Figma',        'lever',      'figma',        'https://figma.com'),
  ('vercel',       'Vercel',       'lever',      'vercel',       'https://vercel.com'),
  ('linear',       'Linear',       'lever',      'linear',       'https://linear.app'),
  ('notion',       'Notion',       'lever',      'notion',       'https://notion.so'),
  ('plaid',        'Plaid',        'lever',      'plaid',        'https://plaid.com'),
  ('vimeo',        'Vimeo',        'lever',      'vimeo',        'https://vimeo.com'),
  ('squareup',     'Block (Square)','lever',     'squareup',     'https://squareup.com'),
  ('netlify',      'Netlify',      'lever',      'netlify',      'https://netlify.com'),
  ('mongodb',      'MongoDB',      'lever',      'mongodb',      'https://mongodb.com'),
  ('hashicorp',    'HashiCorp',    'lever',      'hashicorp',    'https://hashicorp.com'),
  ('flexport',     'Flexport',     'lever',      'flexport',     'https://flexport.com'),
  ('replicate',    'Replicate',    'lever',      'replicate',    'https://replicate.com'),
  ('humaneai',     'Humane',       'lever',      'humane',       'https://humane.com')
ON CONFLICT (slug) DO NOTHING;
