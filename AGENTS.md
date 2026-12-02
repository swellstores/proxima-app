# Working on Proxima

Proxima, a Swell storefront app built with Astro and React that runs Shopify-style Liquid themes on Swell. The storefront is in frontend/; see README.md for the layout and local development.

## Releases

Swell's deploy server releases this app from master on GitHub. Pushing to master is the release.

- Never run `swell app push`, `swell app version` or `swell app release` for this app yourself. The deploy server runs them after every push to master.
- Write release notes in `RELEASE_NOTES.md` at the root of this repo, in the same merge as the change. Say what changed for merchants, in plain words. Add your lines to what's already there; don't replace another change's notes.
- The first line is the version's short description. The whole file becomes the release notes on the App Store or Theme Store page. For example:

  ```
  A cart drawer that shows the total while it updates.

  - **Cart drawer.** Items appear in the cart at once, and only the total and Checkout show they're loading.
  ```

- The deploy server makes a new version only when `RELEASE_NOTES.md` has notes. It uses them, then empties the file in that version's commit. A merge that changes nothing merchants see (comments, tests, internal docs) leaves the file empty and makes no new version.
- The deploy server owns the version number. Don't change `version` in swell.json.

## Commits and merge requests

- Update to the latest master before you start, so your change goes on top without a merge.
- Name each commit and merge request for what it changes, e.g. "Cart drawer: show the total while it updates".
- No bookkeeping commits ("Merge the deploy's patch release", "app rebuilt", "bump version"). If a merge can't be avoided, its message names the change it brings in.
