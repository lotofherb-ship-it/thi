#!/usr/bin/env node
/**
 * Create / update Sanity singleton `linkInBio` for /links/.
 *
 * Usage (from thi-astro):
 *   SANITY_API_WRITE_TOKEN=… node scripts/seed-link-in-bio.mjs --dry-run
 *   SANITY_API_WRITE_TOKEN=… node scripts/seed-link-in-bio.mjs --apply
 *
 * Newest cards: 8 most recently published posts (Social reorders/edits in Studio).
 * Popular: fixed money-page slugs when found.
 */
import { createClient } from '@sanity/client';

const PROJECT_ID = process.env.PUBLIC_SANITY_PROJECT_ID || 'e6out5at';
const DATASET = process.env.PUBLIC_SANITY_DATASET || 'production';
const TOKEN = process.env.SANITY_API_WRITE_TOKEN;
const apply = process.argv.includes('--apply');
const dryRunFlag = process.argv.includes('--dry-run');
const dryRun = !apply || dryRunFlag;

if (!TOKEN) {
  console.error('Missing SANITY_API_WRITE_TOKEN');
  process.exit(1);
}
if (!apply && !dryRunFlag) {
  console.error('Pass --dry-run (preview) or --apply (write). Refusing bare invoke.');
  process.exit(1);
}

const client = createClient({
  projectId: PROJECT_ID,
  dataset: DATASET,
  apiVersion: '2024-01-01',
  token: TOKEN,
  useCdn: false,
});

const POPULAR_SLUGS = [
  'beste-magnesium-bisglycinaat',
  'beste-ashwagandha-kopen',
  'beste-elektrolyten-poeder',
  'plnkt-review',
];

const recent = await client.fetch(
  `*[_type=="post" && defined(slug.current)] | order(publishedAt desc) [0..7]{ _id, title, "slug": slug.current }`,
);

const popularDocs = await client.fetch(
  `*[_type=="post" && slug.current in $slugs]{ _id, title, "slug": slug.current }`,
  { slugs: POPULAR_SLUGS },
);

const popularBySlug = new Map(popularDocs.map(p => [p.slug, p]));

function cardRef(id) {
  return {
    _type: 'linkCard',
    _key: id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12),
    post: { _type: 'reference', _ref: id },
  };
}

const doc = {
  _id: 'linkInBio',
  _type: 'linkInBio',
  title: 'Link in bio',
  tagline: 'Alles uit onze posts, op één plek.',
  newestCards: recent.map(p => cardRef(p._id)),
  popularCards: POPULAR_SLUGS.map(slug => popularBySlug.get(slug))
    .filter(Boolean)
    .map(p => cardRef(p._id)),
  categories: [
    { _type: 'categoryButton', _key: 'training', label: 'Training', href: '/training/' },
    { _type: 'categoryButton', _key: 'voeding', label: 'Voeding', href: '/voeding/' },
    { _type: 'categoryButton', _key: 'supplementen', label: 'Supplementen', href: '/supplementen/' },
    { _type: 'categoryButton', _key: 'herstel', label: 'Herstel', href: '/gezondheid/' },
  ],
  affiliateNote:
    'Sommige links zijn affiliate links: wij krijgen een kleine vergoeding, jij betaalt niets extra.',
  socialLinks: {
    instagram: 'https://www.instagram.com/thehealthissue/',
    facebook: 'https://www.facebook.com/thehealthissueblog/',
    pinterest: 'https://www.pinterest.com/thehealthissue/',
  },
};

console.log(
  JSON.stringify(
    {
      dryRun,
      newest: recent.map(p => p.slug),
      popular: POPULAR_SLUGS.filter(s => popularBySlug.has(s)),
    },
    null,
    2,
  ),
);

if (dryRun) {
  console.log('Dry run — no write.');
  process.exit(0);
}

await client.createOrReplace(doc);
console.log('Upserted linkInBio singleton.');
