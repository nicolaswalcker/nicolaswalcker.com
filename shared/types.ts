export interface PostSummary {
  id: string
  slug: string
  title: string
  description: string
  date: string
  draft: boolean
  minRead: number
  author: string | null
}

export interface PostDTO extends PostSummary {
  content: string
  html: string
}
