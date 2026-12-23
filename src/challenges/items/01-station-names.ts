import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'station-names',
  order: 1,
  title: 'Station roll call',
  difficulty: 'intro',
  topic: 'SELECT',
  prompt:
    'List the name of every station in the network. Return a single column named name. Row order does not matter.',
  hints: [
    'The stations table holds one row per station.',
    'Name the column you want after SELECT, then name the table after FROM.',
  ],
  solution: 'SELECT name FROM stations;',
  orderMatters: false,
}

export default challenge
