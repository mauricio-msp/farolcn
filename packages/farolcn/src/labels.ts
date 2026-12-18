import type { TourLabels } from '@/types'

export const en: TourLabels = {
  next: 'Next',
  previous: 'Back',
  skip: 'Skip',
  finish: 'Finish',
  examples: 'Examples',
  play: 'Play animation',
  pause: 'Pause animation',
  progress: (current, total) => `${current} of ${total}`,
  step: (step) => `Go to step ${step}`,
}

export const ptBR: TourLabels = {
  next: 'Próximo',
  previous: 'Voltar',
  skip: 'Pular',
  finish: 'Finalizar',
  examples: 'Exemplos',
  play: 'Reproduzir animação',
  pause: 'Pausar animação',
  progress: (current, total) => `${current} de ${total}`,
  step: (step) => `Ir para o passo ${step}`,
}
