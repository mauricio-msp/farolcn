---
name: farolcn
description: Use when adding or changing a guided tour, product tour, onboarding or feature walkthrough in a project that has components/ui/tour.tsx, or in vanilla JS with createTour from farolcn.
---

# farolcn

Guided tours made of parts, like shadcn/ui. The parts are in `components/ui/tour.tsx`, the hook in `hooks/use-tour.ts` and the engine in `lib/tour.ts`. If they are missing, install them:

```bash
npx shadcn@latest registry add "@farolcn=__SITE_URL__/r/{name}.json"
npx shadcn@latest add @farolcn/tour
```

## Tree

```text
TourProvider
├── TourTrigger
└── Tour
    ├── TourOverlay
    └── TourStep
        └── TourContent
            ├── TourMedia
            ├── TourHeader
            │   ├── TourTitle
            │   └── TourDescription
            ├── TourExamples
            │   └── TourExample
            └── TourFooter
                ├── TourProgress or TourDots
                ├── TourSkip
                ├── TourPrevious
                └── TourNext
```

## Rules

1. Put one `TourProvider` in the root layout (Next.js) or around `<App />` in `src/main.tsx` (Vite). Everything else goes under it.
2. Every `TourContent` needs a `TourTitle`. It is the name of the dialog.
3. Point with an id, a `data-tour` attribute or a ref. Never with a styling class.
4. A step without `target` opens in the middle. Use it for a welcome.
5. Steps run in the order of the JSX. Conditional steps are fine.
6. Open what a step needs in `before` and close it in `after`. Both run in both directions.
7. For content that loads later, set `waitFor` in milliseconds. Never add timers.
8. Keep texts short: a title, one or two sentences, and `TourExamples` when people have to type something.
9. Write the text of the buttons in the language of the app.

## Props

| Component      | Props                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tour`         | `id`, `autoStart` (true or `"once"`), `skippable`, `placement`, `padding`, `radius`, `waitFor`, `missing`, `onStart`, `onStepChange(index)`, `onStepMissing(index)`, `onEnd(reason, index)` |
| `TourTrigger`  | `tour`, and the props of `Button`                                                                                                                                                           |
| `TourOverlay`  | `className`, `ringClassName`                                                                                                                                                                |
| `TourStep`     | `target`, `placement`, `interactive`, `padding`, `radius`, `waitFor`, `missing` (`skip`, `center` or `stop`), `before`, `after`                                                             |
| `TourContent`  | `arrow`, `arrowClassName`                                                                                                                                                                   |
| `TourMedia`    | `src`, `alt`, `type`, `poster`, `width`, `height`, `playLabel`, `pauseLabel`                                                                                                                |
| `TourExample`  | `label`, `code`                                                                                                                                                                             |
| `TourProgress` | `children` as `(current, total) => node`                                                                                                                                                    |
| `TourDots`     | `label` as `(step) => string`                                                                                                                                                               |
| `TourPrevious` | `icon`, shows an arrow and keeps the text for screen readers                                                                                                                                |
| `TourNext`     | `icon`, and `finish`, the text on the last step                                                                                                                                             |

`useTour(id)` returns `isOpen`, `isMoving`, `index`, `total`, `isFirst`, `isLast`, `start`, `startOnce`, `next`, `previous`, `goTo`, `skip`, `finish`, `stop` and `reset`. Inside of `Tour` the id is optional.

## Example

```tsx
<Tour id="invite" autoStart="once">
  <TourOverlay />

  <TourStep target="#email" before={() => setIsOpen(true)} after={() => setIsOpen(false)}>
    <TourContent>
      <TourHeader>
        <TourTitle>Type an email</TourTitle>
        <TourDescription>They get a link to join.</TourDescription>
      </TourHeader>

      <TourFooter>
        <TourProgress />
        <TourSkip />
        <TourPrevious />
        <TourNext />
      </TourFooter>
    </TourContent>
  </TourStep>
</Tour>
```

## Without React

```js
import { createTour } from 'farolcn'

const tour = createTour({
  steps: [{ target: '#save', title: 'Save here', description: 'Or press Ctrl S.' }],
})

tour.start()
```

Options of the look: `arrow: true`, `progress: 'dots'` and `buttons: 'icons'`.

Steps are data: `title`, `description`, `examples`, `media` and `content`, with the same `target`, `before` and `after`. Call `tour.stop()` when the view is removed.

## Common mistakes

- Opening a dialog in an effect that watches `index`. Use `before` and `after`.
- Using `useTour()` without an id outside of `Tour`. It throws.
- Moving an `interactive` step before the action finished. Call `next()` at the end of the handler.
- Reading `localStorage` for the first visit. Use `autoStart="once"`.
- Passing a `position` class to `TourContent`. The engine positions the card.
