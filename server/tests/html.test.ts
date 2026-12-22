import { describe, expect, it } from 'vitest';
import { loadHtml, wellFormed } from '../src/lib/html';

describe('loadHtml', () => {
  it('parses pages with lone surrogates instead of throwing', () => {
    const $ = loadHtml('<p>a\uDC00\uDC00b</p><a href="/staff">Staff</a>');
    expect($('p').text()).toBe('a\uFFFD\uFFFDb');
    expect($('a').attr('href')).toBe('/staff');
  });

  it('keeps valid surrogate pairs and ordinary text', () => {
    expect(wellFormed('emoji \uD83D\uDE00 ok')).toBe('emoji \uD83D\uDE00 ok');
    expect(wellFormed('\uD83D x \uDE00')).toBe('\uFFFD x \uFFFD');
    expect(wellFormed('plain')).toBe('plain');
  });

  it('still parses XML mode', () => {
    const $ = loadHtml('<opml><body><outline xmlUrl="https://e.example/rss"/></body></opml>', { xmlMode: true });
    expect($('outline').attr('xmlUrl')).toBe('https://e.example/rss');
  });
});
