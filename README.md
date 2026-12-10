# LogicMonitor PS Toolkit — CDN distribution

Release 2.2.0. Repository: https://github.com/AUrhino/LogicMonitor_PS_Toolkit

## Before publishing

This is an administrative toolkit. Review every source file for customer-specific data,
internal intellectual property, credentials, and authorization to distribute it publicly.
The public repository and jsDelivr are not private storage. Never publish secrets.
Use a protected main branch, restricted release permissions, and reviewed changes.
Remote code runs in the context of the portal widget and may use the current user's
permissions. Test in a non-production portal first.

## Initial deployment

1. Extract this ZIP. Copy the contents into your existing local Git checkout (including
   the hidden `.github` directory). Review changes before committing. The README replaces
   the initial repository README.
2. Commit and push to main. Create the immutable tag `v2.2.0` on that exact commit and push
   it. Optionally publish a GitHub Release from that tag.
3. Check these URLs in your browser:
   - https://raw.githubusercontent.com/AUrhino/LogicMonitor_PS_Toolkit/main/manifest.json
   - https://cdn.jsdelivr.net/gh/AUrhino/LogicMonitor_PS_Toolkit@v2.2.0/src/LogicMonitor_PS_Toolkit.js
   - https://cdn.jsdelivr.net/gh/AUrhino/LogicMonitor_PS_Toolkit@v2.2.0/src/LogicMonitor_PS_Toolkit.css
4. Import `dashboards/LogicMonitor_PS_Toolkit_CDN.json` as a dashboard (not group).
   Alternatively import `LogicMonitor_PS_Toolkit_CDN_with_Monitoring.json` to include
   the seven original native monitoring widgets. Do not import both unless desired.
5. Open the dashboard. Confirm the Overview, version, all category tabs, command index,
   and token values. Exercise read-only commands first. Review target group IDs before
   using any write operation. Test permissions, CSV exports and write previews separately.

Example commands from an existing Git checkout, after copying and reviewing the files:

```sh
git add src dashboards scripts .github manifest.json README.md CHANGELOG.md
git commit -m "Add CDN toolkit v2.2.0"
git push origin main
git tag -a v2.2.0 -m "PS Toolkit v2.2.0"
git push origin v2.2.0
```

## Subsequent releases

Edit the bundle and CSS, update the `VERSION` constant at the top of the bundle,
and update the changelog. Prepare a new release commit (for example v2.3.0).
Do not move or reuse old tags. Publish the new tag, verify both exact CDN URLs, then
update `manifest.json` on main to the new version and push. For a clean release,
perform this in a release branch and merge the manifest promotion only after testing.
The manifest channel must be `stable`. The loader uses fixed asset paths, not
arbitrary URLs supplied by the manifest. `releaseDate` is informational.
Run `node scripts/validate.mjs` after promoting the manifest.
Existing dashboards load the new release on the next widget initialization/reload;
there is no hot replacement of a running command. Raw GitHub caching may delay visibility.
Exact tagged CDN assets are cached permanently; never edit existing tags.

## Dashboard tokens

- PSAutoUpdate: true (false uses the original 2.2.0 baseline unless pinned).
- PSPinnedVersion: blank; set to e.g. 2.2.0 to select a fixed version. Failed pins
  report an error rather than silently changing version.
- PSUpdateChannel: stable (only supported channel).
- All original tokens remain local and are captured by hidden spans in the loader.
  HTML token values are escaped before insertion. The header shows the loaded
  release, not the static `version` token.
- Keep existing group IDs and project status tokens customer-specific; review
  the export defaults before distribution.

## Fallback and rollback

Manifest failure or failure loading a newer unpinned release attempts the original
tag v2.2.0. This is a remote fallback, not an offline copy. If both hosts are blocked,
the widget shows an error. Initialization errors are not automatically retried.
To roll back the stable channel, point the manifest at a previous verified tag.
No dashboard reimport is needed for changes in the existing remote toolkit.
Changes to loader code, new dashboard tokens, or native widget definitions require
updating the dashboard itself.

## Troubleshooting

Check browser developer tools for Content Security Policy errors, manifest HTTP errors,
CDN failures and script errors. Both raw.githubusercontent.com and cdn.jsdelivr.net
must be reachable and permitted by the portal/browser. The LogicMonitor Text widget
must support the existing script behavior. No API credentials are sent to the manifest
host by the loader. This does not certify the original tool code or all external
dependencies. The earlier MIME-type import issue is not resolved by CDN hosting;
import the actual .json file, not the ZIP, and verify the browser upload content type.

## Validation scope

Local Node syntax, registration, JSON parsing, and the 41-entry command index were
checked. The latest source dashboard contains one text widget, including the
Overview; optional native monitoring widgets were recovered from the older export.
Original command initialization code and embedded tool styles were retained.
No live LogicMonitor import, browser navigation or authenticated API testing was
performed. The provided GitHub Actions workflow validates the package; it does not
automatically promote releases or modify your repository.
