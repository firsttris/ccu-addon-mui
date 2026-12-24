import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import de from '../../messages/de.json';
import enText from '../../messages/en.json?raw';
import deText from '../../messages/de.json?raw';
import indexHtml from '../../index.html?raw';

// Paraglide falls back to English for a text missing in German; this makes
// a missing translation fail instead.
describe('messages', () => {
  it('has the same texts in every language', () => {
    const keys = (messages: Record<string, string>) =>
      Object.keys(messages)
        .filter((k) => k !== '$schema')
        .sort();
    expect(keys(de)).toEqual(keys(en));
  });

  it('has no empty texts', () => {
    for (const messages of [en, de] as Record<string, string>[]) {
      for (const [key, text] of Object.entries(messages)) {
        expect(text.trim(), key).not.toBe('');
      }
    }
  });

  // A key given twice is no JSON error: the second text silently wins
  it('has every key once', () => {
    for (const [lang, text] of Object.entries({ de: deText, en: enText })) {
      const keys = [...text.matchAll(/^\s*"([^"]+)":/gm)].map((match) => match[1]);
      expect(
        keys.filter((key, i) => keys.indexOf(key) !== i),
        lang,
      ).toEqual([]);
    }
  });

  // "Prüfen Sie", "für Ihre Geräte": the app says "du". A "Sie" or "Ihre"
  // that starts a sentence may mean "they" or "their".
  const formalAddress = /[a-zäöüß,] (Sie|Ihr(e[mnrs]?)?)\b|\b(Ihnen|Ihren|Ihrem)\b/;

  it('recognizes the formal address', () => {
    expect('Prüfen Sie die Verbindung.').toMatch(formalAddress);
    expect('Neue Firmware für Ihre Geräte').toMatch(formalAddress);
    expect('Die Gruppe löschen? Ihre Mitglieder bleiben.').not.toMatch(formalAddress);
  });

  it('addresses the user informally in German', () => {
    const formal = Object.entries(de).filter(([, text]) => formalAddress.test(String(text)));
    expect(formal).toEqual([]);
  });

  // The page's own text for when the app's scripts don't load
  it('addresses the user informally in index.html', () => {
    expect(indexHtml.split('\n').filter((line) => formalAddress.test(line))).toEqual([]);
  });
});
