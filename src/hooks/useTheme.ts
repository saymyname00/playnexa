import { useState, useEffect } from "react";
import { Theme, getStoredTheme, setStoredTheme, applyTheme } from "@/lib/theme";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getStoredTheme);

  useEffect(() => {
    applyTheme(theme);
    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => applyTheme("system");
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [theme]);

  const changeTheme = (t: Theme) => {
    setTheme(t);
    setStoredTheme(t);
  };

  return { theme, setTheme: changeTheme };
}
