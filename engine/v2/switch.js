/*! archi-board engine v2 (skeleton) — opt-in switch. MIT License
 * A board page that loads this file before engine/v1/board.js opens in the v2 shell only when its address has ?engine=2.
 * Without ?engine=2 it does nothing and the v1 engine opens exactly as before.
 *   <script src="…/engine/v2/switch.js"></script>   (after board-data.js, before engine/v1/board.js)
 */
(function () {
  'use strict';
  var here; try { here = new URL(location.href); } catch (e) { return; }
  if (here.searchParams.get('engine') !== '2') return;
  var me = document.currentScript && document.currentScript.src; if (!me) return;
  here.searchParams.delete('engine');
  var shell = new URL('index.html', me);
  shell.searchParams.set('board', here.origin + here.pathname + here.search);
  if (here.searchParams.get('lang')) shell.searchParams.set('lang', here.searchParams.get('lang'));
  shell.hash = here.hash; // a v2 address (#s=…) carries over
  window.ARCHI_V2 = true;
  location.replace(shell.href);
})();
