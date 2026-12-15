# AyaExpTech Arcane

<p align="center">
  <img width="256" height="256" src="https://axtech.dev/icons/AyaExpTech/arcane.svg" />
</p>

AyaExpTech Arcane (`/éɪéksték ɑːkéin/`のように発音)は、主に競技プログラミングに向けた、データ構造やアルゴリズムを提供するTypeScriptライブラリです。

## License

copyright (c) 2026- **Ayasaka-Koto (AyaExpTech)**.  
This project is licensed under the **Zero-Clause BSD License**. See the [LICENSE](./LICENSE) file for details.

> [!NOTE]
> 必須ではないですが、もし本ライブラリが役に立ったのであれば、謝辞等で本ライブラリに言及していただけると嬉しいです。
> ただし、これはあくまで任意のお願いであり、ライセンス上の条件ではありません。
>
> Attribution is appreciated, but not required.
> If you find this project useful, a mention or a link to this repository would make me happy.
> This is a non-binding request, not a condition of the license.

> [!NOTE]
> このリポジトリは、ライブラリ本体を(ほぼ)人間が、それ以外を概ねAI Agentsが制作しています。
>
> - `src/`内の各ファイルは、原則として人間(Ayasaka-Koto)が作成しています。ただし、以下の例外を含みます
>     - 数行程度の自明な実装で、人間が書いてもAIが書いても同じコードを書くであろうと予想し、実際そうであったもの ("リッチなコピペ"としての利用)
>     - 一部のJSDoc `@example`のコード
>     - 各ファイルのコードを実装するための、アルゴリズムなどの学習
> - `tests/`内の各ファイルは、AI Agentsを用いて作成し、一部人の手を加えています
> - `docs/`内の各ファイルは、その仕組みをAI Agentsを用いて構築し、ドキュメント文章を人力で執筆しています

## Usage

以下のリソースを参照してください。

- [ドキュメントサイト (GitHub Pages)](https://axt-studio.github.io/Arcane/)
- JSDocコメント
- [JSRのドキュメントページ](https://jsr.io/@ayaexptech/arcane/doc)

## Usage

[JSRのドキュメントページ](https://jsr.io/@ayaexptech/arcane/doc)及びJSDocコメントを参照してください。

## Installation

このライブラリはJSRにて公開されています。パッケージ名は[`@ayaexptech/arcane`](https://jsr.io/@ayaexptech/arcane)です。

- Web (via esm.sh CDN)
    ```js
    import * as arcane from "https://esm.sh/jsr/@ayaexptech/arcane";
    import { BinarySearch } from "https://esm.sh/jsr/@ayaexptech/arcane";
    ```
- npm, pnpm, Bun, Vite+
    ```sh
    npx jsr add @ayaexptech/arcane
    pnpm add jsr:@ayaexptech/arcane
    bunx jsr add @ayaexptech/arcane
    vp add jsr:@ayaexptech/arcane # pnpm 10.9以降、もしくはyarn 4.9以降に委譲される場合に限る
    ```
    ```ts
    import * as arcane from "@ayaexptech/arcane";
    import { BinarySearch } from "@ayaexptech/arcane";
    ```

> [!TIP]
> コードを直接コピペしないと使えない環境については、[AXT-AyaKoto/axt-arcane-bundler](https://github.com/AXT-AyaKoto/axt-arcane-bundler)を使用することができます。  
> 自動で出典コメントが付与されるほか、JavaScriptへの変換(Type Stripping)を一緒に行う機能もあります。
> 詳細は[`AXT-AyaKoto/axt-arcane-bundler`のリポジトリ・README](https://github.com/AXT-AyaKoto/axt-arcane-bundler)などを参照してください。

## Contributing

- バグ報告: [GitHub Issues](https://github.com/AXT-Studio/Arcane/issues)
- Pull Request: このリポジトリは作者の学習を兼ねたプロジェクトです。原則としてPull Requestは受け付けていません。ご了承ください。

### Developing

以下は開発者(Ayasaka-Koto)向けのメモです。

- Vite+入れてるので`vp fmt`, `vp lint`, `vp test`, `vp check`が使えます
- Check Slow-type: `vp run test:jsr`
- Self-documentation Dev Server: `vp -C docs run dev`
- JSR Docs Preview: `vp run test:doc`
