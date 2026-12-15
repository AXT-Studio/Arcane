---
title: Getting Started
description: AyaExpTech Arcane のインストールと基本的な使い方
---

AyaExpTech Arcane は、主に競技プログラミングに向けたデータ構造やアルゴリズムを提供する TypeScript ライブラリです。

## インストール

本ライブラリは JSR にて公開されています。パッケージ名は `@ayaexptech/arcane` です。

### npm / pnpm / Bun / Vite+

```sh
npx jsr add @ayaexptech/arcane
pnpm add jsr:@ayaexptech/arcane
bunx jsr add @ayaexptech/arcane
vp add jsr:@ayaexptech/arcane
```

```ts
import * as arcane from "@ayaexptech/arcane";
import { BinarySearch } from "@ayaexptech/arcane";
```

### Web (via esm.sh CDN)

```js
import * as arcane from "https://esm.sh/jsr/@ayaexptech/arcane";
import { BinarySearch } from "https://esm.sh/jsr/@ayaexptech/arcane";
```
