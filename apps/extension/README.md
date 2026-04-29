# @eh/extension

Chrome MV3 browser extension that auto-fills job application forms on Greenhouse,
Lever, and Workday using the user's Eagles Hunt résumé.

## Dev

```bash
pnpm --filter @eh/extension dev
```

This produces an unpacked extension under `apps/extension/dist/`.

## Install in Chrome

1. Open `chrome://extensions`.
2. Enable Developer mode (top right).
3. Click "Load unpacked".
4. Select `apps/extension/dist/`.

The extension auto-rebuilds on file changes; reload the extension in `chrome://extensions`
to pick up changes (HMR works for the popup, but content/background scripts need a reload).

## Sites currently supported

- Greenhouse (`*.greenhouse.io`)
- Lever (`jobs.lever.co/*`)
- Workday (`*.myworkdayjobs.com`)
