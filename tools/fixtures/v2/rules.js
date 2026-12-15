// A board that walks the frame rules of engine/v2/steps.js one by one (stage 1 — "tidy the step table"):
// the opening frame named by `start` is the one-page picture even when it is not the first frame, other front pictures go by the layer
// they draw most, a layered frame with no layer holding half is the layered view, a frame with only flowcharts is an order frame,
// cards follow their diagrams, and `step` wins over every guess. One title carries a `|` and a line break for the table's cells.
window.BOARD = {format: 1, title: 'Rules | one of each\nboard', start: 'big',
  frames: [
    {id: 'trip', title: 'Three steps', layout: 'view'},
    {id: 'big', title: 'How it works', layout: 'view'},
    {id: 'keep', title: 'Where notes stay', layout: 'view'},
    {id: 'bare', title: 'An empty picture', layout: 'view'},
    {id: 'stack', title: 'Layer by layer'},
    {id: 'goals', title: 'Goals'},
    {id: 'flows', title: 'Flowcharts'},
    {id: 'blank', title: 'Nothing yet'},
    {id: 'models', title: 'Standard diagrams', layout: 'cards'},
    {id: 'scenes', title: 'First minute', layout: 'cards'},
    {id: 'said', title: 'What was decided', layout: 'cards', step: 'judge'},
    {id: 'path', title: 'From a word to a board', layout: 'view', step: 'order'}
  ],
  elements: [
    {f: 'trip', id: 't_1', t: 'bprocess', n: 'Write'}, {f: 'trip', id: 't_2', t: 'bprocess', n: 'Save'}, {f: 'trip', id: 't_a', t: 'acomp', n: 'App'},
    {f: 'big', id: 'b_1', t: 'bprocess', n: 'Write'}, {f: 'big', id: 'b_2', t: 'bprocess', n: 'Save'}, {f: 'big', id: 'b_3', t: 'bprocess', n: 'Find'}, {f: 'big', id: 'b_u', t: 'bactor', n: 'Busy person'},
    {f: 'keep', id: 'k_d', t: 'dobject', n: 'Note'}, {f: 'keep', id: 'k_e', t: 'dobject', n: 'Tag'}, {f: 'keep', id: 'k_a', t: 'acomp', n: 'App'}, {f: 'keep', id: 'k_u', t: 'bactor', n: 'Busy person'}, {f: 'keep', id: 'k_n', t: 'node', n: 'Phone'},
    {f: 'stack', id: 's_g', t: 'goal', n: 'Keep notes'}, {f: 'stack', id: 's_h', t: 'goal', n: 'Find notes'}, {f: 'stack', id: 's_n', t: 'node', n: 'Server'}, {f: 'stack', id: 's_m', t: 'node', n: 'Phone'}, {f: 'stack', id: 's_d', t: 'dobject', n: 'Note'},
    ['goals', 'g_1', 'goal', 'Never lose text'], ['goals', 'g_a', 'acomp', 'App'],
    {f: 'path', id: 'p_a', t: 'acomp', n: 'Skill'}, {f: 'path', id: 'p_b', t: 'acomp', n: 'Checker'}, {f: 'path', id: 'p_u', t: 'bactor', n: 'Writer'}
  ],
  usecases: [{id: 'save', f: 'flows', s: 'Save', t: 'Save a note', lanes: [], steps: []}],
  diagrams: {
    cls: {type: 'class', t: 'Classes', nodes: [{id: 'note', n: 'Note'}]},
    cls2: {type: 'class', nodes: [{id: 'tag', n: 'Tag'}]},
    seq: {type: 'sequence', of: 'save'},
    er: {type: 'er', t: 'Tables', step: 'build', nodes: [{id: 'note', n: 'note'}]}
  },
  cards: [
    {f: 'models', id: 'm_1', n: 'Classes', dia: 'cls'}, {f: 'models', id: 'm_2', n: 'More classes', dia: ['cls2']}, {f: 'models', id: 'm_3', n: 'Sequence', dia: 'seq'},
    {f: 'scenes', id: 'c_1', n: 'Open', to: ['c_2']}, {f: 'scenes', id: 'c_2', n: 'Write'},
    {f: 'said', id: 'd_1', n: 'One file per board'}
  ]
};
