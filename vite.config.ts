import babel from "@rolldown/plugin-babel";
import { defineConfig } from "vite";

export default defineConfig({
  server: {
    allowedHosts: [".ngrok-free.app"],
  },
  plugins: [
    babel({
      presets: [
        {
          preset: () => ({
            plugins: [
              ["@babel/plugin-proposal-decorators", { version: "2023-11" }],
            ],
          }),
          rolldown: {
            // Only run this transform if the file contains a decorator.
            filter: {
              code: "@",
            },
          },
        },
      ],
    }),
  ],
  build: {
    rolldownOptions: {
      output: {
        minify: false,
      },
    },
  },
});
