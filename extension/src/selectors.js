// Everything deai knows about LinkedIn's page structure lives here.
// LinkedIn changes its HTML a few times a year. When deai stops hiding posts,
// this is the file to fix: open LinkedIn, right-click a post > Inspect, and
// find what wraps one whole post and what wraps its text.
// Add the new selector at the TOP of a list and keep the old ones as fallbacks.

var DEAI_SELECTORS = {
  // One whole post in the feed.
  post: [
    "[data-view-name='feed-full-update']",
    "div.feed-shared-update-v2",
    "[data-urn^='urn:li:activity']",
    "[data-id^='urn:li:activity']",
    "[data-urn^='urn:li:aggregate']"
  ],

  // Used only when none of the above match anything on the page.
  postFallback: [
    "main [role='article']",
    "main article",
    "[data-urn*='activity']",
    "[data-id*='activity']"
  ],

  // The text the author wrote, plus titles of shared articles and reshared posts.
  text: [
    "[data-view-name='feed-commentary']",
    ".update-components-text",
    ".feed-shared-inline-show-more-text",
    ".feed-shared-update-v2__description",
    ".update-components-article__title",
    ".update-components-article__subtitle",
    ".feed-shared-article__title"
  ],

  // Used only when none of the text selectors match inside a post.
  textFallback: [
    "[dir='ltr']",
    "[dir='auto']",
    "span[aria-hidden='true']"
  ],

  // Author name (for "Never hide posts from…").
  author: [
    ".update-components-actor__title span[aria-hidden='true']",
    ".update-components-actor__title",
    ".update-components-actor__name",
    ".feed-shared-actor__name"
  ],

  // LinkedIn's "CR" Content Credentials label on images and videos (C2PA).
  // Best guess: please send a fix if you see one that isn't caught.
  contentCredentials: [
    "[aria-label*='Content Credentials' i]",
    "[aria-label*='content credential' i]",
    "[data-test-id*='content-credentials' i]",
    "[class*='content-credentials' i]",
    "img[alt*='Content Credentials' i]"
  ]
};

if (typeof module !== "undefined") module.exports = DEAI_SELECTORS;
