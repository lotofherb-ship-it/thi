import { defineArrayMember, defineField, defineType } from 'sanity';

const linkCard = defineArrayMember({
  name: 'linkCard',
  title: 'Card',
  type: 'object',
  fields: [
    defineField({
      name: 'post',
      title: 'Artikel',
      type: 'reference',
      to: [{ type: 'post' }],
      description:
        'Kies het artikel. Titel, afbeelding en link worden automatisch gevuld. Klaar in onder 2 minuten.',
    }),
    defineField({
      name: 'shortTitle',
      title: 'Korte titel (optioneel)',
      type: 'string',
      description: 'Kortere card-titel. Leeg = artikel-titel (ingekort). Geen em dashes.',
      validation: Rule => Rule.max(80),
    }),
    defineField({
      name: 'image',
      title: 'Afbeelding (optioneel)',
      type: 'image',
      options: { hotspot: true },
      description: 'Override. Leeg = hero van het artikel.',
    }),
    defineField({
      name: 'href',
      title: 'Handmatige URL (alleen zonder artikel)',
      type: 'url',
      description: 'Alleen gebruiken als er geen artikel-referentie is. Absoluut of pad op thehealthissue.nl.',
      validation: Rule =>
        Rule.uri({ allowRelative: true, scheme: ['http', 'https'] }),
    }),
  ],
  preview: {
    select: {
      shortTitle: 'shortTitle',
      postTitle: 'post.title',
      href: 'href',
      media: 'image',
      postImage: 'post.heroImage',
    },
    prepare({ shortTitle, postTitle, href, media, postImage }) {
      const title = shortTitle || postTitle || href || 'Card zonder titel';
      return {
        title,
        subtitle: postTitle && shortTitle ? postTitle : href || 'Artikel-link',
        media: media || postImage,
      };
    },
  },
  validation: Rule =>
    Rule.custom(card => {
      if (!card) return true;
      const c = card as { post?: { _ref?: string }; href?: string };
      if (!c.post?._ref && !c.href) {
        return 'Kies een artikel of vul een handmatige URL in.';
      }
      return true;
    }),
});

export const linkInBio = defineType({
  name: 'linkInBio',
  title: 'Link in bio',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Interne titel',
      type: 'string',
      initialValue: 'Link in bio',
      hidden: true,
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline onder logo',
      type: 'string',
      initialValue: 'Alles uit onze posts, op één plek.',
      validation: Rule => Rule.required().max(120),
    }),
    defineField({
      name: 'newestCards',
      title: 'Nieuw uit onze posts',
      type: 'array',
      description:
        '6 tot 8 cards, nieuwste bovenaan. Social: nieuw artikel gepost? Voeg hier een card toe met artikel-referentie.',
      of: [linkCard],
      validation: Rule => Rule.max(8),
    }),
    defineField({
      name: 'categories',
      title: 'Categorie-knoppen',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'categoryButton',
          fields: [
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              validation: Rule => Rule.required(),
            }),
            defineField({
              name: 'href',
              title: 'Pad',
              type: 'string',
              description: 'Bijv. /training/ of /gezondheid/ (Herstel).',
              validation: Rule => Rule.required(),
            }),
          ],
          preview: {
            select: { title: 'label', subtitle: 'href' },
          },
        }),
      ],
      initialValue: [
        { _type: 'categoryButton', label: 'Training', href: '/training/' },
        { _type: 'categoryButton', label: 'Voeding', href: '/voeding/' },
        { _type: 'categoryButton', label: 'Supplementen', href: '/supplementen/' },
        { _type: 'categoryButton', label: 'Herstel', href: '/gezondheid/' },
      ],
      validation: Rule => Rule.max(6),
    }),
    defineField({
      name: 'popularCards',
      title: 'Populair',
      type: 'array',
      description: '3 tot 4 vaste top-artikelen.',
      of: [linkCard],
      validation: Rule => Rule.max(4),
    }),
    defineField({
      name: 'affiliateNote',
      title: 'Affiliate-regel (footer)',
      type: 'text',
      rows: 2,
      initialValue:
        'Sommige links zijn affiliate links: wij krijgen een kleine vergoeding, jij betaalt niets extra.',
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social links',
      type: 'object',
      fields: [
        defineField({
          name: 'instagram',
          title: 'Instagram URL',
          type: 'url',
          initialValue: 'https://www.instagram.com/thehealthissue/',
        }),
        defineField({
          name: 'facebook',
          title: 'Facebook URL',
          type: 'url',
          initialValue: 'https://www.facebook.com/thehealthissueblog/',
        }),
        defineField({
          name: 'pinterest',
          title: 'Pinterest URL',
          type: 'url',
          initialValue: 'https://www.pinterest.com/thehealthissue/',
        }),
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Link in bio (/links/)' };
    },
  },
});
