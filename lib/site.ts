/**
 * Set when the site is built (see next.config.ts). Anything other than SITE_MODE=live is a
 * private preview: password on every page, no search engines, and a test notice on the forms.
 */
export const isLive = process.env.SITE_MODE === "live";
export const siteUrl = "https://everoralife.com";
