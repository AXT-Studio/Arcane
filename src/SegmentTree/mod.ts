// ================================================================
// Exports
// ================================================================

/**
 * セグメント木 (Segment Tree) です。
 * 長さ $N$ の配列に対して、要素の1点更新と区間のモノイド積の計算を $O(\log N)$ で行うことができます。
 *
 * @summary - Segment tree supporting point updates and range monoid queries.
 * @since Introduced in v1.0.0
 *
 * @remarks
 * - モノイド積の演算`op`は結合律`op(op(a, b), c) === op(a, op(b, c))`を満たす必要があります。
 * - 単位元`e`は、任意の要素`a`に対して`op(e, a) === op(a, e) === a`を満たす必要があります。
 *
 * @template T - 配列の要素の型
 */
export class SegmentTree<T> {
    /** 単位元 */
    #e: T;
    /**モノイド演算を表す関数 */
    #op: (a: T, b: T) => T;
    /** セグメント木のサイズ */
    #size: number;
    /** セグメント木のコンストラクタに渡されたサイズ */
    #originalSize: number;
    /** セグメント木の内部配列 */
    #tree: T[];

    /**
     * 新しいSegmentTreeインスタンスを生成します。
     * 初期値として配列を与えることができます。初期値の長さが`size`に満たない場合、残りの要素は単位元`e`で埋められます。
     *
     * @summary - Create a new `SegmentTree` instance.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(N)$, ただし $N$ は `size` の値
     * - 注意点
     *     - `e`がオブジェクトで初期化時に各要素が同じオブジェクトへの参照となってほしくない場合は、自力で初期化する必要があります。
     *
     * @example
     * ```ts
     * // 区間の最大値を求めるセグメント木を作成
     * const segTree = new SegmentTree(-Infinity, (a, b) => Math.max(a, b), 100);
     * ```
     *
     * @param e - 単位元
     * @param op - モノイド演算を表す関数
     * @param size - セグメント木のサイズ
     * @param [initialValues] - 初期値の配列(sizeに満たない分はeで埋められます)
     */
    constructor(e: T, op: (a: T, b: T) => T, size: number, initialValues?: T[]) {
        // eとopはそのまま保存
        this.#e = e;
        this.#op = op;
        this.#originalSize = size;
        // sizeは与えられたsize以上の最小の2冪に設定
        this.#size = 2 ** Math.ceil(Math.log2(size));
        // data配列を初期化
        // oxlint-disable-next-line unicorn/no-new-array
        this.#tree = new Array(this.#size * 2).fill(e);
        // initialValuesが与えられた場合、data配列の後半にセット
        if (initialValues) {
            for (let i = 0; i < initialValues.length; i++) {
                this.#tree[this.#size + i] = initialValues[i];
            }
            // 前半を構築 (initialValuesが与えられなかった場合はeのままなので飛ばされる)
            for (let i = this.#size - 1; i > 0; i--) {
                this.#tree[i] = this.#op(this.#tree[i << 1], this.#tree[(i << 1) | 1]);
            }
        }
    }
    /**
     * 配列の`index`番目の要素を`value`に更新します。
     *
     * @summary - Update the element at `index` to `value`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はセグメント木のサイズ
     *
     * @example
     * ```ts
     * const segTree = new SegmentTree(-Infinity, (a, b) => Math.max(a, b), 100);
     * segTree.set(0, 10);
     * segTree.set(1, 20);
     * console.log(segTree.query(0, 2)); // => 20
     * ```
     *
     * @param index - 更新する要素のインデックス (0-indexed)
     * @param value - 新しい値
     */
    set(index: number, value: T): void {
        // 葉ノードを更新
        let pos = index + this.#size;
        this.#tree[pos] = value;
        // 親ノードに駆け上がりながら値の更新を繰り返す
        while (pos > 1) {
            pos >>= 1;
            this.#tree[pos] = this.#op(this.#tree[pos << 1], this.#tree[(pos << 1) | 1]);
        }
    }
    /**
     * 配列の`index`番目の要素を返します。
     *
     * @summary - Get the element at `index`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const segTree = new SegmentTree(-Infinity, (a, b) => Math.max(a, b), 100);
     * segTree.set(0, 10);
     * segTree.set(1, 20);
     * console.log(segTree.get(0)); // => 10
     * console.log(segTree.get(1)); // => 20
     * console.log(segTree.get(2)); // => -Infinity (初期値)
     * ```
     *
     * @param index - 取得する要素のインデックス (0-indexed)
     * @returns - 指定されたインデックスの要素
     */
    get(index: number): T {
        return this.#tree[index + this.#size];
    }
    /**
     * 半開区間 $[\mathrm{left}, \mathrm{right})$ のモノイド積を計算して返します。
     *
     * @summary - Compute the monoid product over $[\mathrm{left}, \mathrm{right})$.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はセグメント木のサイズ
     *
     * @example
     * ```ts
     * const segTree = new SegmentTree(-Infinity, (a, b) => Math.max(a, b), 100);
     * segTree.set(0, 10);
     * segTree.set(1, 20);
     * segTree.set(2, 15);
     * console.log(segTree.query(0, 3)); // => 20
     * console.log(segTree.query(0, 2)); // => 20
     * ```
     *
     * @param left - 区間の左端 (0-indexed, 含む)
     * @param right - 区間の右端 (0-indexed, 含まない)
     * @returns - 指定された区間のモノイド積
     */
    query(left: number, right: number): T {
        let sum_left = this.#e;
        let sum_right = this.#e;
        let l = left + this.#size;
        let r = right + this.#size;
        while (l < r) {
            if (l & 1) {
                sum_left = this.#op(sum_left, this.#tree[l]);
                l++;
            }
            if (r & 1) {
                r--;
                sum_right = this.#op(this.#tree[r], sum_right);
            }
            l >>= 1;
            r >>= 1;
        }
        return this.#op(sum_left, sum_right);
    }
    /**
     * 半開区間 $[0, n)$ のモノイド積(すなわち、全要素のモノイド積)を返します。
     *
     * @summary - Return the monoid product of all elements.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const segTree = new SegmentTree(-Infinity, (a, b) => Math.max(a, b), 100);
     * segTree.set(0, 10);
     * segTree.set(1, 20);
     * segTree.set(2, 15);
     * console.log(segTree.queryAll()); // => 20
     * ```
     *
     * @returns - 全要素のモノイド積
     */
    queryAll(): T {
        return this.#tree[1];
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
     * @example
     * ```ts
     * const segTree = new SegmentTree(-Infinity, (a, b) => Math.max(a, b), 100);
     * console.log(segTree.size); // => 100
     * ```
     *
     * @returns - セグメント木のサイズ
     */
    get size(): number {
        return this.#originalSize;
    }
    /**
     * 半開区間 $[l, r)$ のモノイド積について、条件 `fn` を満たす最大の $r$ を返します。
     *
     * @summary - Find the largest $r$ such that `fn(query(l, r))` holds.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はセグメント木のサイズ
     * - 注意点
     *     - `fn(e)` は `true` である必要があり、これを満たさない場合は例外がスローされます。
     *     - $l$ は $0$ 以上 `size` 以下である必要があり、これを満たさない場合は例外がスローされます。
     *
     * @example
     * ```ts
     * const segTree = new SegmentTree(-Infinity, (a, b) => Math.max(a, b), 100);
     * segTree.set(0, 10);
     * segTree.set(1, 20);
     * const maxRight = segTree.maxRight(0, (x) => x < 15);
     * console.log(maxRight); // => 1 (index 0の値は10で条件を満たすが、index 1の値は20で条件を満たさないため)
     * ```
     *
     * @param l - 区間の左端 (0-indexed, 含む, $0$ 以上 `size` 以下)
     * @param fn - 条件を表す関数
     * @returns - 条件 `fn` を満たす最大の $r$ (最大で `size`)
     * @throws {RangeError} - $l$ が $0$ 未満または `size` より大きい場合
     * @throws {Error} - `fn(e)` が `false` の場合
     */
    maxRight(l: number, fn: (product: T) => boolean): number {
        if (l < 0 || l > this.#originalSize) {
            throw new RangeError("Index out of bounds");
        }
        if (!fn(this.#e)) {
            throw new Error("fn(e) must be true");
        }
        if (l === this.#originalSize) {
            return this.#originalSize;
        }
        let pos = l + this.#size;
        let product = this.#e;
        do {
            while ((pos & 1) === 0) pos >>= 1;
            // 今のブロック (tree[pos]) を足すと条件を満たさなくなるかチェックする
            if (!fn(this.#op(product, this.#tree[pos]))) {
                // 満たさない -> 境界はこのブロックの範囲にある -> 葉に降りていく
                while (pos < this.#size) {
                    // 左の子に降りる
                    pos <<= 1;
                    // 左の子を足しても大丈夫なら、左の子を採用して右の子に進む
                    if (fn(this.#op(product, this.#tree[pos]))) {
                        product = this.#op(product, this.#tree[pos]);
                        pos++; // 右の子へ
                    }
                }
                // 葉ノードに到達したら、そのインデックスを返す
                return pos - this.#size;
            }
            // 今のブロックを足しても条件を満たすなら、足して次へ
            product = this.#op(product, this.#tree[pos]);
            pos++;
        } while ((pos & -pos) !== pos); // posが2冪のときまで繰り返す
        // 最後まで行ったらサイズを返す
        return this.#originalSize;
    }
    /**
     * 半開区間 $[l, r)$ のモノイド積について、条件 `fn` を満たす最小の $l$ を返します。
     *
     * @summary - Find the smallest $l$ such that `fn(query(l, r))` holds.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はセグメント木のサイズ
     * - 注意点
     *     - `fn(e)` は `true` である必要があり、これを満たさない場合は例外がスローされます。
     *     - $r$ は $0$ 以上 `size` 以下である必要があり、これを満たさない場合は例外がスローされます。
     *
     * @example
     * ```ts
     * const segTree = new SegmentTree(Infinity, (a, b) => Math.min(a, b), 100);
     * segTree.set(0, 10);
     * segTree.set(1, 20);
     * const minLeft = segTree.minLeft(2, (x) => x > 15);
     * console.log(minLeft); // => 1 (index 1の値は20で条件を満たすが、index 0の値は10で条件を満たさないため)
     * ```
     *
     * @param r - 区間の右端 (0-indexed, 含まない, $0$ 以上 `size` 以下)
     * @param fn - 条件を表す関数
     * @returns - 条件 `fn` を満たす最小の $l$ (最小で $0$)
     * @throws {RangeError} - $r$ が $0$ 未満または `size` より大きい場合
     * @throws {Error} - `fn(e)` が `false` の場合
     */
    minLeft(r: number, fn: (product: T) => boolean): number {
        if (r < 0 || r > this.#originalSize) {
            throw new RangeError("Index out of bounds");
        }
        if (!fn(this.#e)) {
            throw new Error("fn(e) must be true");
        }
        if (r === 0) {
            return 0;
        }
        let pos = r + this.#size;
        let product = this.#e;

        do {
            pos--; // 半開区間なので左にずらす
            // 登れるだけ親に登る
            while (pos > 1 && pos & 1) {
                pos >>= 1;
            }
            // 今のブロック (tree[pos]) を足すと条件を満たさなくなるかチェックする
            if (!fn(this.#op(this.#tree[pos], product))) {
                // 満たさない -> 境界はこのブロックの範囲にある -> 葉に降りていく
                while (pos < this.#size) {
                    pos = (pos << 1) | 1; // 右の子に降りる
                    // 右の子なら結合しても大丈夫か？をチェック
                    if (fn(this.#op(this.#tree[pos], product))) {
                        // 大丈夫なら結合して、左の子へ (さらに左を探る)
                        product = this.#op(this.#tree[pos], product);
                        pos--; // 左の子へ
                    }
                }
                // 葉ノードに到達したら、そのインデックスを返す
                return pos + 1 - this.#size;
            }
            // 今のブロックを足しても条件を満たすなら、足して次へ
            product = this.#op(this.#tree[pos], product);
        } while ((pos & -pos) !== pos); // posが2冪のときまで繰り返す
        // 最後まで行ったら0を返す
        return 0;
    }
}
