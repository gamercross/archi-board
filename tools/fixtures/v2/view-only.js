// A board with only front pictures (engine 1.2): one wide picture and one chain of steps, plus a placement override.
window.BOARD = {format: 1, title: 'Front only', lang: 'en',
  frames: [
    {id: 'big', title: 'How it works', layout: 'view'},
    {id: 'trip', title: 'Three steps', layout: 'view'},
    {id: 'where', title: 'Where it lives', layout: 'view', step: 'place'}
  ],
  elements: [
    {f: 'big', id: 'v_u', t: 'bactor', n: 'Busy person'}, {f: 'big', id: 'v_s', t: 'bservice', n: 'Notes'}, {f: 'big', id: 'v_w', t: 'bprocess', n: 'Write'},
    {f: 'big', id: 'v_a', t: 'acomp', n: 'App'}, {f: 'big', id: 'v_d', t: 'dobject', n: 'Note'},
    {f: 'trip', id: 't_e', t: 'bevent', n: 'Idea'}, {f: 'trip', id: 't_1', t: 'bprocess', n: 'Write'}, {f: 'trip', id: 't_2', t: 'bprocess', n: 'Save'},
    {f: 'where', id: 'w_a', t: 'acomp', n: 'App'}
  ]
};
