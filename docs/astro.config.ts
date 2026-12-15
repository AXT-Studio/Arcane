import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import starlightTypeDoc, { typeDocSidebarGroup } from "starlight-typedoc";
import { OptionDefaults } from "typedoc";

export default defineConfig({
    site: "https://axt-studio.github.io",
    base: "/Arcane",
    markdown: {
        remarkPlugins: [remarkMath],
        rehypePlugins: [rehypeKatex],
    },
    integrations: [
        starlight({
            title: "Arcane",
            defaultLocale: "root",
            locales: {
                root: {
                    label: "日本語",
                    lang: "ja",
                },
            },
            social: [
                {
                    icon: "github",
                    label: "GitHub",
                    href: "https://github.com/AXT-Studio/Arcane",
                },
            ],
            customCss: ["katex/dist/katex.min.css"],
            plugins: [
                starlightTypeDoc({
                    entryPoints: ["../src/mod.ts"],
                    tsconfig: "./tsconfig.typedoc.json",
                    output: "api",
                    sidebar: {
                        label: "API Reference",
                        collapsed: true,
                    },
                    typeDoc: {
                        blockTags: [...OptionDefaults.blockTags, "@yields"],
                    },
                }),
            ],
            sidebar: [
                {
                    label: "Guides",
                    items: [{ label: "Getting Started", slug: "guides/getting-started" }],
                },
                typeDocSidebarGroup,
            ],
        }),
    ],
});
