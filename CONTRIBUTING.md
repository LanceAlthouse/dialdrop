# Contributing to DialDrop

Thanks for your interest in contributing!

## Developer Certificate of Origin (DCO)

DialDrop requires that every contribution is certified under the
[Developer Certificate of Origin](https://developercertificate.org/). You
certify the origin of your work by adding a `Signed-off-by` trailer to each
commit:

```bash
git commit -s -m "Add NFC share hook"
```

which produces:

```
Add NFC share hook

Signed-off-by: Jane Doe <jane@example.com>
```

Make sure `user.name` and `user.email` in your git config match the identity
you want on the trailer. By signing off you agree to the DCO text — in short,
you certify you wrote the contribution (or have the right to submit it under
the project's open source license).

## Getting started

```bash
git clone https://github.com/LanceAlthouse/dialdrop.git
cd dialdrop
npm install
npm run dev
```

Before opening a pull request, make sure all of these pass:

```bash
npm run lint
npm run typecheck
npm run format:check
npm run build
```

## Ground rules

- **Static only.** DialDrop has no backend by design: no server actions, no
  API routes, no database, no required env vars. Features that fundamentally
  need a server belong on the v2 roadmap in the README.
- **Privacy first.** Nothing may phone home, persist, or track without being
  explicitly opt-in and obvious in the UI.
- Keep the bundle lean; DialDrop is meant to load fast on a phone.
- Match the existing code style (Prettier + Tail class ordering are enforced).

## License

By contributing, you agree that your contributions will be licensed under the
project's [AGPL-3.0-only](LICENSE) license.
