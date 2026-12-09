// An engine-1.0-shaped board: layered rows, a main loop, object and data maps. No front pictures, no requirements, no diagrams.
window.BOARD = {format: 1, title: 'Old 1.0 board',
  frames: [
    {id: 'loop', title: 'Main loop', layout: 'ring', main: true, ring: ['bp_a', 'bp_b'], center: ['ba_u']},
    {id: 'goals', title: 'Goals'}, {id: 'parts', title: 'Parts'}, {id: 'run', title: 'Where it runs'},
    {id: 'objects', title: 'Objects', layout: 'objects'}, {id: 'data', title: 'Data', layout: 'datamap'}
  ],
  elements: [
    ['loop', 'ba_u', 'bactor', 'User'], ['loop', 'bp_a', 'bprocess', 'Write'], ['loop', 'bp_b', 'bprocess', 'Save'],
    ['goals', 'g_1', 'goal', 'Keep notes'], ['goals', 'p_1', 'principle', 'Never lose text'],
    ['parts', 'ac_web', 'acomp', 'Web page'], ['parts', 'ac_api', 'acomp', 'API'],
    ['run', 'n_srv', 'node', 'Server'], ['run', 'ts_db', 'tservice', 'Database']
  ],
  relations: [['bp_a', 'bp_b', 'triggering'], ['ac_api', 'g_1', 'realization']],
  objectMap: {objects: {ac_web: {name: 'Web page'}, ac_api: {name: 'API'}}},
  dataMap: {stores: [{id: 's_db', n: 'Database'}], data: [{id: 'd_note', n: 'Note', st: 's_db'}]}
};
