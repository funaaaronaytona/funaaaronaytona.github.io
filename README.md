# Aaron A. Funa – Academic Portfolio

## Safe editing

Use [Manage your website](https://funaaaronaytona.github.io/manage.html) to prepare articles and upload photos. Every article has its own page. Keep the GitHub Pages source set to **GitHub Actions**. The root index.html is input for the generator and is unsuitable for direct publishing.

For code changes, create a new branch from main named `preview/my-change`. Commit edits there and check the build under Actions. Open a pull request into main, review the changes, and merge when ready. Code on a preview branch is not deployed. A direct commit to main can still publish if checks pass. The checks cannot judge aesthetics or the accuracy of new content.

If a change looks wrong, revert the relevant pull request or restore the affected source files from a known working commit on a fresh preview branch. Review the diff so newer articles and photos are preserved. See [project instructions](AGENTS.md) for the recovery point and tests.

## Daily research metrics
- The GitHub Actions workflow runs daily at 08:23 Philippine time (00:23 UTC), on demand, and on pushes to main.
- ORCID 0000-0002-6648-8825 is queried through the anonymous public ORCID API. It counts public work groups and unique review summary put-codes. A grouped reviewed-publication/grant count is refreshed only when the response supplies nested reviewed-item groups; otherwise the latest verified date and count are retained.
- Google Scholar profile p3hOH8gAAAAJ has an accurate dated baseline. Its direct profile link is available to visitors. Google Scholar does not provide an official public metrics API. To automate exact Scholar metrics, create a free SerpApi account and store its API key in Settings > Secrets and variables > Actions as repository secret SERPAPI_KEY. No credentials belong in the repository or the website.
- The workflow retains the last verified source values on temporary failures, retrieving the previously deployed metrics.json when available. The site displays separate source dates. The public artifact includes index.html, metrics.json, robots.txt and sitemap.xml. No reviews' confidential content is requested or published.
- The public version is deployed using GitHub Pages' custom Actions workflow. If scheduled workflows are disabled after inactivity, re-enable them in the repository Actions tab.

## Initial verified data (2026-12-20)
Google Scholar: 56 listed works, 1,035 citations, h-index 17, i10-index 21.
ORCID: 38 listed works, 19 review records, 13 reviewed publications/grants.

## Publish
In repository Settings > Pages choose GitHub Actions as source. Select Actions > Publish academic website and refresh metrics > Run workflow. Check that build and deploy succeed.
Live URL: https://funaaaronaytona.github.io/

Run local validation: node scripts/refresh-metrics.mjs --test
Build without network access: node scripts/refresh-metrics.mjs --offline
The sitemap and robots file are configured for the public URL; Google Search Console ownership and indexing are separate.

This website contains selected publications and public professional information, not a complete CV. Confirm formal degree wording and award names before treating it as an official CV.

## Troubleshooting a deployment
After adding or updating `SERPAPI_KEY`, start a fresh workflow run using **Run workflow** rather than rerunning an old build. An older run may contain a duplicate Pages artifact. The build log should show `Google Scholar metrics refreshed` and `ORCID public work and review totals refreshed`.
