'use client'

import { Pause, Play } from 'lucide-react'
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'

import { Button } from '@/components/ui/button'
import {
  TourIdContext,
  TourRegistryContext,
  useTour,
  useTourRecord,
  type RegisteredStep,
  type TourRecord,
} from '@/hooks/use-tour'
import {
  createTourController,
  createTourStage,
  mediaType,
  prefersReducedMotion,
  type TourEndReason,
  type TourOptions,
  type TourStage,
  type TourStepOptions,
} from '@/lib/tour'
import { cn } from '@/lib/utils'

type StepContextValue = {
  titleId: string
  descriptionId: string
  hasDescription: boolean
  setHasDescription: (value: boolean) => void
  interactive: boolean
}

const StageContext = createContext<TourStage | null>(null)

const StepContext = createContext<StepContextValue | null>(null)

function useStep() {
  const step = useContext(StepContext)

  if (!step) throw new Error('This part of the tour needs a <TourStep> above it.')

  return step
}

function createRecord(id: string): TourRecord {
  const entries = new Map<string, RegisteredStep>()
  const markers = new Map<string, Element>()

  let options: TourOptions = { id }

  const steps = () =>
    [...markers]
      .sort(([, first], [, second]) => {
        const position = first.compareDocumentPosition(second)

        return position & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
      })
      .map(([stepId]) => entries.get(stepId)!)

  const controller = createTourController({ steps, options: () => options })

  return {
    controller,
    getOptions: () => options,
    setOptions: (next) => {
      options = { ...next, id }
    },
    setStep: (stepId, next) => {
      entries.set(stepId, Object.assign(entries.get(stepId) ?? { stepId }, next))
    },
    mountStep: (stepId, marker) => {
      markers.set(stepId, marker)
      queueMicrotask(controller.sync)

      return () => {
        markers.delete(stepId)
        queueMicrotask(controller.sync)
      }
    },
  }
}

function createStageStore({ controller, getOptions }: TourRecord) {
  const listeners = new Set<() => void>()

  let stage: TourStage | null = null

  const setStage = (next: TourStage | null) => {
    stage = next
    listeners.forEach((listener) => listener())
  }

  return {
    getStage: () => stage,
    subscribe: (listener: () => void) => {
      listeners.add(listener)

      return () => listeners.delete(listener)
    },
    open: () => {
      const next = createTourStage(controller, getOptions)

      setStage(next)

      return () => {
        next.destroy()
        setStage(null)
      }
    },
  }
}

function createRegistry() {
  const records = new Map<string, TourRecord>()

  return (id: string) => {
    const record = records.get(id) ?? createRecord(id)

    records.set(id, record)

    return record
  }
}

function TourProvider({ children }: { children: ReactNode }) {
  const [getRecord] = useState(createRegistry)

  return <TourRegistryContext.Provider value={getRecord}>{children}</TourRegistryContext.Provider>
}

type TourProps = Omit<TourOptions, 'id'> & {
  id: string
  autoStart?: boolean | 'once'
  onStart?: () => void
  onStepChange?: (index: number) => void
  onStepMissing?: (index: number) => void
  onEnd?: (reason: TourEndReason, index: number) => void
  children: ReactNode
}

function Tour({
  id,
  autoStart = false,
  onStart,
  onStepChange,
  onStepMissing,
  onEnd,
  children,
  ...options
}: TourProps) {
  const record = useTourRecord(id)
  const { controller } = record
  const { step, visit } = useTour(id)
  const [stageStore] = useState(() => createStageStore(record))
  const stage = useSyncExternalStore(stageStore.subscribe, stageStore.getStage, () => null)
  const handlersRef = useRef({ onStart, onStepChange, onStepMissing, onEnd })
  const isShown = step !== null

  useLayoutEffect(() => {
    record.setOptions(options)
    handlersRef.current = { onStart, onStepChange, onStepMissing, onEnd }
  })

  useEffect(() => {
    const removers = [
      controller.on('start', () => handlersRef.current.onStart?.()),
      controller.on('step', ({ index }) => handlersRef.current.onStepChange?.(index)),
      controller.on('missing', ({ index }) => handlersRef.current.onStepMissing?.(index)),
      controller.on('end', ({ reason, index }) => handlersRef.current.onEnd?.(reason, index)),
    ]

    return () => {
      void controller.stop()
      removers.forEach((remove) => remove())
    }
  }, [controller])

  useEffect(() => {
    if (autoStart) void (autoStart === 'once' ? controller.startOnce() : controller.start())
  }, [autoStart, controller])

  useLayoutEffect(() => {
    if (isShown) return stageStore.open()
  }, [isShown, stageStore])

  useLayoutEffect(() => {
    if (visit) stage?.show()
  }, [stage, visit])

  return (
    <TourIdContext.Provider value={id}>
      <StageContext.Provider value={stage}>{children}</StageContext.Provider>
    </TourIdContext.Provider>
  )
}

