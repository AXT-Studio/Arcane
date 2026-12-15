// ================================================================
// Exports
// ================================================================

/**
 * 遅延評価セグメント木 (Lazy Segment Tree) です。
 * 長さ $N$ の配列に対して、「区間全要素への作用」と「区間の総モノイド積の計算」をいずれも $O(\log N)$ で行うことができます。
 *
 * @summary - Lazy propagation segment tree supporting range updates and range queries.
 * @since Introduced in v1.0.0
 *
 * @remarks
 * - ただし、以下を定義できる必要があります。
 *     - 定義するもの
 *         - `S`: 配列の要素の型
 *         - `op`: 集合 `S` 上の二項演算 ($\mathrm{op}: S \times S \to S$)
 *         - `e`: `op`の単位元となる`S`型の値
 *         - `F`: 作用を行う関数`mapping`がパラメーターとして求める情報の型
 *         - `mapping`: 要素(`S`型)と作用のパラメーター(`F`型)を受け取り、作用適用後の要素(`S`型)を返す関数
 *             - 第3引数として当該要素の担当区間の長さ`len`を受け取ることができます(不要なら受け取らなくてもOK)
 *         - `id`: `mapping`において、"要素を変更しない"ことを表す作用のパラメーター
 *         - `composition`: 2つの作用のパラメーター(`F`型)を1つの作用のパラメーターに合成したものを返す関数
 *             - `(newF: F, oldF: F) => F`を指定します。引数の順序(あとに適用する作用が先に記述される)に注意してください
 *     - 満たす必要がある条件
 *         - (`S`, `op`, `e`)はモノイドである。すなわち、以下を満たす
 *             - 任意の(`a: S`, `b: S`, `c: S`)について、`op(a, op(b, c)) === op(op(a, b), c)`を満たす
 *             - 任意の`s: S`について、`op(s, e) === op(e, s) === s`を満たす(ような`e`が存在し、それが指定されている)
 *         - `mapping`は準同型である。すなわち、以下を満たす
 *             - 任意の(`a: S`, `b: S`, `f: F`)について、`mapping(op(a, b), f) === op(mapping(a, f), mapping(b, f))`を満たす
 *                 - 第3引数`len`を使う場合、`a`, `b`の担当範囲の長さを`la: number`, `lb: number`として`mapping(op(a, b), f, la + lb) === op(mapping(a, f, la), mapping(b, f, lb))`を満たす
 *         - `mapping`・`composition`には単位元`id`が存在する。すなわち、以下をどちらも満たす(ような`id`が存在し、それが指定されている)
 *             - 任意の`s: S`, `len: number`について、`mapping(s, id, len) === s`を満たす
 *             - 任意の`f: F`について、`composition(id, f) === composition(f, id) === f`を満たす
 *         - `composition`は結合律を満たす。すなわち、以下を満たす
 *             - 任意の(`f: F`, `g: F`, `h: F`)について、`composition(f, composition(g, h)) === composition(composition(f, g), h)`を満たす
 *         - `composition`は正しくパラメーターを合成する。すなわち、以下を満たす
 *             - 任意の(`s: S`, `f1: F`, `f2: F`)について、`mapping(mapping(s, f1), f2) === mapping(s, composition(f2, f1))`を満たす
 *                 - `mapping`で`len`を使う場合、`mapping(mapping(s, f1, len), f2, len) === mapping(s, composition(f2, f1), len)`を満たす
 *         - LazySegmentTreeが保持する値(とくにオブジェクト)は、その外側のプログラムや演算、作用などによって破壊されない。例えば……
 *             - `op`, `mapping`, `composition`は純粋関数である。すなわち、引数に副作用を与えない
 *             - 初期値として与えたオブジェクト、get()などで取得した内部の値、`apply()`の第3引数`f`などをあとから書き換えてはいけない
 * - 配列は0-indexedで管理されます。つまり、最初の要素のindexは`0`、最後の要素のindexは`size - 1`になります。
 * - `S`や`F`がPrimitiveでない場合に発生するオーバーヘッドが、競技プログラミングにおいて実行時間制限を超える原因になることがあります。使用時には十分注意してください。
 *
 * @template S - 配列の要素の型
 * @template F - 作用を行う関数`mapping`がパラメーターとして求める情報の型
 */
