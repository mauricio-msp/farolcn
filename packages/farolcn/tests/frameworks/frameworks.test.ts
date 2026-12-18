import '@angular/compiler'
import { Component, provideZonelessChangeDetection, signal } from '@angular/core'
import { bootstrapApplication } from '@angular/platform-browser'
import { createElement, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { mount as mountSvelte, unmount as unmountSvelte } from 'svelte'
import { createTour } from 'farolcn'
import { describe, expect, it } from 'vitest'
import { createApp, defineComponent, h, ref } from 'vue'

import SvelteApp from './app.svelte'

type Mount = (root: HTMLElement) => (() => void) | Promise<() => void>

const react: Mount = (element) => {
  const App = () => {
    const [isOpen, setIsOpen] = useState(false)

    return createElement(
      'div',
      null,
      createElement('button', { id: 'open', onClick: () => setIsOpen(true) }, 'Open'),
      isOpen && createElement('p', { 'data-tour': 'panel' }, 'Panel'),
    )
  }

  const root = createRoot(element)

  root.render(createElement(App))

  return () => root.unmount()
}

const vue: Mount = (element) => {
  const App = defineComponent(() => {
    const isOpen = ref(false)

    return () =>
      h('div', [
        h('button', { id: 'open', onClick: () => (isOpen.value = true) }, 'Open'),
        isOpen.value ? h('p', { 'data-tour': 'panel' }, 'Panel') : null,
      ])
  })

  const app = createApp(App)

  app.mount(element)

  return () => app.unmount()
}

const svelte: Mount = (element) => {
  const app = mountSvelte(SvelteApp, { target: element })

  return () => void unmountSvelte(app)
}

const angular: Mount = async (element) => {
  class App {
    isOpen = signal(false)
  }

  const AppComponent = Component({
    selector: 'app-root',
    template: `
      <button id="open" (click)="isOpen.set(true)">Open</button>
      @if (isOpen()) { <p data-tour="panel">Panel</p> }
    `,
  })(App) as typeof App

  element.innerHTML = '<app-root></app-root>'

  const app = await bootstrapApplication(AppComponent, {
    providers: [provideZonelessChangeDetection()],
  })

  return () => app.destroy()
}

const frameworks: [string, Mount][] = [
  ['React', react],
  ['Vue', vue],
  ['Svelte', svelte],
  ['Angular', angular],
]

describe.each(frameworks)('%s', (_name, mount) => {
  it('waits for what the framework renders, goes back and finishes', async () => {
    const root = document.createElement('div')

    document.body.append(root)

    const unmount = await mount(root)

    const tour = createTour({
      steps: [
        {
          target: '#open',
          title: 'Button',
          after: () => document.querySelector<HTMLElement>('#open')?.click(),
        },
        { target: '[data-tour="panel"]', title: 'Panel' },
      ],
    })

    await tour.start()
    expect(tour.state.step?.title).toBe('Button')

    await tour.next()
    expect(tour.state.step?.title).toBe('Panel')

    await tour.previous()
    expect(tour.state.step?.title).toBe('Button')

    await tour.finish()
    expect(document.querySelector('[data-farolcn]')).toBeNull()

    unmount()
    root.remove()
  })
})
