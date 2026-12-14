# Online 3D Viewer for Confluence: Forge version

This is the Confluence macro [Online 3D Viewer for Confluence](https://marketplace.atlassian.com/apps/1228464/online-3d-viewer-for-confluence) by Viktor Kovács, migrated from Atlassian Connect to Atlassian Forge. The original Connect app is open source under the MIT licence ([kovacsv/Online3DViewerConfluence](https://github.com/kovacsv/Online3DViewerConfluence)), and this port keeps that licence and credits the original author.

Atlassian ends support for Connect on 31 January 2027. This repository shows what the move to Forge looks like for a typical small Connect app.

## What changed

| Connect (before) | Forge (after) | Notes |
|---|---|---|
| `dynamicContentMacros` key `online-3d-viewer-confluence-macro` | `macro` with the **same key** | Macros already on pages keep rendering. |
| 9 macro parameters (`file1`-`file5`, `canvaswidth`, `canvasheight`, `backgroundcolor`, `defaultcolor`) | Same identifiers, read from `extension.config` | On the first edit of an old macro, Forge passes the Connect values into the config dialog, so nothing has to be re-entered. |
| Parameter type `attachment` | `parameters` with `type: attachment` + a custom config dialog | The dialog lists the page's attachments. |
| Static site on GitHub Pages (`baseUrl`) | Custom UI resources hosted by Atlassian | No server to run any more. |
| `AP.context.getContext()` | `view.getContext()` from `@forge/bridge` | |
| `AP.request('/api/v2/pages/{id}/attachments')` | `requestConfluence('/wiki/api/v2/pages/{id}/attachments')` | Pagination added (the Connect version read the first page only). |
| `AP.request(downloadUrl, { binaryAttachment: true })` | `requestConfluence('/wiki/rest/api/content/{pageId}/child/attachment/{id}/download')` + `arrayBuffer()` | |
| Scope `READ` | `read:page:confluence`, `read:attachment:confluence`, `readonly:content.attachment:confluence` | Least privilege. |
| Decoders for STEP, IFC, 3DM, Draco loaded from jsDelivr | Same, declared as external `scripts` and `fetch.client` egress | Marked as carrying no user data. |
| Served to anyone who can see the page | `unlicensedAccess: [unlicensed]` | Forge needs this opt-in for the same behaviour. |
| `authentication: none`, no lifecycle hooks | Not needed | |

`app.connect.key` is set to the Connect app key. Deployed by the owner of the Marketplace listing, this makes Atlassian replace the Connect app with the Forge version for existing installs, without a reinstall.

## Tested

- Deployed with the Forge CLI and installed on a Confluence Cloud site: the macro is inserted from the `/` menu, the config dialog lists the page's attachments, and the model renders on the published page.

![Forge macro rendering a glTF model on a Confluence Cloud page](docs/confluence-live.jpg)

- Manifest validated with Atlassian's own validator (`@forge/manifest`): no errors, no warnings.
- Viewer and config dialog tested in Chrome against a local stand-in for the Confluence API: glTF/GLB model with legacy Connect parameters, OBJ with MTL material file, an empty macro, and a missing attachment. Screenshots are in `test/`.

## Build and deploy

```bash
npm install
npm run build          # bundles static/viewer and static/config
forge register         # creates a new app id (or keep the owner's id)
forge deploy
forge install --product confluence --site <your-site>.atlassian.net
```

To try it as a separate app without the Connect listing, remove the `connect:` block from `manifest.yml` first.

## Credits

Original app and viewer: Viktor Kovács ([Online 3D Viewer](https://github.com/kovacsv/Online3DViewer), MIT). Forge migration: Vladyslav Soliannikov. Demo model in the screenshot: DamagedHelmet from the Khronos glTF Sample Assets (CC BY 4.0).
