/* =============================================================
   영칼로리포케 제주점 GRAND OPEN — script.js
   ============================================================= */

/* ---------- 수정용 설정값 ---------- */
const CONFIG = {
  // 네이버 지도 매장 링크 (여기만 바꾸면 페이지의 모든 지도 버튼에 적용)
  naverMapUrl: "https://naver.me/xXnVjv9O",
  // 공유 시 표시될 제목/문구
  shareTitle: "영칼로리포케 제주점 GRAND OPEN",
  shareText: "혼저옵서예! 오직 3일간, 매일 20그릇 한정 지정 포케 50% OFF 🍊",
};

// JS 동작 표시 (CSS에서 등장 모션 초기 상태를 이 클래스 기준으로 적용)
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  splitTitle();
  setMapLinks();
  initReveal();
  initShare();
  initDockInvert();
});

/* ---------- GRAND OPEN 글자 분리 (글자별 등장 애니메이션용) ---------- */
function splitTitle() {
  let index = 0;
  document.querySelectorAll(".hero__title .split").forEach((line) => {
    const text = line.textContent.trim();
    line.textContent = "";
    line.setAttribute("aria-hidden", "true");
    [...text].forEach((ch) => {
      const span = document.createElement("span");
      span.className = "char";
      span.textContent = ch;
      span.style.setProperty("--i", index++);
      line.appendChild(span);
    });
  });
  // 스크린리더용 원문 유지
  const title = document.querySelector(".hero__title");
  if (title) title.setAttribute("aria-label", "GRAND OPEN!");
}

/* ---------- 지도 링크 일괄 적용 ----------
   CONFIG.naverMapUrl 이 비어 있으면 index.html 에 적힌 href 를 그대로 사용 */
function setMapLinks() {
  if (!CONFIG.naverMapUrl) return;
  document.querySelectorAll(".js-map-link").forEach((a) => {
    a.href = CONFIG.naverMapUrl;
  });
}

/* ---------- 스크롤 등장 효과 ---------- */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  items.forEach((el) => io.observe(el));
}

/* ---------- 공유하기 (모바일 기본 공유 → 미지원 시 링크 복사) ---------- */
function initShare() {
  const btn = document.querySelector(".js-share");
  if (!btn) return;

  btn.addEventListener("click", async () => {
    const data = { title: CONFIG.shareTitle, text: CONFIG.shareText, url: location.href };

    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return; // 사용자가 공유창을 닫은 경우
      }
    }
    const ok = await copyText(location.href);
    showToast(ok ? "이벤트 링크가 복사되었어요!" : "링크 복사에 실패했어요. 주소창의 링크를 복사해주세요.");
  });
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* 아래 대체 방식 시도 */ }
  // 구형 브라우저 대체 방식
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}

let toastTimer;
function showToast(msg) {
  const toast = document.querySelector(".toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2200);
}

/* ---------- 하단 고정 CTA: 감귤·현무암 배경 섹션 위에서는 화이트로 반전 ---------- */
function initDockInvert() {
  const dock = document.querySelector(".dock");
  const darkSections = document.querySelectorAll(".day--1, .day--3, .visit");
  if (!dock || !("IntersectionObserver" in window)) return;

  const visible = new Set();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      dock.classList.toggle("is-inverted", visible.size > 0);
    },
    // 화면 하단 10% 영역(CTA 위치)과 겹치는지 감지
    { rootMargin: "-90% 0px 0px 0px", threshold: 0 }
  );
  darkSections.forEach((s) => io.observe(s));
}
