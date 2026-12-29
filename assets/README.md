# How the app is built

The app is plain HTML, CSS and JavaScript modules, without a framework or a build step. To try it on your computer:

```sh
node assets/serve.mjs        # from the top folder, or: cd web && python3 -m http.server
```

| Folder | What is in it |
| --- | --- |
| [`web/`](../web/) | The app, as it is published |
| [`web/data/`](../web/data/) | The Divan, the readings of the faal and the dictionary |
| [`web/js/words/`](../web/js/words/) | The words of the app, one file for each language |
| [`assets/tests/`](tests/) | Tests, and the script that takes the screenshots |
| [`assets/tools/`](tools/) | The code that prepares the texts and the pictures ([how to use it](tools/README.md)) |

To run the tests: `cd assets && npm ci && npx playwright install chromium && npm test`.

Every push to `main` runs the tests and, if they pass, puts the app online with GitHub Pages; there are no releases or tags. To renew the screenshots of the README, run the **Publish** workflow from the Actions tab and tick the box. Before the first run, set **Settings → Pages → Source** to **GitHub Actions**.
