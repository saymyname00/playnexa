export type Theme = "dark" | "light" | "system";

export function getStoredTheme(): Theme {
  return (localStorage.getItem("playnexa-theme") as Theme) || "system";
}

export function setStoredTheme(theme: Theme) {
  localStorage.setItem("playnexa-theme", theme);
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (theme === "light") {
    root.classList.add("light");
  } else if (theme === "dark") {
    root.classList.remove("light");
  } else {
    if (prefersDark) {
      root.classList.remove("light");
    } else {
      root.classList.add("light");
    }
  }
}
