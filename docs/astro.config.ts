import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import rehypeKatex from "rehype-katex";
import remarkBreaks from "remark-breaks";
import remarkMath from "remark-math";
import starlightTypeDoc, { typeDocSidebarGroup } from "starlight-typedoc";
import { OptionDefaults } from "typedoc";

export default defineConfig({
    site: "https://axt-studio.github.io",
    base: "/Arcane",
    markdown: {
        remarkPlugins: [remarkMath, remarkBreaks],
        rehypePlugins: [rehypeKatex],
    },
    integrations: [
        starlight({
            title: "Arcane",
            favicon: "https://axtech.dev/icons/AyaExpTech/arcane.svg",
            components: {
                SiteTitle: "./src/components/SiteTitle.astro",
            },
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
            head: [
                {
                    tag: "link",
                    attrs: {
                        rel: "preconnect",
                        href: "https://fonts.googleapis.com",
                    },
                },
                {
                    tag: "link",
                    attrs: {
                        rel: "preconnect",
                        href: "https://fonts.gstatic.com",
                        crossorigin: "",
                    },
                },
                {
                    tag: "link",
                    attrs: {
                        rel: "stylesheet",
                        href: "https://fonts.googleapis.com/css2?family=M+PLUS+1:wght@400;500;600;700&family=M+PLUS+1+Code:wght@400;500;600;700&family=Ubuntu:ital,wght@0,400;0,500;0,700;1,400;1,700&display=swap",
                    },
                },
            ],
            customCss: ["katex/dist/katex.min.css", "./src/styles/custom.css"],
            plugins: [
                starlightTypeDoc({
                    entryPoints: ["../src/mod.ts"],
                    tsconfig: "./tsconfig.typedoc.json",
                    output: "api",
                    watch: process.argv.includes("dev"),
                    sidebar: {
                        label: "API Reference",
                        collapsed: true,
                    },
                    typeDoc: {
                        blockTags: [...OptionDefaults.blockTags, "@yields"],
                        useCodeBlocks: true,
                        parametersFormat: "table",
                        classPropertiesFormat: "table",
                        interfacePropertiesFormat: "table",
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
