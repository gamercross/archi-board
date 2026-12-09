// A to-do style board: scene cards, a gantt and decision charts only.
window.BOARD = {format: 1, title: 'Cards and time',
  frames: [
    {id: 'today', title: 'Today', layout: 'cards', aud: 'view'},
    {id: 'road', title: 'Road', layout: 'time'}
  ],
  cards: [{f: 'today', id: 'c1', n: 'First'}, {f: 'today', id: 'c2', n: 'Second'}],
  elements: [{f: 'road', id: 'pl_1', t: 'plateau', n: 'Now', col: 0}, {f: 'road', id: 'wp_1', t: 'wp', n: 'Do it', col: 0}],
  insights: [{id: 'status', type: 'bar', t: 'Status', unit: 'items', items: [['done', 1], ['todo', 1]], basis: ['fixture']}]
};
