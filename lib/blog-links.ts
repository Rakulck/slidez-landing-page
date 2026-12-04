/**
 * Single download link used by every blog article (inline links and CTA buttons).
 *
 * Blog pages must import this constant instead of hard-coding a download URL, so
 * the destination can be changed in one place. New articles generated with
 * `generate-blog.js` pick it up automatically.
 *
 * Not used by the site header/footer or marketing pages, which keep their own links.
 * Internal website links in blog posts (e.g. https://www.slidez.social/...) stay direct.
 */
export const BLOG_DOWNLOAD_URL = "https://linkly.link/3I3Bc";
