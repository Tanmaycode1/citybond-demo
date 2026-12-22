# Portal verification — 22 December 2026

Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, then `npm run test:portal`. The browser runner uses the production build with generated local credentials and a disposable store; it does not modify production content. Chromium must be installed (`npx playwright install chromium`).

Latest local result: **161 unit tests passed; 25 browser scenarios passed; build and type checking passed.** Lint completed with no errors and four pre-existing unused-code warnings.

## Reported defects and regression coverage

| ID | Fix | Verification |
| --- | --- | --- |
| B01 | Saves track the edit version. Newer edits remain unsaved, and an in-flight save cannot silently publish an older draft as the latest edit. | Browser tests delay both Save draft and Publish changes, edit again, verify the unsaved warning, then publish and reload the newer value. |
| B02 | New web-story slides have structured text, image, alt and link fields. | Create the first slide, upload an image, save, preview privately and publish its dynamic URL. |
| B03 | New categories and tags have name and slug fields. | Add both through the editor and verify the saved story. Unit validation also covers empty lists. |
| B04 | Four Metacity pictures and two Visualizer comparison pictures read editable content. | Browser uploads/publishes replacements. Unit tests replace image addresses throughout the content and verify every initial image rendered across 176 main content routes. |
| B05 | Metacity sections, specifications, contact links, journal labels, thickness/result labels, resource requests and sitemap labels read content fields. | Rendering tests verify owner edits; browser checks publish a Metacity heading and journal introduction. AMP story link wording also follows the shared setting. |
| B06 | Homepage design exposes the actual opening role photos, with an explanation of where they appear. | Upload through Homepage design and verify the published opening photo; preview, history and restoration also pass. |
| B07 | New resources use a clean template without imported-source locks. | Edit the slug, upload/download a PDF, publish, remove and verify the route is gone. |
| B08 | Enquiries are filtered before pagination; counts and pages reflect matching records. | Seed 51 records with an older career lead, filter from page 2, verify the lead on filtered page 1 and a truthful empty state. Unit coverage includes 101 records. |
| B09 | Journal page-size settings survive validation; pagination no longer borrows duplicate posts to fill a grid row. | Save/reload 8, verify 8 visible cards. Unit tests cover 1, 2, 8, 9 and 24 without duplicate posts. |

Existing browser coverage also exercises article creation, contact/dealer/sample/career forms, private CV attachments, input validation and network retry, product-finder submissions, all six customer journeys, product category links and mobile/reduced-motion layouts. Legacy test selectors were updated to the current interface.

## Scope and evidence

The suite records every browser scenario as video and writes an HTML report to `test-results/portal/` by default. Set `QA_OUTPUT` to save evidence elsewhere. Credentials, uploads, test content and recordings are excluded from Git.

The content migration preserves existing owner images and imported profile wording; a regression test verifies it is idempotent. The image-binding test covers initial render output, including the six reported fixed sources. Visitor-uploaded visualizer photos and generated results are runtime data rather than editorial content.

These checks use isolated local storage. They do not prove production Vercel Blob availability, email delivery (not configured), or a fresh paid visualizer inference. Those integrations require separate deployment checks.
