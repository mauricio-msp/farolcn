<p align="center">
  <a href="https://farolcn.vercel.app"><img src="https://raw.githubusercontent.com/mauricio-msp/farolcn/main/.github/assets/logo-light.svg" alt="farolcn" width="320" /></a>
</p>

<p align="center">
  <a href="https://farolcn.vercel.app"><img src="https://raw.githubusercontent.com/mauricio-msp/farolcn/main/.github/assets/home-light.webp" alt="The farolcn site running its own tour" width="800" /></a>
</p>

Guided tours in vanilla JS. Point to an element and write the step. 8.5 kB, no dependencies. For React there are [components that you copy into your project](https://farolcn.vercel.app/en/docs/basics/installation).

```ts
import { createTour } from 'farolcn'

const tour = createTour({
  steps: [
    {
      target: '#new-order',
      title: 'Create an order',
      description: 'Everything starts here.',
      media: { src: '/new-order.gif', alt: 'Creating an order' },
    },
    {
      target: '[data-tour="search"]',
      title: 'Find it later',
      examples: ['Ana', 'Paid'],
    },
  ],
})

tour.start()
```

## Install

```bash
npm install farolcn
```

Call `tour.start()` in the browser, at any moment. `next()`, `previous()`, `skip()` and `finish()` do what the buttons do, and `startOnce()` opens the tour on the first visit only.

`arrow: true`, `progress: 'dots'` and `buttons: 'icons'` change the look. See [every option](https://farolcn.vercel.app/en/docs/basics/vanilla).

## License

MIT
