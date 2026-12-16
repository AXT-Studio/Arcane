---
title: Getting Started
description: AyaExpTech Arcane のインストールと基本的な使い方
---

AyaExpTech Arcane は、主に競技プログラミングに向けたデータ構造やアルゴリズムを提供する TypeScript ライブラリです。

## Install

本ライブラリは[JSR](https://jsr.io/@ayaexptech/arcane)にて公開されています。パッケージ名は `@ayaexptech/arcane` です。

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

> [!TIP]
> コードを直接コピペしないと使えない環境については、[AXT-AyaKoto/axt-arcane-bundler](https://github.com/AXT-AyaKoto/axt-arcane-bundler)を使用することができます。
> 自動で出典コメントが付与されるほか、JavaScriptへの変換(Type Stripping)を一緒に行う機能もあります。
> 詳細は[`AXT-AyaKoto/axt-arcane-bundler`のリポジトリ・README](https://github.com/AXT-AyaKoto/axt-arcane-bundler)などを参照してください。
