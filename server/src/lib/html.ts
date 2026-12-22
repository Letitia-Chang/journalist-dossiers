import * as cheerio from 'cheerio';

// A lone UTF-16 surrogate: a high one not followed by a low one, or a low one not preceded by a high one.
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

/** Replace lone surrogates with U+FFFD, as a browser's decoder would. */
export function wellFormed(text: string): string {
  return text.replace(LONE_SURROGATE, '\uFFFD');
}

/**
 * Parse HTML from a third-party page. The input is made well-formed first: parse5 before 8.1.1 throws on
 * two consecutive low surrogates (GHSA-wp8c-jm64-5g84), and cheerio 1.2.0 still ships parse5 7.
 */
export function loadHtml(html: string, options?: cheerio.CheerioOptions): cheerio.CheerioAPI {
  return cheerio.load(wellFormed(html), options);
}
