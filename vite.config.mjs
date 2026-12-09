import { readFileSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const { homepage } = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
);
const base = new URL(homepage).pathname.replace(/\/?$/, "/");

export default defineConfig(({ mode }) => {
  // Only the API host is public. Keep Atlas credentials and all other
  // service settings on the server.
  const env = loadEnv(mode, process.cwd(), [
    "VITE_API_URL",
    "REACT_APP_API_URL",
  ]);
  return {
    base,
    plugins: [react()],
    envPrefix: [],
    define: {
      "import.meta.env.VITE_API_URL": JSON.stringify(
        env.VITE_API_URL || env.REACT_APP_API_URL || "",
      ),
    },
    build: { outDir: "build" },
    test: { environment: "happy-dom", setupFiles: ["./src/setupTests.js"] },
  };
});
