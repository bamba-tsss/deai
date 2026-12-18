# Social preview card

`preview.html` is the source of [`../social-preview.png`](../social-preview.png), the
1280×640 image shown when someone shares the GitHub link (LinkedIn, Slack, X…).

To rebuild after editing the HTML, render it at exactly 1280×640 with any headless
Chromium, for example:

```bash
chrome --headless --hide-scrollbars --force-device-scale-factor=1 --window-size=1280,640 \
  --screenshot=docs/social-preview.png "file://$PWD/docs/social/preview.html"
```

Then upload the PNG in the repo's **Settings → General → Social preview** (GitHub has no
API for this step).
