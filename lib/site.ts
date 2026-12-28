/**
 * Set when the site is built (see next.config.ts). Anything other than SITE_MODE=live is a
 * test site: open to anyone with the link, but hidden from search engines, with a test notice on the forms.
 */
export const isLive = process.env.SITE_MODE === "live";
export const siteUrl = "https://everoralife.com";
