// ================================================================
// Exports
// ================================================================

/**
 * 素集合データ構造 (Disjoint Set Union: DSU) です。
 * 要素 $0$ から要素 $N-1$ までの $N$ 個の要素を管理し、2要素が所属する素集合の結合や同一判定などを高速に行うことができます。
 *
 * @summary - Disjoint Set Union (Union-Find) data structure.
 * @since Introduced in v1.0.0
 *
 * @remarks
 * - 要素にデータを持たせたい場合は、このクラスの外部で`Map<number, T>`などを用いて管理することができます。
 */
export class DisjointSet {
    /** #parents[i]は要素iの親のインデックス */
    #parents: Int32Array;
    /** #size[i]は要素iの属する木のサイズ (※根の要素でのみ有効) */
    #size: Int32Array;
    /** 現在の連結成分の数 */
    #components: number;

    /**
     * 要素`0`から要素`size - 1`までの`size`個の要素を持つ素集合データ構造を作成・初期化します。
     *
     * @summary - Create a new `DisjointSet` instance.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\mathrm{size})$, ただし $\mathrm{size}$ は要素数
     *
     * @example
     * ```ts
     * const ds = new DisjointSet(5); // 0, 1, 2, 3, 4の5要素を持つ素集合データ構造を作成
     * console.log(ds.componentCount); // 5 (初期状態では全ての要素が別々の集合に属しているため、連結成分の数は5)
     * ```
     *
     * @param size - 要素の数 ($1$ 以上 $2^{31}$ 未満の整数)
     * @throws {Error} - `size` が「$1$ 以上 $2^{31}$ 未満の整数」でない場合
     */
    constructor(size: number) {
        if (!Number.isInteger(size) || size <= 0 || 2 ** 31 <= size) {
            throw new Error("DisjointSet: size must be a positive integer.");
        }
        this.#parents = new Int32Array(size);
        for (let i = 0; i < size; i++) this.#parents[i] = i;
        this.#size = new Int32Array(size).fill(1);
        this.#components = size;
    }

