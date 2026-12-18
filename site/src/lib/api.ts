export interface ApiEntry {
  name: string
  type: string
  initial?: string
  description: string
}

export const api = {
  tour: [
    {
      name: 'id',
      type: 'string',
      description: 'Required. Names the tour for the trigger, the hook and the first visit.',
    },
    {
      name: 'autoStart',
      type: "boolean | 'once'",
      initial: 'false',
      description:
        'Opens the tour when it mounts. With once, only until it is finished or skipped.',
    },
    {
      name: 'skippable',
      type: 'boolean',
      initial: 'true',
      description: 'Shows TourSkip and lets Escape close the tour.',
    },
    {
      name: 'placement, padding, radius, waitFor, missing',
      type: 'TourStepProps',
      description: 'Defaults for every step. A step can change them.',
    },
    {
      name: 'onStart',
      type: '() => void',
      description: 'The tour was started.',
    },
    {
      name: 'onStepChange',
      type: '(index) => void',
      description: 'A step is on the screen.',
    },
    {
      name: 'onStepMissing',
      type: '(index) => void',
      description: 'The element of a step was not found.',
    },
    {
      name: 'onEnd',
      type: '(reason, index) => void',
      description: 'The tour closed. The reason is finish, skip or stop.',
    },
  ],
  trigger: [
    {
      name: 'tour',
      type: 'string',
      description: 'The id of the tour to open. Not needed inside of Tour.',
    },
  ],
  step: [
    {
      name: 'target',
      type: 'string | RefObject | Element | (() => Element | null)',
      description: 'What to point at. Without it, the card opens in the middle.',
    },
    {
      name: 'placement',
      type: "'auto' | 'top' | 'right' | 'bottom' | 'left'",
      initial: "'auto'",
      description: 'Preferred side. It changes when the card does not fit.',
    },
    {
      name: 'interactive',
      type: 'boolean',
      initial: 'false',
      description: 'Lets the reader use the element during the step.',
    },
    {
      name: 'padding',
      type: 'number',
      initial: '6',
      description: 'Space around the element, in pixels.',
    },
    {
      name: 'radius',
      type: 'number',
      initial: '8',
      description: 'Corner radius of the light, in pixels.',
    },
    {
      name: 'waitFor',
      type: 'number',
      initial: '3000',
      description: 'How long to wait for the element, in milliseconds.',
    },
    {
      name: 'missing',
      type: "'skip' | 'center' | 'stop'",
      initial: "'skip'",
      description: 'What to do when the element never appears.',
    },
    {
      name: 'before',
      type: '({ index, direction, signal }) => void | Promise<void>',
      description: 'Runs before looking for the element. The signal aborts when the step is left.',
    },
    {
      name: 'after',
      type: '() => void | Promise<void>',
      description: 'Runs when the step is left, also when the tour ends.',
    },
  ],
  overlay: [
    {
      name: 'className',
      type: 'string',
      initial: 'bg-black/60',
      description: 'Classes of the dark layer.',
    },
    {
      name: 'ringClassName',
      type: 'string',
      initial: 'border-white',
      description: 'Classes of the ring around the element.',
    },
  ],
  content: [
    {
      name: 'arrow',
      type: 'boolean',
      initial: 'false',
      description: 'Shows an arrow that points at the element.',
    },
    {
      name: 'arrowClassName',
      type: 'string',
      description: 'Classes of the arrow. Use it when you change the colors of the card.',
    },
  ],
  example: [
    {
      name: 'label',
      type: 'ReactNode',
      description: 'A short title above the example.',
    },
    {
      name: 'code',
      type: 'boolean',
      initial: 'false',
      description: 'Uses the monospaced font.',
    },
  ],
  media: [
    {
      name: 'src',
      type: 'string',
      description: 'Required. Address of the file.',
    },
    {
      name: 'alt',
      type: 'string',
      description: 'Required. What the media shows, in words.',
    },
    {
      name: 'type',
      type: "'image' | 'gif' | 'video'",
      description: 'Only needed when the address has no extension.',
    },
    {
      name: 'poster',
      type: 'string',
      description: 'Image shown before the video loads.',
    },
    {
      name: 'width, height',
      type: 'number',
      description: 'Size of the file. Keeps the space while it loads.',
    },
    {
      name: 'playLabel, pauseLabel',
      type: 'string',
      initial: "'Play animation', 'Pause animation'",
      description: 'Names of the GIF button.',
    },
  ],
  controls: [
    {
      name: 'TourProgress children',
      type: '(current, total) => ReactNode',
      initial: '1 of 3',
      description: 'The text of the progress.',
    },
    {
      name: 'TourDots label',
      type: '(step) => string',
      initial: 'Go to step 1',
      description: 'The name of each dot, for screen readers.',
    },
    {
      name: 'TourPrevious icon, TourNext icon',
      type: 'boolean',
      initial: 'false',
      description: 'Shows an arrow in place of the text. The text stays for screen readers.',
    },
    {
      name: 'TourSkip children',
      type: 'ReactNode',
      initial: 'Skip',
      description: 'The text of the button.',
    },
    {
      name: 'TourPrevious children',
      type: 'ReactNode',
      initial: 'Back',
      description: 'The text of the button.',
    },
    {
      name: 'TourNext children',
      type: 'ReactNode',
      initial: 'Next',
      description: 'The text of the button.',
    },
    {
      name: 'TourNext finish',
      type: 'ReactNode',
      initial: 'Finish',
      description: 'The text on the last step.',
    },
  ],
  hook: [
    {
      name: 'isOpen',
      type: 'boolean',
      description: 'The tour is running.',
    },
    {
      name: 'isMoving',
      type: 'boolean',
      description: 'It is between two steps, or waiting for an element.',
    },
    {
      name: 'index, total',
      type: 'number',
      description: 'The current step, from zero, and how many there are.',
    },
    {
      name: 'isFirst, isLast',
      type: 'boolean',
      description: 'Where the current step is.',
    },
    {
      name: 'element',
      type: 'Element | null',
      description: 'The element the step points at.',
    },
    {
      name: 'start(index?)',
      type: 'Promise<void>',
      description:
        'Opens the tour, at any time and as often as you want. It closes another open tour.',
    },
    {
      name: 'startOnce()',
      type: 'Promise<boolean>',
      description: 'Opens it only if it was never finished or skipped in this browser.',
    },
    {
      name: 'next()',
      type: 'Promise<void>',
      description: 'Goes forward. On the last step it finishes.',
    },
    {
      name: 'previous()',
      type: 'Promise<void>',
      description: 'Goes back.',
    },
    {
      name: 'goTo(index)',
      type: 'Promise<void>',
      description: 'Goes to any step.',
    },
    {
      name: 'skip()',
      type: 'Promise<void>',
      description: 'Closes the tour as skipped.',
    },
    {
      name: 'finish()',
      type: 'Promise<void>',
      description: 'Closes the tour as finished.',
    },
    {
      name: 'stop()',
      type: 'Promise<void>',
      description: 'Closes the tour without marking it as seen.',
    },
    {
      name: 'reset()',
      type: 'void',
      description: 'Forgets that the tour was seen.',
    },
  ],
  vanillaOptions: [
    {
      name: 'steps',
      type: 'TourStep[] | (() => TourStep[])',
      description: 'Required. The steps, in order. A function runs again on every start.',
    },
    {
      name: 'id',
      type: 'string',
      description: 'Name used to remember that the tour was seen. Needed by startOnce and reset.',
    },
    {
      name: 'labels',
      type: 'Partial<TourLabels>',
      initial: 'en',
      description: 'Texts of the buttons. The package exports en and ptBR.',
    },
    {
      name: 'theme',
      type: "'auto' | 'light' | 'dark'",
      initial: "'auto'",
      description: 'With auto, it follows the dark class, data-theme or color-scheme of the page.',
    },
    {
      name: 'arrow',
      type: 'boolean',
      initial: 'false',
      description: 'Shows an arrow that points at the element.',
    },
    {
      name: 'progress',
      type: "'text' | 'dots'",
      initial: "'text'",
      description: 'With dots, each step is a button.',
    },
    {
      name: 'buttons',
      type: "'text' | 'icons'",
      initial: "'text'",
      description: 'Shows an arrow in place of the text. The text stays for screen readers.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Class to style this tour.',
    },
    {
      name: 'skippable',
      type: 'boolean',
      initial: 'true',
      description: 'Shows the Skip button and lets Escape close the tour.',
    },
    {
      name: 'placement, padding, radius, waitFor, missing',
      type: 'TourStepProps',
      description: 'Defaults for every step. A step can change them.',
    },
  ],
  vanillaStep: [
    {
      name: 'title',
      type: 'string',
      description: 'Required. Also the name of the dialog.',
    },
    {
      name: 'description',
      type: 'string',
      description: 'Plain text. Line breaks are kept.',
    },
    {
      name: 'examples',
      type: '(string | { text, label?, code? })[]',
      description: 'Short samples under the description.',
    },
    {
      name: 'media',
      type: '{ src, alt, type?, poster?, width?, height? }',
      description: 'Image, GIF or video. The type comes from the file extension.',
    },
    {
      name: 'content',
      type: '(container) => void | (() => void)',
      description: 'Renders your own content. Return a function to clean it.',
    },
  ],
  vanillaTour: [
    {
      name: 'start(index?)',
      type: 'Promise<void>',
      description:
        'Opens the tour, at any time and as often as you want. It closes another open tour.',
    },
    {
      name: 'startOnce()',
      type: 'Promise<boolean>',
      description: 'Opens it only if it was never finished or skipped in this browser.',
    },
    {
      name: 'next()',
      type: 'Promise<void>',
      description: 'Goes forward. On the last step it finishes.',
    },
    {
      name: 'previous()',
      type: 'Promise<void>',
      description: 'Goes back.',
    },
    {
      name: 'goTo(index)',
      type: 'Promise<void>',
      description: 'Goes to any step.',
    },
    {
      name: 'skip()',
      type: 'Promise<void>',
      description: 'Closes the tour as skipped.',
    },
    {
      name: 'finish()',
      type: 'Promise<void>',
      description: 'Closes the tour as finished.',
    },
    {
      name: 'stop()',
      type: 'Promise<void>',
      description: 'Closes the tour without marking it as seen.',
    },
    {
      name: 'reset()',
      type: 'void',
      description: 'Forgets that the tour was seen.',
    },
    {
      name: 'on(event, listener)',
      type: '() => void',
      description: 'Listens to an event. Returns a function that removes the listener.',
    },
    {
      name: 'subscribe(listener)',
      type: '() => void',
      description: 'Runs on every change of the state.',
    },
    {
      name: 'state',
      type: '{ isOpen, isMoving, index, total, step, element }',
      description: 'What is open now.',
    },
  ],
  vanillaEvents: [
    {
      name: 'start',
      type: '{ total }',
      description: 'The tour was started.',
    },
    {
      name: 'step',
      type: '{ step, index, total }',
      description: 'A step is on the screen.',
    },
    {
      name: 'missing',
      type: '{ step, index }',
      description: 'The element of a step was not found.',
    },
    {
      name: 'end',
      type: '{ reason, index, step }',
      description: 'The tour closed. The reason is finish, skip or stop.',
    },
  ],
} satisfies Record<string, ApiEntry[]>

export type ApiName = keyof typeof api
