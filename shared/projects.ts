export type ProjectCategory = 'app' | 'site' | 'cli' | 'lib' | 'game'

export interface Project {
  category: ProjectCategory
  name: string
  description: string
  year: number
  /** site/demo público — renderiza o botão de abrir quando aplicável */
  url?: string
  /** código-fonte no github */
  repo?: string
}

// edite/adicione seus projetos aqui — a listagem usa esta ordem.
export const projects: Project[] = [
  {
    category: 'site',
    name: 'alugai',
    description: 'Marketplace de moradias estudantis',
    year: 2025,
    url: 'https://appalugai.com.br/',
  },
  {
    category: 'site',
    name: 'talkbase',
    description: 'Gerenciador de materiais de eventos',
    year: 2025,
    url: 'https://talkbase.cc',
  },
]
