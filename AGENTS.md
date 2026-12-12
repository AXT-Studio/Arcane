## Use Vite+

This project is using Vite+, which wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite.
Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.
Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

`vp <name>` runs a built-in command.
`vp run <name>` runs a `package.json` script or a `vite.config.ts` task.
Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things.
Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

- Run `vp run dev:chrome` or `vp run dev:firefox` to start development server.
- Run `vp install` after pulling remote changes and before getting started.
- Run `vp check` to format, lint, type check.
- Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
