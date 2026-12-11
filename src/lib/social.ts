/**
 * Canonical The Health Issue social profiles (site chrome + author trust).
 * Keep in sync with /links/ defaults and Organization sameAs.
 */
export const THI_SOCIAL = {
  instagram: 'https://www.instagram.com/thehealthissue/',
  facebook: 'https://www.facebook.com/thehealthissueblog/',
  pinterest: 'https://www.pinterest.com/thehealthissue/',
} as const;

export type ThiSocialKey = keyof typeof THI_SOCIAL;

export const THI_SOCIAL_LINKS: ReadonlyArray<{
  key: ThiSocialKey;
  label: string;
  href: string;
}> = [
  { key: 'instagram', label: 'Instagram', href: THI_SOCIAL.instagram },
  { key: 'facebook', label: 'Facebook', href: THI_SOCIAL.facebook },
  { key: 'pinterest', label: 'Pinterest', href: THI_SOCIAL.pinterest },
];
