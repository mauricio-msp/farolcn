export interface Example {
  title: string
  page: string
  clicks?: string[]
}

export const examples = {
  basic: { title: 'Three ways to point', page: 'components/tour' },
  welcome: { title: 'Welcome with a GIF', page: 'components/media' },
  snippets: { title: 'Steps with examples', page: 'components/content' },
  compact: {
    title: 'Arrow, dots and icons',
    page: 'components/controls',
    clicks: ['Next'],
  },
  dialog: { title: 'Inside of a dialog', page: 'guides/dialogs', clicks: ['Next'] },
  'from-data': { title: 'From a list, with dots', page: 'components/use-tour' },
  styled: { title: 'Your own look', page: 'guides/styling' },
  interactive: { title: 'Learn by doing', page: 'guides/interactive' },
  waiting: { title: 'A target that loads later', page: 'components/step', clicks: ['Next'] },
} satisfies Record<string, Example>

export type ExampleName = keyof typeof examples

export const exampleNames = Object.keys(examples) as ExampleName[]

export const findExample = (name: string) => exampleNames.find((item) => item === name)

export const examplePage = (name: ExampleName) => `/docs/${examples[name].page}#example-${name}`
