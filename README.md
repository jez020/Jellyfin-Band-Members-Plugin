# Band Members for Jellyfin

Give a band its own lineup on its Jellyfin Web artist page. Show who sings, who plays each instrument, and how the lineup has changed. Click a linked member to open their Jellyfin person page, where cards link back to the bands they're part of.

## What problem does this solve?

Jellyfin's music artist editor doesn't reliably retain the People entries needed to describe a band. Band Members stores a separate lineup keyed to the artist's Jellyfin ID. You can use real people already in your library, create custom profiles, or mix both. A stage name can differ from the linked person's library name.

The plugin leaves music tags and native People metadata alone. Artists without a lineup get no extra section. Deleting and recreating an artist can change its ID, so you may need to recreate its lineup.

## Requirements

- Jellyfin Server 12.4.0 is the build target. Other versions are untested.
- An administrator account and Jellyfin Web served from the same origin as the server.
- [JavaScript Injector](https://github.com/n00bcodr/Jellyfin-JavaScript-Injector) for the artist and person page cards. The dashboard editor works independently. Native clients such as Infuse won't show these cards.

## Install from a GitHub manifest

### 1. Install the server plugin

1. Open the public GitHub repository's **Releases → Latest** page. Check that it includes `manifest.json`, a Band Members ZIP and `BandMembers.js`. If you're publishing your own copy, follow [Publish a release](#publish-a-release) first.
2. In Jellyfin, open **Dashboard → Plugins → Repositories**. Click **+**, name the repository **Band Members**, and enter the URL below. Replace `OWNER` and `REPOSITORY` with the GitHub account and repository names. Keep `latest/download` so Jellyfin can discover updates.

   ```text
   https://github.com/jez020/Jellyfin-Band-Members-Plugin/releases/latest/download/manifest.json
   ```

3. Save, open **Plugins → Catalog**, and install **Band Members**. Restart Jellyfin, then reload the dashboard.
4. Check that **Band Members** appears in the dashboard menu. You can also open it from the installed plugins list.

### 2. Enable artist cards in Jellyfin Web

1. If JavaScript Injector is missing, add its [maintainer's manifest](https://raw.githubusercontent.com/n00bcodr/Jellyfin-JavaScript-Injector/main/manifest.json) as another repository. Install **JavaScript Injector** from the catalog and restart Jellyfin.
2. Review `BandMembers.js` from the same Band Members release before enabling it because it runs in signed-in browsers.
3. In JavaScript Injector's settings, enable **Allow external script URLs**. Open **Dashboard → JS Injector**, add a custom script named **Band Members**, and set its **Script URL** to `https://github.com/OWNER/REPOSITORY/releases/latest/download/BandMembers.js` (replace `OWNER/REPOSITORY` with the repository used above). Leave the code field empty and module mode off. Enable the script and require authentication.
4. Save and hard-refresh Jellyfin Web with **Command + Shift + R** on Mac or **Ctrl + Shift + R** on Windows and Linux.

The URL loads the latest published release's script whenever Jellyfin Web loads, so you do not need to paste it again for future releases. Keep only one Band Members script enabled.

## How to use

The plugin starts with no saved artists or bands. Add the first lineup by searching for an artist:

1. Open **Dashboard → Band Members**. Select a saved artist or search for an artist in your music library and select a result.
2. Choose **+ Add member**. For a linked profile, search **Link a Jellyfin person** and select a result. The linked name appears in that field. Change **Display name** afterward if you want a stage name. For a custom profile, enter a display name and leave the person field empty.
3. Enter a role or instrument, choose an accent color, and optionally enter membership dates such as `2018–2023`. Check **Former member** for past members.
4. Optionally supply an HTTPS portrait URL. Otherwise the card uses the linked person's Jellyfin image or falls back to initials. External images are fetched by each viewer's browser.
5. Use **Move up** and **Move down** to arrange the cards. **Unlink person** keeps the member as a custom profile. **Remove member** removes one card. **Remove lineup** clears the artist's entire lineup without deleting the artist.
6. Click **Save changes**. Reopen the artist in Jellyfin Web to see the cards. Use **Discard changes** to undo unsaved edits.

Linked members appear on their Jellyfin person page with cards linking back to each band or artist lineup they belong to. Custom profiles without a linked Jellyfin person do not appear on person pages.

Lineups are shared across users. Any authenticated server user who knows the artist ID can request its lineup. Only enter information intended for that audience.

## Troubleshooting

- **Missing catalog entry** — Open the manifest URL in a private browser window. It should return a JSON array. Check the release is public and the server meets the target version.
- **Editor loads but cards are missing** — Check the custom script is enabled for authenticated users, save a lineup with at least one member, and reopen the artist. Web themes or Jellyfin Web changes can affect card placement.
- **Settings fail to load** — Use the server's own web dashboard, confirm administrator access, and click **Retry**.

## Publish a release

Push this project to the root of a public GitHub repository with GitHub Actions enabled. Include the hidden `.github` directory. From a committed checkout with an `origin` remote, push a four-part version tag.

```sh
git push -u origin HEAD
git tag v1.0.1.0
git push origin v1.0.1.0
```

The [release workflow](.github/workflows/release.yml) compiles the DLL with the tag version, computes the Jellyfin ZIP checksum, and publishes the ZIP, script and generated manifest as release assets. Copy the stable manifest URL from the workflow summary. No manifest needs to be committed. Each new release replaces the latest manifest with a single version. Use a new tag for every release.

## Build locally

Requires .NET 10 SDK and Python 3.10+. Replace the repository argument with your GitHub owner and repository. Keep the build version and tag identical.

```sh
dotnet build src -c Release -p:Version=1.0.1.0
python3 scripts/package.py OWNER/REPOSITORY v1.0.1.0
```

The files in `dist/` are local build outputs. The manifest points to GitHub release assets and works after publication.
