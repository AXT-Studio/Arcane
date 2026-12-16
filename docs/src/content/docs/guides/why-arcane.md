---
title: Why Arcane?
description: AyaExpTech Arcaneを選ぶ理由
---

“AyaExpTech Arcane” (`/éɪéksték ɑːkéin/`のように発音)は、様々なデータ構造やアルゴリズムを提供するTypeScriptライブラリです。
Arcaneは、TypeScript・JavaScriptプログラマーに、時間計算量の最適化されたロジックを容易に扱うための方法を提供します。
大量のデータを高速に扱うプログラムを書く必要があるなら、その補助にArcaneを用いることはとても良い選択肢です。

## Raison d'être: JS標準の不足とその補完

**JavaScriptは、その標準仕様に連想配列以外のデータ構造を持っていません。**
`Array`の実体が数値文字列をキーとする連想配列であるように、JavaScriptのほとんどのクラスは、連想配列をそれっぽく振る舞わせているだけなのです。
それゆえに、JavaScript標準をそのまま使った実装を行うと、他言語より効率の悪いプログラムを作成してしまうことがよくあります。

例として適任なのは「キュー」の実装でしょう。
JavaScript標準の`Array`には`push()`と`shift()`があるため、これをキューとして使うことはできます。
しかし、大量の操作をするとどうなるでしょうか？実際にベンチマークを取ってみると、以下のように実行時間がおおよそ放物線に近い形で伸びていきます。

```mermaid
%%{init: {'themeVariables': {'xyChart': {'plotColorPalette': '#ef4444, #3b82f6, #10b981'}}}}%%
xychart-beta
    title "Queue Operation Benchmarks (Average of 10 Runs)"
    x-axis "Operations (Thousands)" 10 --> 300
    y-axis "Execution Time (ms)" 0 --> 1300
    line "JS/TS Array" [0.39, 0.78, 6.79, 20.94, 37.26, 54.76, 74.59, 97.71, 117.49, 141.63, 171.65, 205.02, 247.62, 290.95, 326.49, 369.5, 409.96, 458.96, 513.83, 565.91, 621.79, 732.43, 776.27, 802.12, 937.63, 984.0, 1037.47, 1136.77, 1197.42, 1285.29]
    line "Arcane Deque" [0.29, 0.66, 0.83, 1.24, 1.9, 1.91, 2.47, 2.6, 3.04, 2.92, 3.42, 4.73, 4.17, 5.29, 5.36, 5.37, 6.39, 5.72, 5.81, 6.94, 6.97, 7.26, 7.31, 7.91, 8.07, 8.3, 8.59, 9.33, 9.87, 10.08]
    line "Python deque (参考)" [1.03, 2.09, 3.07, 4.02, 5.07, 6.13, 7.18, 8.13, 9.52, 10.64, 11.72, 12.86, 14.12, 14.9, 15.77, 17.33, 18.16, 19.19, 20.22, 20.89, 22.31, 23.49, 24.66, 25.72, 26.85, 27.61, 28.8, 29.52, 30.61, 31.75]
```

<details>
<summary>補足: ベンチマークの方法について</summary>

実行時間を計測した操作の内容は、次を$N$回繰り返すというものです。

- 現在のキューの長さを$L$とする
- $0$以上$1$未満のランダムな実数を得て、それを$r$とする
- もし、$\frac{L}{N} < r$なら、キューの先頭を取り出す
- そうでなければ、ランダムな64bit浮動小数点数をキューの末尾に加える

ベンチマークスクリプトはGemini 4 Neonによって作成され、Gemini Taskに割り当てられた仮想環境内で実行されました。
CPUはIntel Xeon Platinum 8481C (2 vCPU)、ランタイムはNode.js v18.20.4・Python 3.11.2です。

</details>

扱うデータの量が少ない場合はJS標準の`Array`を使っても大きな問題にはならないでしょう。
しかし、もし扱うデータの量が数万〜数十万になるのであれば、容易に大きな性能差が表れることになります。

