<div align="center">

<a href="https://farolcn.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg" />
    <img src=".github/assets/logo-light.svg" alt="farolcn" width="380" />
  </picture>
</a>

**Guided tours for React, made of parts you own. The same engine runs in vanilla JS.**

[Site](https://farolcn.vercel.app) | [Documentation](https://farolcn.vercel.app/en/docs) | [Components](https://farolcn.vercel.app/en/docs/components/tour) | [Examples](https://farolcn.vercel.app/en/examples)

[![CI](https://github.com/mauricio-msp/farolcn/actions/workflows/ci.yml/badge.svg)](https://github.com/mauricio-msp/farolcn/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-ea580c.svg)](LICENSE)
[![shadcn registry](https://img.shields.io/badge/shadcn-registry-141014.svg)](https://farolcn.vercel.app/r/registry.json)
[![Stars](https://img.shields.io/github/stars/mauricio-msp/farolcn?color=f59e0b)](https://github.com/mauricio-msp/farolcn/stargazers)

<a href="https://farolcn.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/home-dark.webp" />
    <img src=".github/assets/home-light.webp" alt="The farolcn site running its own tour: the install command is lit, with a card pointing at it" width="880" />
  </picture>
</a>

</div>

## Install

```bash
npx shadcn@latest add https://farolcn.vercel.app/r/tour.json
```

It works in Next.js and in Vite, with the Radix and the Base UI versions of shadcn/ui. The files go to your project and you change what you want.

## What you get

- **Parts, not a black box.** Provider, steps, card, overlay and controls, each one with your theme and your `className`.
- **Any target.** An id, a data attribute, a ref or a function. It waits for what loads later, and skips what never comes.
- **One smooth move.** The light, the card and the scroll travel together to the next step.
- **Your choice of controls.** An arrow on the card, text or clickable dots, text or icon buttons, and a way to skip.
- **Rich steps.** Images, GIFs, videos, code samples, or your own content.
- **Works in real apps.** Dialogs, routes, interactive steps and first visits.
- **Accessible.** Keyboard, focus, screen readers and reduced motion.
- **An agent skill**, so your coding agent writes tours the right way.

## Use

```tsx
<TourProvider>
  <button id="new-project">New project</button>
  <TourTrigger tour="welcome">Take the tour</TourTrigger>

  <Tour id="welcome" autoStart="once">
    <TourOverlay />

    <TourStep target="#new-project">
      <TourContent arrow>
        <TourTitle>Create a project</TourTitle>
        <TourDescription>Everything starts here.</TourDescription>

        <TourFooter>
          <TourDots />
          <TourSkip />
          <TourPrevious icon />
          <TourNext icon />
        </TourFooter>
      </TourContent>
    </TourStep>
  </Tour>
</TourProvider>
```

## Without React

[Download tour.js](https://farolcn.vercel.app/vanilla/tour.js), one file with no dependencies. The npm package comes soon.

```html
<script src="tour.js"></script>

<script>
  const tour = farolcn.createTour({
    arrow: true,
    steps: [
      { target: '#new-project', title: 'Create a project', description: 'Everything starts here.' },
    ],
  })

  tour.start()
</script>
```

## Repository

| Path                              | What it has                                               |
| --------------------------------- | --------------------------------------------------------- |
| `packages/farolcn/src/core.ts`    | The engine. It is also `lib/tour.ts` in the registry      |
| `packages/farolcn`                | The vanilla version and the tests of the engine           |
| `site/src/components/ui/tour.tsx` | The React parts                                           |
| `site/src/hooks/use-tour.ts`      | The hook                                                  |
| `site/src/examples`               | The examples, also installable from the registry          |
| `site/skills/farolcn/SKILL.md`    | The agent skill                                           |
| `site`                            | Documentation in English and Portuguese, and the registry |

## Develop

You need Node 24 and pnpm 10.

```bash
pnpm install
pnpm --filter farolcn exec playwright install chromium
pnpm dev
```

| Command                      | What it does                                                                              |
| ---------------------------- | ----------------------------------------------------------------------------------------- |
| `pnpm build`                 | Builds the library, the registry and the site                                             |
| `pnpm test`                  | The engine, the vanilla version and the React parts, in Chromium                          |
| `pnpm test:e2e`              | Every page of the site with axe, and every example                                        |
| `pnpm test:install`          | Installs from the registry in clean projects, in Next.js and Vite, with Base UI and Radix |
| `pnpm size`                  | Size limit of the vanilla version                                                         |
| `pnpm --filter site capture` | Takes the pictures of the home page and of this file. The site has to be running          |

## License

MIT © 2026 [Maurício Porfírio](https://github.com/mauricio-msp)