export class LazySegmentTree<S, F> {
    /** 単位元 */
    #e: S;
    /** モノイド演算を表す関数 */
    #op: (a: S, b: S) => S;
    /** 作用を表す関数 */
    #mapping: (s: S, f: F, len: number) => S;
    /** 作用の単位元 */
    #id: F;
    /** 作用の合成を表す関数 */
    #composition: (newF: F, oldF: F) => F;
    /** セグメント木の高さ */
    #log: number;
    /** セグメント木のサイズ */
    #size: number;
    /** セグメント木のコンストラクタに渡されたサイズ */
    #originalSize: number;
    /** セグメント木の内部配列 */
    #data: S[];
    /** 遅延配列 */
    #lazy: F[];

    /**
     * 新しいLazySegmentTreeインスタンスを生成します。
     * 初期値として配列を与えることができます。初期値の長さが`size`に満たない場合、残りの要素はすべて`e`で初期化されます。
     *
     * @summary - Create a new `LazySegmentTree` instance.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(N)$, ただし $N$ はセグメント木のサイズ `size`
     * - 注意点
     *     - `e`がオブジェクトで初期化時に各要素が同じオブジェクトへの参照となってほしくない場合は、自力で初期化する必要があります。
     *
     * @example 作用: 作用の値が現在の値を超えるなら更新 / 区間総積: 区間の最大値
     * ```ts
     * const lazySegTree = new LazySegmentTree(
     *     -Infinity, // e: 区間の最大値の単位元は負の無限大
     *     (a, b) => Math.max(a, b), // op: 区間の最大値を求める関数
     *     (s, f) => Math.max(s, f), // mapping: 作用は「sをfで更新する(ただしfがsより大きい場合のみ)」
     *     -Infinity, // id: 作用の単位元は負の無限大 (これをmappingに渡してもsは更新されない)
     *     (newF, oldF) => Math.max(newF, oldF), // composition: 作用の合成は「新しい作用と古い作用のうち大きい方」
     *     100, // size: セグメント木のサイズ
     * );
     * ```
     *
     * @param e - [区間総積] モノイド演算の単位元
     * @param op - [区間総積] モノイド演算を表す純粋関数
     * @param mapping - [区間作用] 作用を行う純粋関数
     * @param id - [区間作用] 作用において「何もしない」ことを表す単位元
     * @param composition - [区間作用] 2つの作用を1つにまとめる純粋関数
     * @param size - セグメント木のサイズ ($1$ 以上 $2^{30}$ 以下)
     * @param [initialValues] - 初期値の配列(`size` に満たない分は `e` で埋められます)
     * @throws {RangeError} - `size` が「$1$ 以上 $2^{30}$ 以下の整数」でない場合
     */
    constructor(
        e: S,
        op: (a: S, b: S) => S,
        mapping: (s: S, f: F, len: number) => S,
        id: F,
        composition: (newF: F, oldF: F) => F,
        size: number,
        initialValues?: S[],
    ) {
        // sizeは1以上2^30以下である必要がある
        if (!Number.isInteger(size) || size < 1 || size > 2 ** 30) {
            throw new RangeError("size must be an integer in [1, 2**30]");
        }
        // e, op, mapping, id, compositionはそのまま保存
        this.#e = e;
        this.#op = op;
        this.#mapping = mapping;
        this.#id = id;
        this.#composition = composition;
        this.#originalSize = size;
        // sizeは与えられたsize以上の最小の2冪に設定
        this.#log = 32 - Math.clz32(size - 1);
        this.#size = 1 << this.#log;
        // lazyを初期化
        // oxlint-disable-next-line unicorn/no-new-array
        this.#lazy = new Array(this.#size).fill(id);
        // data配列を初期化
        // oxlint-disable-next-line unicorn/no-new-array
        this.#data = new Array(this.#size * 2).fill(e);
        // initialValuesが与えられた場合、data配列の後半にセット
        if (initialValues) {
            for (let i = 0; i < initialValues.length; i++) {
                this.#data[this.#size + i] = initialValues[i];
            }
            // 前半を構築 (initialValuesが与えられなかった場合はeのままなので飛ばされる)
            for (let i = this.#size - 1; i > 0; i--) {
                this.#data[i] = this.#op(this.#data[i << 1], this.#data[(i << 1) | 1]);
            }
        }
    }

