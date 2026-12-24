import { expect, test } from './helpers/coverageTest';
import { installWebSocketMock } from './helpers/websocketMock';

test.beforeEach(({ page }) => installWebSocketMock(page));

// A page's script that no longer loads, e.g. after an update of the add-on
test('sagt in der Sprache der App, wenn eine Seite nicht lädt, und lädt sie neu', async ({ page }) => {
  const script = '**/src/views/Rooms.tsx*';
  await page.route(script, (route) => route.abort());
  await page.goto('/rooms');
  const problem = page.getByRole('alert');
  await expect(problem).toContainText(/Diese Seite lässt sich nicht anzeigen|This page can't be shown/);
  await expect(page.getByText('Something went wrong')).toHaveCount(0);

  await page.unroute(script);
  await problem.getByRole('button', { name: /Neu laden|Reload/ }).click();
  await expect(page.getByRole('main').getByText('Wohnzimmer').first()).toBeVisible();
  await expect(problem).toHaveCount(0);
});

test('führt von einer unbekannten Adresse zur Startseite', async ({ page }) => {
  await page.goto('/gibt-es-nicht');
  const problem = page.getByRole('alert');
  await expect(problem).toContainText(/Diese Seite gibt es nicht|This page doesn't exist/);
  await problem.getByRole('link', { name: /Zur Startseite|To the start page/ }).click();
  await expect(page).toHaveURL(/\/room\/1$/);
});
