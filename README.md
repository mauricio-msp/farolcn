# farolcn

Guided tour components for React. Like shadcn/ui, the code goes to your project and you change what you want. The same engine also runs in vanilla JS.

```tsx
<TourProvider>
  <button id="new-project">New project</button>
  <TourTrigger tour="welcome">Take the tour</TourTrigger>

  <Tour id="welcome" autoStart="once">
    <TourOverlay />

    <TourStep target="#new-project">
      <TourContent>
        <TourTitle>Create a project</TourTitle>
        <TourDescription>Everything starts here.</TourDescription>

        <TourFooter>
          <TourSkip />
          <TourNext />
        </TourFooter>
      </TourContent>
    </TourStep>
  </Tour>
</TourProvider>
```

Without React:

```js
import { createTour } from 'farolcn'

const tour = createTour({
  steps: [
    { target: '#new-project', title: 'Create a project', description: 'Everything starts here.' },
  ],
})

tour.start()
```

It is not published yet: neither the registry nor the npm package.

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
| `pnpm --filter site capture` | Takes the pictures of the home page. The site has to be running                           |

## Before you publish

1. Set `NEXT_PUBLIC_SITE_URL` where the site is built. The registry and the skill use it.
2. Run `pnpm --filter farolcn publish`.
3. Ask for `@farolcn` in the shadcn/ui registry index. Until then, people run `shadcn registry add` first.

## License

MIT