    /**
     * @private
     * `#data`の`index`番目の要素に、操作`f`を作用させます。
     * @param index - 要素のインデックス (0-indexed)
     * @param f - 作用
     * @param len - 当該ノードの担当区間の長さ
     */
    #all_apply(index: number, f: F, len: number): void {
        this.#data[index] = this.#mapping(this.#data[index], f, len);
        if (index < this.#size) {
            if (this.#lazy[index] === this.#id) {
                this.#lazy[index] = f;
            } else {
                this.#lazy[index] = this.#composition(f, this.#lazy[index]);
            }
        }
    }

    /**
     * @private
     * lazyの`index`番目に格納されている遅延タグを子ノードに伝播させ、lazy[index]を初期化します。
     * @param index - ノードのインデックス (0-indexed)
     * @param len - 当該ノードの担当区間の長さ
     */
    #push(index: number, len: number): void {
        if (this.#lazy[index] === this.#id) return;
        const childLen = len >> 1;
        const l = index << 1;
        const r = (index << 1) | 1;
        // lに伝播
        this.#all_apply(l, this.#lazy[index], childLen);
        // rに伝播
        this.#all_apply(r, this.#lazy[index], childLen);
        // lazy[index]を初期化
        this.#lazy[index] = this.#id;
    }

    /**
     * @private
     * `#data`の`index`番目のノードを、2つの子ノードから計算し更新します。
     * @param index - ノードのインデックス
     */
    #update(index: number): void {
        this.#data[index] = this.#op(this.#data[index << 1], this.#data[(index << 1) | 1]);
    }

    /**
     * @private
     * 範囲[l, r)と共通部分を持つが[l, r)に収まっていないノードについて、
     * 遅延タグを葉まで伝播させます。
     * @param l - 区間の左端のindex (0-indexed, 含む)
     * @param r - 区間の右端のindex (0-indexed, 含まない)
     */
    #pushToLeaves(l: number, r: number): void {
        const left = l + this.#size;
        const right = r + this.#size;
        // 木の高さから1までループを回せばよい
        for (let i = this.#log; i > 0; i--) {
            const nodeLen = 1 << i;
            // left側のノードを伝播
            if ((left >> i) << i !== left) {
                const leftNode = left >> i;
                this.#push(leftNode, nodeLen);
            }
            // right側のノードを伝播
            if ((right >> i) << i !== right) {
                const rightNode = (right - 1) >> i;
                this.#push(rightNode, nodeLen);
            }
        }
    }

    /**
     * @private
     * 範囲[l, r)と共通部分を持つが[l, r)に収まっていないノードについて、
     * 変更された子ノードの情報をもとに親ノードの値を(根まで)再計算します。
     * @param l - 区間の左端のindex (0-indexed, 含む)
     * @param r - 区間の右端のindex (0-indexed, 含まない)
     */
    #updateFromLeaves(l: number, r: number): void {
        const left = l + this.#size;
        const right = r + this.#size;
        for (let i = 1; i <= this.#log; i++) {
            // left側のノードを更新
            if ((left >> i) << i !== left) {
                const leftNode = left >> i;
                this.#update(leftNode);
            }
            // right側のノードを更新
            if ((right >> i) << i !== right) {
                const rightNode = (right - 1) >> i;
                this.#update(rightNode);
            }
        }
    }

    /**
     * 配列の`l`番目から`r - 1`番目までのすべての要素に、`f`で表される作用を作用させます。
     *
     * @summary - Apply action `f` to all elements in $[l, r)$.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はセグメント木のサイズ
     *
     * @example 作用: 作用の値が現在の値を超えるなら更新 / 区間総積: 区間の最大値
     * ```ts
     * const lazySegTree = new LazySegmentTree(-Infinity, (a, b) => Math.max(a, b), (s, f) => Math.max(s, f), -Infinity, (newF, oldF) => Math.max(newF, oldF), 100);
     * lazySegTree.apply(10, 20, 15); //10番目から19番目までの要素を、現在の値と15を比較して大きい方に更新する
     * ```
     *
     * @param l - 区間の左端のindex (0-indexed, 含む)
     * @param r - 区間の右端のindex (0-indexed, 含まない)
     * @param f - 作用
     */
    apply(l: number, r: number, f: F): void {
        if (l === r) return;
        // lとrに対応する葉ノードの位置を求める
        let left = l + this.#size;
        let right = r + this.#size;
        // 1. 前処理: 範囲に関係する部分の遅延をすべて出し切る
        this.#pushToLeaves(l, r);
        // 2. 区間[l, r)に作用fを作用させる
        // left/rightは葉から始まり、1段上がるごとに担当区間は2倍
        let nodeLen = 1;
        while (left < right) {
            if (left & 1) {
                this.#all_apply(left, f, nodeLen);
                left++;
            }
            if (right & 1) {
                right--;
                this.#all_apply(right, f, nodeLen);
            }
            left >>= 1;
            right >>= 1;
            nodeLen <<= 1;
        }
        // 3. 後処理: 変更があった部分の親ノードを再計算する
        this.#updateFromLeaves(l, r);
    }

    /**
     * 配列の`l`番目から`r - 1`番目までのすべての要素のモノイド積を計算して返します。
     *
     * @summary - Compute the monoid product over $[l, r)$.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はセグメント木のサイズ
     *
     * @example 作用: 作用の値が現在の値を超えるなら更新 / 区間総積: 区間の最大値
     * ```ts
     * const lazySegTree = new LazySegmentTree(-Infinity, (a, b) => Math.max(a, b), (s, f) => Math.max(s, f), -Infinity, (newF, oldF) => Math.max(newF, oldF), 100);
     * lazySegTree.apply(10, 20, 15); //10番目から19番目までの要素を、現在の値と15を比較して大きい方に更新する
     * console.log(lazySegTree.query(5, 15)); // => 15 (5〜9番目に-Infinity、10〜14番目に15が入っているので、最大値は15)
     * console.log(lazySegTree.query(25, 30)); // => -Infinity (25〜29番目は初期値のままなので、最大値は-Infinity)
     * ```
     *
     * @param l - 区間の左端のindex (0-indexed, 含む)
     * @param r - 区間の右端のindex (0-indexed, 含まない)
     * @returns - 指定された区間の総モノイド積
     */
    query(l: number, r: number): S {
        if (l === r) return this.#e;
        // lとrに対応する葉ノードの位置を求める
        let left = l + this.#size;
        let right = r + this.#size;
        // 1. 前処理: 遅延させていたタグをすべて計算する
        this.#pushToLeaves(l, r);
        // 2. 区間[l, r)のモノイド積を計算する
        let res_left = this.#e;
        let res_right = this.#e;
        while (left < right) {
            if (left & 1) {
                res_left = res_left === this.#e ? this.#data[left] : this.#op(res_left, this.#data[left]);
                left++;
            }
            if (right & 1) {
                right--;
                res_right = res_right === this.#e ? this.#data[right] : this.#op(this.#data[right], res_right);
            }
            left >>= 1;
            right >>= 1;
        }
        // 3. 結果を返す
        return this.#op(res_left, res_right);
    }

    /**
     * 半開区間 $[l, r)$ のモノイド積で、$l$ を固定したときに条件 `fn` を満たす最大の $r$ を返します。
     *
     * @summary - Find the largest $r$ such that `fn(query(l, r))` holds.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はセグメント木のサイズ
     *
     * @example 作用: 作用の値が現在の値を超えるなら更新 / 区間総積: 区間の最大値
     * ```ts
     * const lazySegTree = new LazySegmentTree(-Infinity, (a, b) => Math.max(a, b), (s, f) => Math.max(s, f), -Infinity, (newF, oldF) => Math.max(newF, oldF), 100);
     * lazySegTree.apply(10, 20, 15); // 区間[10, 20)の要素に対して、値15を適用
     * lazySegTree.apply(15, 25, 30); // 区間[15, 25)の要素に対して、値30を適用
     * // l = 5から始めて、区間総積が20未満である最大のrを探索
     * const maxRight = lazySegTree.maxRight(5, (x) => x < 20);
     * console.log(maxRight); // => 15 (区間[5, 15)の最大値は(15で)20未満であるが、区間[5, 16)の最大値は(30で)20以上になるため)
     * ```
     *
     * @param l - 区間の左端のindex (0-indexed, 含む)
     * @param fn - 条件を表す関数
     * @returns - 条件を満たす最大の $r$ ($l$ 以上 `size` 以下。`size` を返した場合、$r$ を `size` まで広げても条件を満たすことを意味します)
     * @throws {Error} - `fn(e)`が`true`を返さない場合、および`l`が範囲外の場合に例外をスローします。
     */
    maxRight(l: number, fn: (s: S) => boolean): number {
        // fn(e)がtrueであることを確認
        if (!fn(this.#e)) {
            throw new Error("fn(e) must be true");
        }
        // lの範囲チェック
        if (l < 0 || l > this.#originalSize) {
            throw new Error("l must be in range [0, size]");
        }
        // lがsizeと等しい場合、sizeを返す
        if (l === this.#originalSize) {
            return this.#originalSize;
        }
        // lに対応する葉ノードの位置を求める
        const left = l + this.#size;
        // 前処理: l側の遅延させていたタグは先にすべて計算しておく
        this.#pushToLeaves(l, l + 1);
        // モノイド積の初期値
        let product = this.#e;
        // maxRightの探索
        let pos = left;
        let nodeLen = 1;
        do {
            // posが右の子ノードである場合、親ノードに移動
            while ((pos & 1) === 0) {
                pos >>= 1;
                nodeLen <<= 1;
            }
            // 今のブロック(#data[pos])を足すと条件を満たさなくなるかチェックする
            if (!fn(this.#op(product, this.#data[pos]))) {
                // 満たさない -> 境界はこのブロックの範囲 -> 葉まで降りていく
                while (pos < this.#size) {
                    // 遅延タグを伝播させる
                    this.#push(pos, nodeLen);
                    // 左の子に降りる
                    pos = pos << 1;
                    nodeLen >>= 1;
                    // 今のブロックを足しても条件を満たすなら、足して右の子へ
                    if (fn(this.#op(product, this.#data[pos]))) {
                        product = this.#op(product, this.#data[pos]);
                        pos++;
                    }
                }
                // 葉ノードに到達したら、そのindexを結果として返す
                return pos - this.#size;
            }
            // 今のブロックを足しても条件を満たすなら、足して次へ
            product = this.#op(product, this.#data[pos]);
            pos++;
        } while ((pos & -pos) !== pos); // posが2冪になるまで繰り返す
        // すべて足しても条件を満たす場合、sizeを返す
        return this.#originalSize;
    }

    /**
     * 半開区間 $[l, r)$ のモノイド積で、$r$ を固定したときに条件 `fn` を満たす最小の $l$ を返します。
     *
     * @summary - Find the smallest $l$ such that `fn(query(l, r))` holds.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はセグメント木のサイズ
     *
     * @example 作用: 作用の値が現在の値を超えるなら更新 / 区間総積: 区間の最大値
     * ```ts
     * const lazySegTree = new LazySegmentTree(-Infinity, (a, b) => Math.max(a, b), (s, f) => Math.max(s, f), -Infinity, (newF, oldF) => Math.max(newF, oldF), 100);
     * lazySegTree.apply(10, 20, 15); // 区間[10, 20)の要素に対して、値15を適用
     * lazySegTree.apply(15, 25, 30); // 区間[15, 25)の要素に対して、値30を適用
     * // r = 30から始めて、区間総積が20未満である最小のlを探索
     * const minLeft = lazySegTree.minLeft(30, (x) => x < 20);
     * console.log(minLeft); // => 25 (区間[25, 30)の最大値は20未満だが、区間[24, 30)の最大値は30以上になるため)
     * ```
     *
     * @param r - 区間の右端のindex (0-indexed, 含まない)
     * @param fn - 条件を表す関数
     * @returns - 条件を満たす最小の $l$ ($0$ 以上 $r$ 以下。$0$ を返した場合、$l$ を $0$ まで狭めても条件を満たすことを意味します)
     * @throws {Error} - `fn(e)`が`true`を返さない場合、および`r`が範囲外の場合に例外をスローします。
     */
    minLeft(r: number, fn: (s: S) => boolean): number {
        // fn(e)がtrueであることを確認
        if (!fn(this.#e)) {
            throw new Error("fn(e) must be true");
        }
        // rの範囲チェック
        if (r < 0 || r > this.#originalSize) {
            throw new Error("r must be in range [0, size]");
        }
        // rが0と等しい場合、0を返す
        if (r === 0) {
            return 0;
        }
        // rに対応する葉ノードの位置を求める
        const right = r + this.#size;
        // 前処理: r側の遅延させていたタグは先にすべて計算しておく
        this.#pushToLeaves(r - 1, r);
        // モノイド積の初期値
        let product = this.#e;
        // minLeftの探索
        let pos = right;
        let nodeLen = 1;
        do {
            // 半開区間なので、とりあえず一個左に移動
            pos--;
            // 登れるだけ親に登る
            while (pos > 1 && pos & 1) {
                pos >>= 1;
                nodeLen <<= 1;
            }
            // 今のブロック(#data[pos])を足すと条件を満たさなくなるかチェックする
            if (!fn(this.#op(this.#data[pos], product))) {
                // 満たさない -> 境界はこのブロックの範囲 -> 葉まで降りていく
                while (pos < this.#size) {
                    // 遅延タグを伝播させる
                    this.#push(pos, nodeLen);
                    // 右の子に降りる
                    pos = (pos << 1) | 1;
                    nodeLen >>= 1;
                    // 右の子なら結合しても大丈夫か？をチェック
                    if (fn(this.#op(this.#data[pos], product))) {
                        // 大丈夫なら結合して、左の子へ (さらに左を探る)
                        product = this.#op(this.#data[pos], product);
                        pos--; // 左の子へ
                    }
                }
                // 葉ノードに到達したら、そのindexを結果として返す
                return pos + 1 - this.#size;
            }
            // 今のブロックを足しても条件を満たすなら、足して次へ
            product = this.#op(this.#data[pos], product);
        } while ((pos & -pos) !== pos); // posが2冪になるまで繰り返す
        // すべて足しても条件を満たす場合、0を返す
        return 0;
    }

    /**
     * 配列全体のモノイド積を返します。
     *
     * @summary - Return the monoid product of all elements.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example 作用: 作用の値が現在の値を超えるなら更新 / 区間総積: 区間の最大値
     * ```ts
     * const lazySegTree = new LazySegmentTree(-Infinity, (a, b) => Math.max(a, b), (s, f) => Math.max(s, f), -Infinity, (newF, oldF) => Math.max(newF, oldF), 100);
     * lazySegTree.apply(10, 20, 15); // 区間[10, 20)の要素に対して、値15を適用
     * lazySegTree.apply(15, 25, 30); // 区間[15, 25)の要素に対して、値30を適用
     * // 配列全体の区間総積を計算
     * console.log(lazySegTree.queryAll()); // => 30 (全体の最大値は30になるため)
     * ```
     *
     * @returns - 配列全体のモノイド積
     */
    queryAll(): S {
        return this.#data[1];
    }

    /**
     * `index`番目の要素に、`f`で表される作用を作用させます。
     * `apply(index, index + 1, f)`のエイリアスです。
     *
     * @summary - Apply action `f` to the element at `index`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はセグメント木のサイズ
     *
     * @example 作用: 作用の値が現在の値を超えるなら更新 / 区間総積: 区間の最大値
     * ```ts
     * const lazySegTree = new LazySegmentTree(-Infinity, (a, b) => Math.max(a, b), (s, f) => Math.max(s, f), -Infinity, (newF, oldF) => Math.max(newF, oldF), 100);
     * lazySegTree.applyAt(10, 15); // 10番目の要素を、現在の値と15を比較して大きい方に更新する
     * console.log(lazySegTree.get(10)); // => 15 (10番目の要素は15に更新されるため)
     * ```
     *
     * @param index - 要素のインデックス (0-indexed)
     * @param f - 作用
     */
    applyAt(index: number, f: F): void {
        this.apply(index, index + 1, f);
    }

    /**
     * `index`番目の要素を返します。
     * `query(index, index + 1)`のエイリアスです。
     *
     * @summary - Get the element at `index`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はセグメント木のサイズ
     *
     * @example 作用: 作用の値が現在の値を超えるなら更新 / 区間総積: 区間の最大値
     * ```ts
     * const lazySegTree = new LazySegmentTree(-Infinity, (a, b) => Math.max(a, b), (s, f) => Math.max(s, f), -Infinity, (newF, oldF) => Math.max(newF, oldF), 100);
     * lazySegTree.apply(10, 20, 15); // 10番目から19番目までの要素を、現在の値と15を比較して大きい方に更新する
     * console.log(lazySegTree.get(12)); // => 15 (12番目の要素は15に更新されるため)
     * console.log(lazySegTree.get(5)); // => -Infinity (5番目の要素は初期値のままなので、-Infinity)
     * ```
     *
     * @param index - 要素のインデックス (0-indexed)
     * @returns - index番目の要素
     */
    get(index: number): S {
        const pos = index + this.#size;
        for (let i = this.#log; i > 0; i--) {
            this.#push(pos >> i, 1 << i);
        }
        return this.#data[pos];
    }

    /**
     * `index`番目の要素を`value`に上書きします。
     *
     * @summary - Overwrite the element at `index` with `value`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はセグメント木のサイズ
     *
     * @example 作用: 作用の値が現在の値を超えるなら更新 / 区間総積: 区間の最大値
     * ```ts
     * const lazySegTree = new LazySegmentTree(-Infinity, (a, b) => Math.max(a, b), (s, f) => Math.max(s, f), -Infinity, (newF, oldF) => Math.max(newF, oldF), 100);
     * lazySegTree.applyAt(10, 15); // 10番目の要素を、現在の値と15を比較して大きい方に更新する
     * lazySegTree.set(10, 20); // 10番目の要素を強制的に20に上書きする
     * console.log(lazySegTree.get(10)); // => 20 (10番目の要素は20に上書きされるため)
     * ```
     *
     * @param index - 要素のインデックス (0-indexed)
     * @param value - 新しい値
     */
    set(index: number, value: S): void {
        const pos = index + this.#size;
        for (let i = this.#log; i > 0; i--) {
            this.#push(pos >> i, 1 << i);
        }
        this.#data[pos] = value;
        for (let i = 1; i <= this.#log; i++) {
            this.#update(pos >> i);
        }
    }

    /**
     * セグメント木のサイズを返します。
     *
     * @summary - Get the size of the segment tree.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example 作用: 作用の値が現在の値を超えるなら更新 / 区間総積: 区間の最大値
     * ```ts
     * const lazySegTree = new LazySegmentTree(-Infinity, (a, b) => Math.max(a, b), (s, f) => Math.max(s, f), -Infinity, (newF, oldF) => Math.max(newF, oldF), 100);
     * console.log(lazySegTree.size); // => 100 (セグメント木のサイズは100のまま)
     * ```
     *
     * @returns - セグメント木のサイズ
     */
    get size(): number {
        return this.#originalSize;
    }
}
