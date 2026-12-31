import type { Mode } from './types'

export const newyear: Mode = {
  id: 'newyear',
  name: "New Year's",
  greeting: 'Happy New Year',
  stickers: ['hat', 'crown', 'shades', 'bow', 'heart', 'star', 'sparkle', 'gem', 'balloon', 'firework', 'popper', 'disco', 'moon', 'dove'],
  background: {
    sky: ['#070d22', '#0f1b40', '#23274f'],
    sparks: ['#f3dfae', '#d9b365', '#fff6df', '#c9a0a0'],
  },
  designs: [
    { id: 'midnight', name: 'Midnight', background: ['#0a1230', '#1a2552'], ink: '#f8ecd0', accent: '#dcb768', confetti: ['#dcb768', '#f8ecd0', '#8f9cc9'] },
    { id: 'champagne', name: 'Champagne', background: ['#f9efda', '#ecd6a8'], ink: '#3d2f18', accent: '#94692a', confetti: ['#b98d3f', '#ffffff', '#d8b26a'] },
    { id: 'party', name: 'Confetti', background: ['#fffdf8'], ink: '#1b2447', accent: '#b1473f', confetti: ['#b1473f', '#d9a441', '#2f5d8c', '#4d8a6e'] },
    { id: 'black', name: 'Black tie', background: ['#121212'], ink: '#ffffff', accent: '#dcb768', confetti: [] },
    { id: 'white', name: 'Classic', background: ['#ffffff'], ink: '#1c1c1c', accent: '#7b6a48', confetti: [] },
  ],
}
