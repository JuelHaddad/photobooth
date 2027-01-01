export interface StripDesign {
  id: string
  name: string
  background: string[] // one colour, or gradient stops from top to bottom
  ink: string
  accent: string
  confetti: string[] // empty = plain
  foil: string[] // gold gradient for the year, left to right (#rrggbb)
}
export interface Mode {
  id: string
  name: string
  greeting: string
  designs: StripDesign[]
  stickers: string[]
  background: { sky: [string, string, string]; sparks: string[] }
}