Arcaneの`Deque`は、先のベンチマークでも分かる通りデータの増加に対して強い耐性を持っています。
JS標準による実装からArcaneに収録されている適切なclassに置き換えるだけで、とくに扱うデータの量が多いプログラムについて劇的な性能改善を得ることができるのです。

実は、Arcaneに収録されているアルゴリズム・データ構造の多くは、他の言語では言語標準として用意されているものです。以下にいくつか例をあげてみます。

- [`BinaryHeap`](./../../api/classes/binaryheap/)は、C++の`std::priority_queue`、Pythonの`heapq`などに相当します
- [`Treap`](./../../api/classes/binaryheap/)は、C++の`std::map`、Javaの`TreeSet`などに相当します

これを踏まえると、Arcaneを「JS標準に不足しているアルゴリズムやデータ構造を補うライブラリ」と捉えることもできるでしょう。
Arcaneを採用することで、標準仕様の言語間ビハインドを埋める事ができるのです。

## すべてのTS・JSプログラマーのためのArcane

Arcaneは元々競技プログラミングでの利用を想定して制作されたライブラリで、それは今も変わりません。
しかし、それはArcaneが競技以外のプログラミングでの実用性を持たないということを意味するわけではありません。

Arcaneは、「**最適化されたデータ構造やアルゴリズムを簡単に使うことができる**」という特長を持っています。
Arcaneの作者([AXT_AyaKoto](https://atcoder.jp/users/AXT_AyaKoto))はAtCoderのレーティングで水色に到達しており、この分野において一定の実力を持っています。
作者は、実際にこのライブラリを使ってAtCoder Beginner Contestに継続して参加してこの成績を残しています。
つまりArcaneは、「実際に競技プログラミングという時間計算量の最適化が求められる場面のために作られ、そして実用に耐えているライブラリ」なのです。

もちろん、同じような工夫が施されたプログラムを書くことはできます。現代のAIの実力を踏まえると尚更。
その中でもArcaneは、作者の競技プログラミングの実力と、実際に実用に耐えているという実績によって、単にAIに書かせたりその場でプログラムを書くよりも最適化に対する高い信頼性を保証できると考えています。

## 競技プログラマーのためのArcane

もちろん、TypeScript・JavaScriptで競技プログラミングに挑戦する人にとって、Arcaneは素晴らしい選択肢になるでしょう。
Arcaneは[AtCoder Libary](https://atcoder.github.io/ac-library/production/document_ja/index.html)に収録されているアルゴリズム・データ構造に相当するものをすべて収録しています。
少なくとも作者の実力に並ぶまでは、ライブラリの不足で困ることはなくなるはずです。なにせ、私が困っていないのですから。

:::tip
以下に、AtCoder LibraryとAyaExpTech Arcaneのモジュールの対応を示します。

- `<atcoder/fenwicktree>`, `<atcoder/segtree>` → [`SegmentTree`](./../../api/classes/segmenttree/)
- `<atcoder/lazysegtree>` → [`LazySegmentTree`](./../../api/classes/lazysegmenttree/)
- `<atcoder/string>` → [`StringOperations`](./../../api/classes/stringoperations/)
- `<atcoder/math>` → [`ExtendedMath`](./../../api/classes/extendedmath/)
- `<atcoder/convolution>` → [`Convolution`](./../../api/classes/convolution/)
- `<atcoder/modint>` → [`ModOps`](./../../api/classes/modops/), [`ModOpsFast`](./../../api/classes/modopsfast/)
- `<atcoder/dsu>` → [`DisjointSet`](./../../api/classes/disjointset/)
- `<atcoder/maxflow>` → [`MaxFlow`](./../../api/classes/maxflow/)
- `<atcoder/mincostflow>` → [`MinCostFlow`](./../../api/classes/mincostflow/)
- `<atcoder/scc>` → [`DirectedGraph.getSCC()`](./../../api/classes/directedgraph/#getscc)
- `<atcoder/twosat>` → [`TwoSAT`](./../../api/classes/twosat/)
:::
