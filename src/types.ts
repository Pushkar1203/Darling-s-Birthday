export type Photo = {
  id: string
  url: string
  name: string
}

export type FilmConfig = {
  herName: string
  fromName: string
  message: string
  photos: Photo[]
}