function TourTrigger({
  tour,
  onClick,
  ...props
}: ComponentProps<typeof Button> & { tour?: string }) {
  const { start } = useTour(tour)

  return (
    <Button
      data-slot="tour-trigger"
      aria-haspopup="dialog"
      onClick={(event) => {
        onClick?.(event)

        if (!event.defaultPrevented) void start()
      }}
      {...props}
    />
  )
}

function TourOverlay({
  className,
  ringClassName,
  ...props
}: ComponentPropsWithoutRef<'div'> & { ringClassName?: string }) {
  const stage = useContext(StageContext)

  if (!stage) return null

  return createPortal(
    <>
      <div
        ref={(node) => stage.setPart('overlay', node)}
        data-slot="tour-overlay"
        className={cn(
          'pointer-events-auto fixed inset-0 bg-black/60 motion-safe:in-data-moving:transition-[clip-path] motion-safe:in-data-moving:duration-250',
          className,
        )}
        {...props}
      />

      <div
        ref={(node) => stage.setPart('blocker', node)}
        data-slot="tour-blocker"
        className="pointer-events-auto fixed top-0 left-0"
      />

      <div
        ref={(node) => stage.setPart('ring', node)}
        data-slot="tour-ring"
        className={cn(
          'pointer-events-none fixed top-0 left-0 border-2 border-white motion-safe:in-data-moving:transition-[translate,width,height] motion-safe:in-data-moving:duration-250',
          ringClassName,
        )}
      />
    </>,
    stage.host,
  )
}

type TourStepProps = TourStepOptions & { children: ReactNode }

function TourStep({
  target,
  placement,
  interactive = false,
  padding,
  radius,
  waitFor,
  missing,
  before,
  after,
  children,
}: TourStepProps) {
  const record = useTourRecord()
  const stage = useContext(StageContext)
  const { step, visit } = useTour()
  const stepId = useId()
  const markerRef = useRef<HTMLSpanElement>(null)
  const [hasDescription, setHasDescription] = useState(false)

  useLayoutEffect(() => {
    record.setStep(stepId, {
      target,
      placement,
      interactive,
      padding,
      radius,
      waitFor,
      missing,
      before,
      after,
    })
  })

  useLayoutEffect(() => {
    if (markerRef.current) return record.mountStep(stepId, markerRef.current)
  }, [record, stepId])

  const context = {
    titleId: `${stepId}-title`,
    descriptionId: `${stepId}-description`,
    hasDescription,
    setHasDescription,
    interactive,
  }

  return (
    <>
      <span ref={markerRef} hidden data-slot="tour-step" />

      {stage &&
        step?.stepId === stepId &&
        createPortal(
          <StepContext.Provider value={context}>{children}</StepContext.Provider>,
          stage.host,
          `${visit}`,
        )}
    </>
  )
}

function TourContent({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  const stage = useContext(StageContext)
  const { isMoving } = useTour()
  const { titleId, descriptionId, hasDescription, interactive } = useStep()

  return (
    <div
      ref={(node) => stage?.setPart('card', node)}
      role="dialog"
      tabIndex={-1}
      aria-modal={interactive ? undefined : true}
      aria-labelledby={titleId}
      aria-describedby={hasDescription ? descriptionId : undefined}
      aria-busy={isMoving}
      data-slot="tour-content"
      className={cn(
        'pointer-events-auto fixed top-0 left-0 z-10 flex max-h-[calc(100dvh-1.5rem)] w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-3 overflow-auto overscroll-contain rounded-xl border bg-popover p-4 text-sm text-popover-foreground shadow-lg outline-none motion-safe:animate-in motion-safe:fade-in-0',
        className,
      )}
      {...props}
    />
  )
}

function TourHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="tour-header" className={cn('flex flex-col gap-1', className)} {...props} />
}

function TourTitle({ className, children, ...props }: ComponentProps<'h2'>) {
  const { titleId } = useStep()

  return (
    <h2
      id={titleId}
      data-slot="tour-title"
      className={cn('text-base leading-snug font-semibold', className)}
      {...props}
    >
      {children}
    </h2>
  )
}

function TourDescription({ className, ...props }: ComponentProps<'p'>) {
  const { descriptionId, setHasDescription } = useStep()

  useLayoutEffect(() => {
    setHasDescription(true)

    return () => setHasDescription(false)
  }, [setHasDescription])

  return (
    <p
      id={descriptionId}
      data-slot="tour-description"
      className={cn('text-muted-foreground', className)}
      {...props}
    />
  )
}

type TourMediaProps = {
  src: string
  alt: string
  type?: 'image' | 'gif' | 'video'
  poster?: string
  width?: number
  height?: number
  playLabel?: string
  pauseLabel?: string
  className?: string
}

