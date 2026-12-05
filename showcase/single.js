// 공개 페이지(index.html)를 인터넷 없이 열리는 한 파일로 묶는다 — 더 보기의 "한 파일로 내려받기"(브라우저)와 node tools/build-showcase.mjs --single(터미널)이 같은 이 함수를 쓴다.
// html: 가벼운 index.html의 글 · text(길): 옆 파일의 글 · b64(길): 옆 그림을 base64로. 같은 원본이면 어디서 묶어도 같은 글이 나온다.
window.archiSingle = async (html, text, b64) => {
  const guard = s => s.replace(/<\/script/gi, '<\\/script'), MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' };
  const head = '<script id="archiLight">window.ARCHI_LIGHT = ', at = html.indexOf(head), end = html.indexOf(';</script>', at);
  if (at < 0 || end < 0) throw new Error('index.html에서 나중에 받는 것의 목록을 찾지 못했다');
  const L = JSON.parse(html.slice(at + head.length, end)), one = { one: true, img: {}, fonts: L.fonts };
  for (const [p, [u, w, h]] of Object.entries(L.img)) one.img[p] = [`data:${MIME[u.split('?')[0].split('.').pop().toLowerCase()]};base64,${await b64(u)}`, w, h];
  let files = ''; for (const [p, u] of Object.entries(L.files)) if (p !== L.diaFile) files += `<script type="text/plain" data-file="${p}">\n${guard(await text(u))}\n</script>\n`;
  const dia = `<script id="archiDiagram">\n${guard(await text(L.dia))}\n</script>\n`, eng = html.lastIndexOf('<script id="archiEngine">');
  return (html.slice(0, at) + files + head + JSON.stringify(one) + html.slice(end, eng) + dia + html.slice(eng)).replace('이 파일은 tools/build-showcase.mjs가 만든다', '인터넷 없이 열리는 한 파일 — 공개 페이지에서 내려받은 것이다. 새 판은 https://gamercross.github.io/archi-board/ 에 있다. 이 파일은 tools/build-showcase.mjs가 만든다');
};
