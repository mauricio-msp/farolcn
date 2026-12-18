import { useSyncExternalStore } from 'react'

export const installers = {
  pnpm: 'pnpm add',
  npm: 'npm install',
  yarn: 'yarn add',
  bun: 'bun add',
}

export const runners: Record<keyof typeof installers, string> = {
  pnpm: 'pnpm dlx',
  npm: 'npx',
  yarn: 'yarn dlx',
  bun: 'bunx --bun',
}

export type PackageManager = keyof typeof installers

export const packageManagers = Object.keys(installers) as PackageManager[]

const KEY = 'package-manager'
const DEFAULT: PackageManager = 'pnpm'

const listeners = new Set<() => void>()

let current: PackageManager | undefined

const toManager = (value: string | null) => packageManagers.find((id) => id === value) ?? DEFAULT

function getManager() {
  if (current) return current

  try {
    current = toManager(localStorage.getItem(KEY))
  } catch {
    current = DEFAULT
  }

  return current
}

export function setPackageManager(value: string) {
  current = toManager(value)

  try {
    localStorage.setItem(KEY, current)
  } catch {}

  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)

  return () => listeners.delete(listener)
}

export function usePackageManager() {
  return useSyncExternalStore(subscribe, getManager, () => DEFAULT)
}
