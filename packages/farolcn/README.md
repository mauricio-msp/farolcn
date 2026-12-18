# farolcn

Guided tours in vanilla JS. Point to an element and write the step. 7.2 kB, no dependencies. For React there are components that you copy into your project.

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

## License

MIT