function TourMedia({
  src,
  alt,
  type = mediaType(src),
  poster,
  width,
  height,
  playLabel = 'Play animation',
  pauseLabel = 'Pause animation',
  className,
}: TourMediaProps) {
  const stillRef = useRef<HTMLCanvasElement>(null)
  const [isPaused, setIsPaused] = useState(prefersReducedMotion)
  const [isBroken, setIsBroken] = useState(false)

  const drawStill = (image: HTMLImageElement) => {
    const still = stillRef.current

    if (!still) return

    still.width = image.naturalWidth
    still.height = image.naturalHeight
    still.getContext('2d')?.drawImage(image, 0, 0)
  }

  if (isBroken) return null

  return (
    <div
      data-slot="tour-media"
      className={cn('relative shrink-0 overflow-hidden rounded-lg bg-muted', className)}
    >
      {type === 'video' ? (
        <video
          src={src}
          aria-label={alt}
          poster={poster}
          width={width}
          height={height}
          autoPlay={!isPaused}
          controls
          loop
          muted
          playsInline
          onError={() => setIsBroken(true)}
          className="block h-auto w-full"
        />
      ) : (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          data-paused={type === 'gif' && isPaused}
          onLoad={(event) => drawStill(event.currentTarget)}
          onError={() => setIsBroken(true)}
          className="block h-auto w-full data-[paused=true]:hidden"
        />
      )}

      {type === 'gif' && (
        <>
          <canvas
            ref={stillRef}
            role="img"
            aria-label={alt}
            data-paused={isPaused}
            className="block h-auto w-full data-[paused=false]:hidden"
          />

          <Button
            variant="outline"
            size="icon-sm"
            aria-label={isPaused ? playLabel : pauseLabel}
            onClick={() => setIsPaused(!isPaused)}
            className="absolute right-2 bottom-2 bg-background dark:bg-background"
          >
            {isPaused ? <Play aria-hidden /> : <Pause aria-hidden />}
          </Button>
        </>
      )}
    </div>
  )
}

function TourExamples({ className, ...props }: ComponentProps<'ul'>) {
  return (
    <ul
      aria-label="Examples"
      data-slot="tour-examples"
      className={cn('grid gap-1.5', className)}
      {...props}
    />
  )
}

function TourExample({
  label,
  code = false,
  className,
  children,
  ...props
}: ComponentProps<'li'> & { label?: ReactNode; code?: boolean }) {
  return (
    <li
      data-slot="tour-example"
      data-code={code}
      className={cn(
        'rounded-md bg-muted px-2.5 py-1.5 wrap-break-word data-[code=true]:font-mono data-[code=true]:text-[0.8125rem]',
        className,
      )}
      {...props}
    >
      {label && <span className="block font-sans text-xs text-muted-foreground">{label}</span>}

      {children}
    </li>
  )
}

function TourFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="tour-footer"
      className={cn('flex flex-wrap items-center justify-end gap-2', className)}
      {...props}
    />
  )
}

function TourProgress({
  className,
  children = (current, total) => `${current} of ${total}`,
  ...props
}: Omit<ComponentProps<'span'>, 'children'> & {
  children?: (current: number, total: number) => ReactNode
}) {
  const { index, total } = useTour()

  return (
    <span
      data-slot="tour-progress"
      className={cn('mr-auto text-[0.8125rem] text-muted-foreground tabular-nums', className)}
      {...props}
    >
      {children(index + 1, total)}
    </span>
  )
}

type ControlProps = ComponentProps<typeof Button>

function TourSkip({ children = 'Skip', onClick, ...props }: ControlProps) {
  const { isLast, skip } = useTour()
  const { getOptions } = useTourRecord()

  if (isLast || getOptions().skippable === false) return null

  return (
    <Button
      variant="ghost"
      size="sm"
      data-slot="tour-skip"
      onClick={(event) => {
        onClick?.(event)

        if (!event.defaultPrevented) void skip()
      }}
      {...props}
    >
      {children}
    </Button>
  )
}

function TourPrevious({ children = 'Back', onClick, ...props }: ControlProps) {
  const { isFirst, previous } = useTour()

  if (isFirst) return null

  return (
    <Button
      variant="outline"
      size="sm"
      data-slot="tour-previous"
      onClick={(event) => {
        onClick?.(event)

        if (!event.defaultPrevented) void previous()
      }}
      {...props}
    >
      {children}
    </Button>
  )
}

function TourNext({
  children = 'Next',
  finish = 'Finish',
  onClick,
  ...props
}: ControlProps & { finish?: ReactNode }) {
  const { isLast, next } = useTour()

  return (
    <Button
      size="sm"
      data-slot="tour-next"
      data-tour-next
      onClick={(event) => {
        onClick?.(event)

        if (!event.defaultPrevented) void next()
      }}
      {...props}
    >
      {isLast ? finish : children}
    </Button>
  )
}

export {
  Tour,
  TourContent,
  TourDescription,
  TourExample,
  TourExamples,
  TourFooter,
  TourHeader,
  TourMedia,
  TourNext,
  TourOverlay,
  TourPrevious,
  TourProgress,
  TourProvider,
  TourSkip,
  TourStep,
  TourTitle,
  TourTrigger,
}
