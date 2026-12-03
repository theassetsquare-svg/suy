/**
 * 옛 주소(satt-bhj.pages.dev) 로 들어온 요청을 새 주소(d.nolcool.com) 로 301 보낸다.
 *
 * 왜 _redirects 가 아니라 Function 인가
 *   두 주소는 같은 Cloudflare Pages 프로젝트다. _redirects 는 **경로만** 보고
 *   호스트를 구분하지 못하므로, 거기에 규칙을 넣으면 d.nolcool.com 도 자기 자신으로
 *   끝없이 되돌게 된다. 호스트를 보고 판단하려면 Function 이어야 한다.
 *
 * 규칙
 *   · 호스트가 *.pages.dev 일 때만 옮긴다. d.nolcool.com 은 그대로 통과시킨다.
 *   · 경로·쿼리는 그대로 유지한다 (/local/x?a=1 → https://d.nolcool.com/local/x?a=1)
 *   · 301(영구 이동) — 네이버·구글에 "주소가 완전히 바뀌었다"고 알린다.
 */
const NEW_HOST = 'd.nolcool.com';


/* NW-HIDE-INTERNAL-v1 — 집안 문서는 밖으로 내보내지 않는다(2026-09-07).
   저장소 뿌리가 곧 배포 뿌리라 /CLAUDE.md · /README.md · /GEMINI.md · /package.json · /skills-lock.json ·
   /src/….template 이 그대로 200 으로 나가고 있었다. 파일은 그대로 두고 응답만 404 로 막는다.
   NW-HIDE-INTERNAL-v2(2026-10-25): /scripts/·/tools/·/docs/·/skills/·/.claude/ 같은 집안 폴더와 점으로 시작하는 주소도 200 으로 나가고 있었다 — 같이 404(/.well-known/ 은 그대로) · 지운 파일도 404. */
const 집안이름 = ['/claude.md', '/gemini.md', '/agents.md', '/readme.md', '/package.json', '/package-lock.json', '/skills-lock.json'];
const 집안폴더 = ["src", "tools", "functions"];
const 지운파일 = [];
function 집안인가(p) { const q = String(p).toLowerCase(); const 첫 = q.split('/')[1] || ''; if (집안이름.includes(q) || 지운파일.includes(q)) return true; if (q.length > 첫.length + 1 && 집안폴더.includes(첫)) return true; return 첫.length > 1 && 첫.startsWith('.') && 첫 !== '.well-known'; }
/* [폐기 404 — 시작] state/indexnow-removed.json 에서 도구가 채움. 손으로 고치지 않음 */
const REMOVED_PATHS = new Set(["/area/age-1","/area/age-6","/area/age-7","/area/booking-1","/area/booking-6","/area/booking-7","/area/booking-8","/area/doksan-gukbinkwan-1","/area/doksan-gukbinkwan-6","/area/doksan-gukbinkwan-7","/area/doksan-gukbinkwan-8","/area/guide-1","/area/guide-6","/area/guide-7","/area/guide-8","/area/hall-1","/area/hall-6","/area/hall-7","/area/hall-8","/area/local-1","/area/local-6","/area/local-7","/area/local-8","/area/location-1","/area/location-6","/area/location-7","/area/location-8","/area/parking-1","/area/parking-6","/area/parking-7","/area/parking-8","/area/time-1","/area/time-6","/area/time-7","/area/time-8","/area/why-1","/area/why-6","/area/why-7","/area/why-8","/faq-1","/faq-6","/faq-7","/first-1","/first-6","/first-7","/first-8","/hall/ansan-hit-night","/hall/ansan-hit-night-5","/hall/ansan-hit-night-6","/hall/bupyeong-kiss-night-1","/hall/bupyeong-kiss-night-4","/hall/bupyeong-kiss-night-5","/hall/bupyeong-kiss-night-6","/hall/cheongju-hobak-night","/hall/daejeon-one-night","/hall/gildong-chance-night","/hall/ilsan-shampoo-night","/hall/osan-hobak-night","/hall/paju-skydome-night","/hall/sangbong-hangukgwan-night","/hall/sangbong-hangukgwan-night-5","/hall/sangbong-hangukgwan-night-6","/hall/sillim-grandprix-night","/hall/sillim-grandprix-night-5","/hall/sillim-grandprix-night-6","/hall/suwon-chancedome-night","/hall/suwon-korea-night","/hall/suwon-korea-night-5","/hall/suwon-korea-night-6","/hall/suwon-korea-night-7","/hall/ulsan-newworld-night","/hall/ulsan-newworld-night-4","/hall/ulsan-newworld-night-5","/hall/yeongdeungpo-terminal-night","/night","/night-10","/night-9"]);
/* [폐기 404 — 끝] */
export async function onRequest(context) {
  if (집안인가(new URL(context.request.url).pathname)) return new Response("Not Found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" } });

  const url = new URL(context.request.url);
  if (REMOVED_PATHS.has(url.pathname.replace(/\/+$/, '') || '/')) { const nf = await context.env.ASSETS.fetch(new URL('/404.html', url.origin)); return new Response(nf.ok ? nf.body : 'Not Found', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }); } // 폐기 쪽 404(엣지 잔상 차단)

  if (url.hostname.endsWith('.pages.dev')) {
    url.protocol = 'https:';
    url.hostname = NEW_HOST;
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }

  // 새 주소로 들어온 요청은 평소대로 파일을 내보낸다.
  return context.next();
}
