const STORAGE_KEY = "theme";

/** 첫 화면을 그리기 전에 저장된 테마를 적용하는 인라인 스크립트다. */
export const themeScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

/**
 * 화이트와 블랙을 바꾼다.
 * 고른 테마가 시스템 설정과 같으면 저장값을 지워 다시 시스템 설정을 따른다.
 */
export function toggleTheme() {
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  const current = root.dataset.theme ?? system;
  const next = current === "dark" ? "light" : "dark";
  const followSystem = next === system;

  if (followSystem) delete root.dataset.theme;
  else root.dataset.theme = next;

  try {
    if (followSystem) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, next);
  } catch {
    return;
  }
}

/** 시스템 설정이나 버튼으로 테마가 바뀔 때마다 알린다. */
export function subscribeTheme(onChange: () => void) {
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const observer = new MutationObserver(onChange);
  system.addEventListener("change", onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  return () => {
    system.removeEventListener("change", onChange);
    observer.disconnect();
  };
}
