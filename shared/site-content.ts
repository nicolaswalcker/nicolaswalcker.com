// conteúdo estático do site — edite os campos abaixo à vontade
export const profile = {
  name: 'Nicolas Walcker',
  handle: 'nicolaswalcker',
  host: 'nicolaswalcker.com',
  role: 'Desenvolvedor frontend',
  tagline: 'jogo de akali, implemento muitas coisas e não sei vender nada',
}

export const prompt = `~ $`

// nome em ascii art (figlet-style) — hero da home
export const asciiArt = [
  '        _              _',
  ' _ __  (_)  ___   ___   | |  __ _   ___',
  '| \'_ \\ | | / __| / _ \\  | | / _` | / __|',
  '| | | || || (__ | (_) | | || (_| | \\__ \\',
  '|_| |_||_| \\___| \\___/  |_| \\__,_| |___/',
]

export const about = [
  'fiz ensino técnico em análises químicas e meu plano era cursar engenharia química na faculdade.',
  'ao não conseguir entrar no curso que eu queria, fui para ciência da computação na UFES.',
  'hoje já fazem mais de 5 anos que trabalho com o que eu amo e tento construir algumas coisinhas sozinho também',
]

export const system: [string, string][] = [
  ['role', 'desenvolvedor frontend'],
  ['os', 'ubuntu 26.04'],
  ['editor', 'vs code'],
  ['terminal', 'warp'],
  ['ai setup', 'opencode + openrouter'],
  ['shell', 'zsh + starship'],
  ['font', 'dank mono'],
  ['stack', 'vue · nuxt · typescript'],
  ['uptime', '27 anos'],
  ['comida favorita', 'undefined'],
  ['locale', 'Guriri, Brasil'],
]

// rotina.txt — `value` linka quando tem `href`, `note` aparece como comentário # do lado
export interface NowEntry {
  key: string
  value: string
  href?: string
  note?: string
}

export const now: NowEntry[] = [
  { key: 'trabalho', value: 'frontend na olik', href: 'https://olik.com.br/' },
  {
    key: 'construindo',
    value: 'alugai',
    href: 'https://appalugai.com.br/',
    note: 'marketplace de moradias estudantis',
  },
  { key: 'aprendendo', value: 'arquitetura de projetos com ia e culinária italiana' },
]

// "jogando" vem da steam em runtime (composable useNowPlaying)

// linha de download no pane .config — coloque o arquivo em public/
export const curriculum = {
  label: 'currículo',
  href: '/curriculo.pdf',
}

// recreio.md — preencha com os jogos que você gosta
export interface Game {
  name: string
  note?: string
}

export const games: Game[] = [
  { name: 'path of exile 1', note: 'toxic rain pathfinder' },
  { name: 'path of exile 2', note: 'lightning spear amazon' },
  { name: 'last epoch', note: 'blade dancer' },
]

// outras coisas que gosto — chips no pane recreio.md
export const hobbies = [
  'futebol',
  'e-sports',
  'carros',
  'culinária',
]

// playlists/ — fallback estático enquanto a api do spotify não estiver autorizada
// (com autorização, o pane lista suas playlists reais via /api/playlists)
export interface Playlist {
  label: string
  href: string
}

export const playlists: Playlist[] = [
  { label: 'minha playlist', href: 'https://open.spotify.com/playlist/' },
]