    /**
     * 要素`x`が属する集合の代表元(根)である要素のインデックスを返します。
     *
     * @summary - Find the representative (root) of the set containing `x`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{amortized}\ O(\alpha(N))$, $\mathrm{worst}\ O(N)$, ただし $N$ は要素数、$\alpha$ はアッカーマン関数の逆関数 (※ $n \le 10^{80}$ に対して $\alpha(n) \le 4$)
     *
     * @example
     * ```ts
     * const ds = new DisjointSet(5);
     * console.log(ds.find(0)); // 0 (初期状態では全ての要素が別々の集合に属しているため、要素0の代表元は0)
     * console.log(ds.find(1)); // 1 (初期状態では全ての要素が別々の集合に属しているため、要素1の代表元は1)
     * ds.union(0, 1);
     * console.log(ds.find(0) === ds.find(1)); // true (要素0と要素1を結合したため、要素0と要素1は代表元が同じになる)
     * ```
     *
     * @param x - 要素 ($0$ 以上 $\mathrm{size}-1$ 以下の整数)
     * @returns - 代表元(根)である要素 ($0$ 以上 $\mathrm{size}-1$ 以下の整数)
     */
    find(x: number): number {
        if (this.#parents[x] === x) {
            return x;
        }
        // 親を再帰的に探索し、その過程で親を根に直接つなぎ変える（経路圧縮）
        const root = this.find(this.#parents[x]);
        this.#parents[x] = root;
        return root;
    }

    /**
     * 要素`x`が属する集合と要素`y`が属する集合を結合します。
     * すでに同じ集合に属している場合は何もせず、`false`を返します。
     * 異なる集合に属している場合は結合を行い、`true`を返します。
     *
     * @summary - Merge the sets containing `x` and `y`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{amortized}\ O(\alpha(N))$, $\mathrm{worst}\ O(N)$, ただし $N$ は要素数、$\alpha$ はアッカーマン関数の逆関数 (※ $n \le 10^{80}$ に対して $\alpha(n) \le 4$)
     *
     * @example
     * ```ts
     * const ds = new DisjointSet(5);
     * console.log(ds.union(0, 1)); // true (要素0と要素1は異なる集合に属しているため、結合が行われる)
     * console.log(ds.union(0, 1)); // false (要素0と要素1はすでに同じ集合に属しているため、結合は行われない)
     * ```
     *
     * @param x - 要素 ($0$ 以上 $\mathrm{size}-1$ 以下の整数)
     * @param y - 要素 ($0$ 以上 $\mathrm{size}-1$ 以下の整数)
     * @returns - 結合が行われた場合はtrue、すでに同じ集合に属していた場合はfalse
     */
    union(x: number, y: number): boolean {
        const rootX = this.find(x);
        const rootY = this.find(y);
        if (rootX === rootY) {
            return false;
        } else {
            // サイズが小さい木を大きい木にくっつける
            if (this.#size[rootX] < this.#size[rootY]) {
                this.#parents[rootX] = rootY;
                this.#size[rootY] += this.#size[rootX];
            } else {
                this.#parents[rootY] = rootX;
                this.#size[rootX] += this.#size[rootY];
            }
            // 連結成分の数を1減らす
            this.#components--;
            return true;
        }
    }

    /**
     * 要素`x`と要素`y`が同じ集合に属しているかを判定します。
     *
     * @summary - Check whether `x` and `y` belong to the same set.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{amortized}\ O(\alpha(N))$, $\mathrm{worst}\ O(N)$, ただし $N$ は要素数、$\alpha$ はアッカーマン関数の逆関数 (※ $n \le 10^{80}$ に対して $\alpha(n) \le 4$)
     *
     * @example
     * ```ts
     * const ds = new DisjointSet(5);
     * console.log(ds.connected(0, 1)); // false (初期状態では全ての要素が別々の集合に属しているため、要素0と要素1は同じ集合に属していない)
     * ds.union(0, 1);
     * console.log(ds.connected(0, 1)); // true (要素0と要素1を結合したため、要素0と要素1は同じ集合に属している)
     * ```
     *
     * @param x - 要素 ($0$ 以上 $\mathrm{size}-1$ 以下の整数)
     * @param y - 要素 ($0$ 以上 $\mathrm{size}-1$ 以下の整数)
     * @returns - 同じ集合に属している場合はtrue、そうでない場合はfalse
     */
    connected(x: number, y: number): boolean {
        return this.find(x) === this.find(y);
    }

    /**
     * 要素`x`が属する集合のサイズを返します。
     *
     * @summary - Get the size of the set containing `x`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{amortized}\ O(\alpha(N))$, $\mathrm{worst}\ O(N)$, ただし $N$ は要素数、$\alpha$ はアッカーマン関数の逆関数 (※ $n \le 10^{80}$ に対して $\alpha(n) \le 4$)
     *
     * @example
     * ```ts
     * const ds = new DisjointSet(5);
     * console.log(ds.getGroupSize(0)); // 1 (初期状態では全ての要素が別々の集合に属しているため、要素0の集合のサイズは1)
     * ds.union(0, 1);
     * console.log(ds.getGroupSize(0)); // 2 (要素0と要素1を結合したため、要素0の集合のサイズは2)
     * ```
     *
     * @param x - 要素 ($0$ 以上 $\mathrm{size}-1$ 以下の整数)
     * @returns - 要素 $x$ が属する集合のサイズ
     */
    getGroupSize(x: number): number {
        const root = this.find(x);
        return this.#size[root];
    }

    /**
     * 現在の連結成分の数を返します。
     *
     * @summary - Get the current number of connected components.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const ds = new DisjointSet(5);
     * console.log(ds.componentCount); // 5
     * ds.union(0, 1);
     * console.log(ds.componentCount); // 4 (0と1が同じ集合になったため、連結成分の数が1減る)
     * ```
     *
     * @returns - 現在の連結成分の数
     */
    get componentCount(): number {
        return this.#components;
    }
}
