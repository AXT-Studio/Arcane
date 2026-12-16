// ================================================================
// Helper
// ================================================================

let rngState = 2463534242;
/** xorshift32で乱数を生成する。速いらしい。↑のrngStateの初期値は0以外の適当な値にすればOK */
function nextUint32(): number {
    rngState ^= rngState << 13;
    rngState ^= rngState >>> 17;
    rngState ^= rngState << 5;
    return rngState >>> 0;
}

// ================================================================
// Utilities
// ================================================================

/**
 * 遅延伝搬反転可能乱択平衡二分木のノードを表すクラスです。
 * @template S - 配列上の要素の型
 * @template F - 配列上の要素に対する作用を行う関数のパラメーターの型
 */
class RBSTNode<S, F> {
    /** 配列上の要素の実際の値 */
    value: S;
    /** 部分木全体の総モノイド積 */
    prod: S;
    /** 自身には適用したが、左右の子には適用していない作用のパラメーター値。左右の子に未適用の作用がない場合id */
    lazy: F;
    /** この部分木自身を後で左右反転する必要があるならばtrue */
    rev: boolean;
    /** この部分木全体の要素数 (自身を含む) */
    size: number;
    /** 左の子ノード。なければnull */
    left: RBSTNode<S, F> | null;
    /** 右の子ノード。なければnull */
    right: RBSTNode<S, F> | null;

    /**
     * 新しいRBSTNodeを生成します。
     *
     * @param value - 配列上の要素の実際の値
     * @param id - 作用を行う関数mappingにおいて、"なにもしない"ことを指すようなパラメーター値
     */
    constructor(value: S, id: F) {
        this.value = value;
        this.prod = value;
        this.lazy = id;
        this.rev = false;
        this.size = 1;
        this.left = null;
        this.right = null;
    }
}

// ================================================================
// Exports
// ================================================================

/**
 * 遅延伝搬反転可能乱択平衡二分木です。
 * 長さ $N$ の配列に対して、思いつく限り大体の操作を期待 $O(\log N)$ で行うことができます。
 *
 * @summary - Lazy reversible Randomized Binary Search Tree (RBST).
 * @since Introduced in v2.5.0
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
 *         - (`S`, `op`, `e`)は可換モノイドである。すなわち、以下を満たす
 *             - 任意の(`a: S`, `b: S`, `c: S`)について、`op(a, op(b, c)) === op(op(a, b), c)`を満たす
 *             - 任意の`s: S`について、`op(s, e) === op(e, s) === s`を満たす(ような`e`が存在し、それが指定されている)
 *             - 任意の(`a: S`, `b: S`)について、`op(a, b) === op(b, a)`である
 *         - `mapping`は準同型である。すなわち、以下を満たす
 *             - 任意の(`a: S`, `b: S`, `f: F`)について、`mapping(op(a, b), f) === op(mapping(a, f), mapping(b, f))`を満たす
 *                 - 第3引数`len`を使う場合、`a`, `b`の担当区間の長さを`la: number`, `lb: number`として`mapping(op(a, b), f, la + lb) === op(mapping(a, f, la), mapping(b, f, lb))`を満たす
 *         - `mapping`・`composition`には単位元`id`が存在する。すなわち、以下をどちらも満たす(ような`id`が存在し、それが指定されている)
 *             - 任意の`s: S`, `len: number`について、`mapping(s, id, len) === s`を満たす
 *             - 任意の`f: F`について、`composition(id, f) === composition(f, id) === f`を満たす
 *         - `composition`は結合律を満たす。すなわち、以下を満たす
 *             - 任意の(`f: F`, `g: F`, `h: F`)について、`composition(f, composition(g, h)) === composition(composition(f, g), h)`を満たす
 *         - `composition`は正しくパラメーターを合成する。すなわち、以下を満たす
 *             - 任意の(`s: S`, `f1: F`, `f2: F`)について、`mapping(mapping(s, f1), f2) === mapping(s, composition(f2, f1))`を満たす
 *                 - `mapping`で`len`を使う場合、`mapping(mapping(s, f1, len), f2, len) === mapping(s, composition(f2, f1), len)`を満たす
 *         - LazyReversibleRBSTが保持する値(とくにオブジェクト)は、その外側のプログラムや演算、作用などによって破壊されない。例えば……
 *             - `op`, `mapping`, `composition`は純粋関数である。すなわち、引数に副作用を与えない
 *             - 初期値として与えたオブジェクト、`get()`などで取得した内部の値、`apply()`の第3引数`f`などをあとから書き換えてはいけない
 * - 配列は0-indexedで管理されます。つまり、最初の要素のindexは`0`、最後の要素のindexは`size - 1`になります。
 * - `S`や`F`がPrimitiveでない場合に発生するオーバーヘッドが、競技プログラミングにおいて実行時間制限を超える原因になることがあります。使用時には十分注意してください。
 *
 * @template S - 配列の要素の型
 * @template F - 作用を行う関数`mapping`がパラメーターとして求める情報の型
 */
export class LazyReversibleRBST<S, F> {
    /** 根となるノード */
    #root: RBSTNode<S, F> | null;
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

    /** @private 配列の区間[l, r)(0-indexed)から(だいたい完全な)二分木を作ります。RBSTNodeを返します。 */
    #build(arr: S[], l: number, r: number): RBSTNode<S, F> | null {
        if (l >= r) return null;
        const rootIndex = Math.floor((l + r) / 2);
        const rootNode = new RBSTNode<S, F>(arr[rootIndex], this.#id);
        rootNode.left = this.#build(arr, l, rootIndex);
        rootNode.right = this.#build(arr, rootIndex + 1, r);
        this.#update(rootNode);
        return rootNode;
    }

    /**
     * 新しいLazyReversibleRBSTインスタンスを生成します。
     * 初期値として配列を与えることができます。
     *
     * @summary - Create a new `LazyReversibleRBST` instance.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - `initialValues` を与えた場合: $\mathrm{worst}\ O(N)$, ただし $N$ は初期値 `initialValues` のサイズ
     *     - そうでない場合: $\mathrm{worst}\ O(1)$
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(
     *     0, // e: 区間和の単位元は0
     *     (a, b) => a + b, // op: 区間の総和を求める関数
     *     (s, f, len) => s + f * len, // mapping: 長さlenの区間に一律fを加算すると和はf * len増える
     *     0, // id: 加算の単位元は0
     *     (newF, oldF) => newF + oldF, // composition: 加算の合成は足し算でOK
     *     [1, 2, 3, 4, 5], // initialValues: 初期配列
     * );
     * ```
     *
     * @param e - [区間総積] モノイド演算の単位元
     * @param op - [区間総積] モノイド演算を表す純粋関数
     * @param mapping - [区間作用] 作用を行う純粋関数
     * @param id - [区間作用] 作用において「何もしない」ことを表すようなパラメータ値
     * @param composition - [区間作用] 2つの作用(のパラメーター値)を1つにまとめる純粋関数 (※引数は(newF, oldF)の順)
     * @param [initialValues] - 初期値の配列
     */
    constructor(
        e: S,
        op: (a: S, b: S) => S,
        mapping: (s: S, f: F, len: number) => S,
        id: F,
        composition: (newF: F, oldF: F) => F,
        initialValues?: S[],
    ) {
        this.#e = e;
        this.#op = op;
        this.#mapping = mapping;
        this.#id = id;
        this.#composition = composition;
        if (initialValues == null) {
            this.#root = null;
        } else {
            this.#root = this.#build(initialValues, 0, initialValues.length);
        }
    }

    /** @private RBSTNodeが持つサイズを取得します */
    #getSize(node: RBSTNode<S, F> | null): number {
        if (node == null) return 0;
        return node.size;
    }

    /** @private RBSTNodeが持つ、そのノードを根とする部分木が指す区間の総モノイド積を取得します */
    #getProd(node: RBSTNode<S, F> | null): S {
        if (node == null) return this.#e;
        return node.prod;
    }

    /** @private `node`について、その左右の子の(最新の)情報から、`node`自身の`size`と`prod`を再計算します */
    #update(node: RBSTNode<S, F>): void {
        // size: 左右の子それぞれのサイズに自身の1を足す
        node.size = this.#getSize(node.left) + this.#getSize(node.right) + 1;
        // prod: 左→自身→右の順に計算
        node.prod = this.#op(this.#op(this.#getProd(node.left), node.value), this.#getProd(node.right));
    }

    /** @private `node`を根とする部分木に作用`f`を適用します。ただし、`node`のみを即更新し、左右の子への伝搬は代わりに`lazy`にそれをメモすることで遅延させます。 */
    #applyNode(node: RBSTNode<S, F>, f: F): void {
        // 自身は即座に更新してよい
        node.value = this.#mapping(node.value, f, 1);
        // mappingの準同型制約によりprodも簡単に更新できる
        node.prod = this.#mapping(node.prod, f, node.size);
        // 左右の子への伝搬を予約する
        node.lazy = node.lazy === this.#id ? f : this.#composition(f, node.lazy);
    }

    /** @private `node`に溜まった反転フラグ`rev`・遅延作用`lazy`を、`node`の左右の子に(1段だけ)伝搬させます。 */
    #push(node: RBSTNode<S, F>): void {
        // この部分木を反転する必要がある場合、左右を入れ替えて左右に反転フラグを伝搬する
        if (node.rev) {
            // swap1行で書きたいんだけど中間配列生成されちゃうらしいので回避！
            const swap = node.left;
            node.left = node.right;
            node.right = swap;
            if (node.left != null) node.left.rev = !node.left.rev;
            if (node.right != null) node.right.rev = !node.right.rev;
            node.rev = false;
        }
        // 伝搬させる必要のある遅延作用がある場合、伝搬する
        if (node.lazy !== this.#id) {
            if (node.left != null) this.#applyNode(node.left, node.lazy);
            if (node.right != null) this.#applyNode(node.right, node.lazy);
            node.lazy = this.#id;
        }
    }

    /** @private 2つの木`left`, `right`を順序を保ったまま結合し、新しい根を返します。 */
    #merge(left: RBSTNode<S, F> | null, right: RBSTNode<S, F> | null): RBSTNode<S, F> | null {
        // 一方が空ならもう一方を即座に返してOK
        if (left == null) return right;
        if (right == null) return left;
        // 確率 left.size / (left.size + right.size) でleftを、そうでなければrightを根にする
        const leftSize = this.#getSize(left);
        const rightSize = this.#getSize(right);
        // 不等式の左辺は0以上(left.size + right.size)未満の整数で、それがleftSize未満になる確率
        const isLeftSelected = nextUint32() % (leftSize + rightSize) < leftSize;
        if (isLeftSelected) {
            this.#push(left);
            left.right = this.#merge(left.right, right);
            this.#update(left);
            return left;
        } else {
            this.#push(right);
            right.left = this.#merge(left, right.left);
            this.#update(right);
            return right;
        }
    }

    /** @private `node`を根とする木を、[先頭`k`個の木, 残りの木]に2分割して返します。 */
    #split(node: RBSTNode<S, F> | null, k: number): [left: RBSTNode<S, F> | null, right: RBSTNode<S, F> | null] {
        // node自体がnullならnullを返すしかない
        if (node === null) return [null, null];
        // 先にpushを呼んで反転状態を解除する
        this.#push(node);
        const leftSize = this.#getSize(node.left);
        if (k <= leftSize) {
            // k <= leftSizeなら左部分木だけで"先頭k個"が返せるのでそっちを見に行って余りをくっつけて返す
            const [head, rem] = this.#split(node.left, k);
            node.left = rem;
            this.#update(node);
            return [head, node];
        } else {
            // k > leftSizeなら右部分木だけで"残り"が返せるのでそっちを見に行って余りをくっつけて返す
            const [rem, tail] = this.#split(node.right, k - leftSize - 1);
            node.right = rem;
            this.#update(node);
            return [node, tail];
        }
    }

    /**
     * 現在の木が持つ要素数を返します。
     *
     * @summary - Get the number of elements in the tree.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * console.log(rbst.size); // => 5
     * rbst.insert(5, 6); // ※(0-indexedで)5番目に`6`を追加
     * console.log(rbst.size); // => 6
     * ```
     *
     * @returns - 現在の木が持つ要素数
     */
    get size(): number {
        return this.#getSize(this.#root);
    }

    /**
     * 現在の木について、「先頭`k`個」を残して残りを分離し、分離した「残り」の木を得ます。
     * (副作用と戻り値として返されていることを無視すると「先頭`k`個とそれ以降の分割」とみなすことができます。)
     *
     * @summary - Split the tree after the first `k` elements and return the right part.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * const right = rbst.split(2);
     * console.log(rbst.toArray()); // => [1, 2]
     * console.log(right.toArray()); // => [3, 4, 5]
     * ```
     *
     * @param k - こちら側に先頭いくつを残すか
     * @returns - もともとの木の先頭`k`個以外を要素として持つ木
     * @throws {RangeError} - $k$ がこの木が持つ要素数より大きいか $0$ 未満の場合
     */
    split(k: number): LazyReversibleRBST<S, F> {
        if (k < 0 || k > this.size || !Number.isSafeInteger(k))
            throw new RangeError("k must be an integer in [0, size]");
        const [left, right] = this.#split(this.#root, k);
        this.#root = left;
        const R = new LazyReversibleRBST(this.#e, this.#op, this.#mapping, this.#id, this.#composition);
        R.#root = right;
        return R;
    }

    /**
     * 現在の木の後ろに別の木`other`を結合します。
     * 操作後、`other`は要素を持たない(空の)木になります。
     *
     * @summary - Append another tree `other` to the end of this tree.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は合計要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const left = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2]);
     * const right = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [3, 4, 5]);
     * left.merge(right);
     * console.log(left.toArray()); // => [1, 2, 3, 4, 5]
     * console.log(right.size); // => 0 (結合後、otherは空になる)
     * ```
     *
     * @param other - 後ろに結合する別の木
     * @throws {Error} - otherに自身を指定した場合
     */
    merge(other: LazyReversibleRBST<S, F>): void {
        if (other === this) throw new Error("Cannot merge a tree with itself");
        this.#root = this.#merge(this.#root, other.#root);
        other.#root = null;
    }

    /**
     * 配列の`k`番目の要素を取得します。
     * `k`に負数を指定した場合、後ろから`-k`番目(1-indexed)の要素を返します。
     * そのような要素が存在しない場合は`undefined`を返します。
     *
     * @summary - Return the element at index `k` (supports negative indexes).
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [10, 20, 30]);
     * console.log(rbst.at(1)); // => 20
     * console.log(rbst.at(-1)); // => 30 (後ろから1番目)
     * console.log(rbst.at(5)); // => undefined (範囲外)
     * ```
     *
     * @param k - 何番目の要素を得るか。0-indexed
     * @returns - 配列の`k`番目の要素 (`k`が負数なら後ろから`-k`番目の要素。存在しない場合`undefined`)
     */
    at(k: number): S | undefined {
        const index = k >= 0 ? k : this.size + k;
        if (index < 0 || index >= this.size || !Number.isSafeInteger(index)) return undefined;
        let currentNode = this.#root;
        let currentIndex = index;
        while (currentNode) {
            // 部分木に降りるので伝搬を先にやっておく
            this.#push(currentNode);
            const leftSize = this.#getSize(currentNode.left);
            if (currentIndex === leftSize) {
                // まさに今見てるnodeが持つ値を返す
                return currentNode.value;
            }
            if (currentIndex < leftSize) {
                // 左部分木にある
                currentNode = currentNode.left;
            } else {
                // 右部分木にある
                currentIndex -= leftSize + 1;
                currentNode = currentNode.right;
            }
        }
    }

    /**
     * 配列の`k`番目の要素の値を`val`に変更します。
     *
     * @summary - Update the element at index `k` to `val`.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * rbst.set(2, 10);
     * console.log(rbst.toArray()); // => [1, 2, 10, 4, 5]
     * ```
     *
     * @param k - 何番目の要素を変更するか。0-indexed
     * @param val - 変更後の値
     * @throws {RangeError} - $k$ が $0$ 未満・`size` 以上・非整数の場合
     */
    set(k: number, val: S): void {
        if (k < 0 || k >= this.size || !Number.isSafeInteger(k))
            throw new RangeError("k must be an integer in [0, size - 1]");
        const updateStack: RBSTNode<S, F>[] = [];
        let currentNode = this.#root;
        let currentK = k;
        while (currentNode) {
            // 部分木に降りるので伝搬を先にやっておく
            this.#push(currentNode);
            updateStack.push(currentNode);
            const leftSize = this.#getSize(currentNode.left);
            if (currentK === leftSize) {
                // まさに今見てるnodeが書き換える場所なので、書き換えてwhileをbreak
                currentNode.value = val;
                break;
            }
            if (currentK < leftSize) {
                // 左部分木にある
                currentNode = currentNode.left;
            } else {
                // 右部分木にある
                currentK -= leftSize + 1;
                currentNode = currentNode.right;
            }
        }
        // 逆順updateで変更を木の上の方に反映
        for (let i = updateStack.length - 1; i >= 0; i--) {
            this.#update(updateStack[i]);
        }
    }

    /**
     * 現在の配列の`k`番目の直前に要素`val`を挿入します。
     * `k = this.size`のとき、末尾への要素挿入を行います。
     *
     * @summary - Insert `val` right before index `k`.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 4]);
     * rbst.insert(2, 3); // 2番目(0-indexed)の直前に3を挿入
     * rbst.insert(4, 5); // 末尾(sizeと同じindex)に5を挿入
     * console.log(rbst.toArray()); // => [1, 2, 3, 4, 5]
     * ```
     *
     * @param k - 何番目の要素の直前に挿入するか。(sizeと同じだと末尾)
     * @param val - 挿入する値
     * @throws {RangeError} - $k$ が $0$ 未満・`size` 超過・非整数の場合
     */
    insert(k: number, val: S): void {
        if (k < 0 || k > this.size || !Number.isSafeInteger(k))
            throw new RangeError("k must be an integer in [0, size]");
        // 先頭k個とそれ以外で切る
        const [head, tail] = this.#split(this.#root, k);
        // 挿入するノードを作る
        const insertNode = new RBSTNode(val, this.#id);
        // 3つをマージしてもとに戻す
        this.#root = this.#merge(this.#merge(head, insertNode), tail);
    }

    /**
     * 現在の配列の`k`番目の要素を削除します。
     *
     * @summary - Remove the element at index `k`.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * rbst.delete(2);
     * console.log(rbst.toArray()); // => [1, 2, 4, 5]
     * ```
     *
     * @param k - 何番目の要素を削除するか
     * @throws {RangeError} - $k$ が $0$ 未満・`size` 以上・非整数の場合
     */
    delete(k: number): void {
        this.deleteRange(k, k + 1);
    }

    /**
     * 配列の区間 $[l, r)$ の区間モノイド積を計算します。
     *
     * @summary - Compute the monoid product over the range $[l, r)$.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * console.log(rbst.query(1, 4)); // => 9 (index 1〜3 の和: 2 + 3 + 4)
     * ```
     *
     * @param l - 区間の左端 (0-indexed, l含む)
     * @param r - 区間の右端 (0-indexed, r含まない)
     * @returns - 区間 $[l, r)$ のモノイド積
     * @throws {RangeError} - $l \le r$ でないか、範囲外を含む区間を指定したとき
     */
    query(l: number, r: number): S {
        if (l < 0 || r > this.size || l > r || !Number.isSafeInteger(l) || !Number.isSafeInteger(r))
            throw new RangeError("l and r must be integers satisfying 0 <= l <= r <= size");
        if (l === r) return this.#e;
        // 先頭r個とそれ以降で分割 → 前者を先頭l個とそれ以降で分割
        const [rem, tail] = this.#split(this.#root, r);
        const [head, mid] = this.#split(rem, l);
        // midが欲しい区間なので、そのprodを得る
        const ans = this.#getProd(mid);
        // 戻す
        this.#root = this.#merge(this.#merge(head, mid), tail);
        return ans;
    }

    /**
     * 配列の全体の総モノイド積を得ます。
     *
     * @summary - Return the monoid product of all elements in the sequence.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * console.log(rbst.queryAll()); // => 15 (1 + 2 + 3 + 4 + 5)
     * ```
     *
     * @returns - 区間 $[0, \mathrm{size})$ のモノイド積
     */
    queryAll(): S {
        return this.#getProd(this.#root);
    }

    /**
     * 配列の区間 $[l, r)$ すべての要素に、パラメーター `f` で表される作用を適用します。
     *
     * @summary - Apply action `f` to all elements in $[l, r)$.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * rbst.apply(1, 4, 10); // index 1〜3 の要素に10を加算
     * console.log(rbst.toArray()); // => [1, 12, 13, 14, 5]
     * console.log(rbst.query(1, 4)); // => 39 (12 + 13 + 14)
     * ```
     *
     * @param l - 区間の左端 (0-indexed, l含む)
     * @param r - 区間の右端 (0-indexed, r含まない)
     * @param f - 区間 $[l, r)$ に適用する作用
     * @throws {RangeError} - $l \le r$ でないか、範囲外を含む区間を指定したとき
     */
    apply(l: number, r: number, f: F): void {
        if (l < 0 || r > this.size || l > r || !Number.isSafeInteger(l) || !Number.isSafeInteger(r))
            throw new RangeError("l and r must be integers satisfying 0 <= l <= r <= size");
        if (l === r) return;
        // 先頭r個とそれ以降で分割 → 前者を先頭l個とそれ以降で分割
        const [rem, tail] = this.#split(this.#root, r);
        const [head, mid] = this.#split(rem, l);
        // midが適用先の区間なので、fを適用する
        if (mid != null) this.#applyNode(mid, f);
        // 戻す
        this.#root = this.#merge(this.#merge(head, mid), tail);
    }

    /**
     * 配列の区間 $[l, r)$ を前後反転します。
     *
     * @summary - Reverse the order of elements in $[l, r)$.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * rbst.reverse(1, 4); // index 1〜3 ([2, 3, 4]) を反転
     * console.log(rbst.toArray()); // => [1, 4, 3, 2, 5]
     * ```
     *
     * @param l - 区間の左端 (0-indexed, l含む)
     * @param r - 区間の右端 (0-indexed, r含まない)
     * @throws {RangeError} - $l \le r$ でないか、範囲外を含む区間を指定したとき
     */
    reverse(l: number, r: number): void {
        if (l < 0 || r > this.size || l > r || !Number.isSafeInteger(l) || !Number.isSafeInteger(r))
            throw new RangeError("l and r must be integers satisfying 0 <= l <= r <= size");
        if (l === r) return;
        // 先頭r個とそれ以降で分割 → 前者を先頭l個とそれ以降で分割
        const [rem, tail] = this.#split(this.#root, r);
        const [head, mid] = this.#split(rem, l);
        // midが適用先の区間なので、反転フラグを立てる
        if (mid != null) mid.rev = !mid.rev;
        // 戻す
        this.#root = this.#merge(this.#merge(head, mid), tail);
    }

    /**
     * 配列の`k`番目の要素に、パラメーター`f`で表される作用を適用します。
     *
     * @summary - Apply action `f` to the element at index `k`.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * rbst.applyAt(2, 10); // 2番目の要素に10を加算
     * console.log(rbst.at(2)); // => 13
     * ```
     *
     * @param k - 作用を適用する要素のindex (0-indexed)
     * @param f - `k`番目に適用する作用
     * @throws {RangeError} - 範囲外を指定したとき
     */
    applyAt(k: number, f: F): void {
        this.apply(k, k + 1, f);
    }

    /**
     * 配列の区間 $[l, r)$ を、`m` 番目を基準に巡回シフトします。
     * 具体的には、$[l, m)$ と $[m, r)$ の入れ替えを行います。
     *
     * @summary - Rotate the range $[l, r)$ so that index `m` becomes the new first element.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * rbst.rotate(1, 3, 5); // [1, 3) ([2, 3]) と [3, 5) ([4, 5]) を入れ替え
     * console.log(rbst.toArray()); // => [1, 4, 5, 2, 3]
     * ```
     *
     * @param l - 巡回シフト範囲の左端 (0-indexed, l含む)
     * @param m - シフト後に左端に来る要素のindex (0-indexed)
     * @param r - 巡回シフト範囲の右端 (0-indexed, r含まない)
     * @throws {RangeError} - $l \le m \le r$ でないか、範囲外を含む区間を指定したとき
     */
    rotate(l: number, m: number, r: number): void {
        if (
            l < 0 ||
            r > this.size ||
            l > m ||
            m > r ||
            !Number.isSafeInteger(l) ||
            !Number.isSafeInteger(r) ||
            !Number.isSafeInteger(m)
        )
            throw new RangeError("l, m, r must be integers satisfying 0 <= l <= m <= r <= size");
        if (l === r) return;
        // head [0, l)・left [l, m)・right [m, r)・tail [r, size)に分けて、head→right→left→tailの順につなぎ直す
        const [rem1, tail] = this.#split(this.#root, r);
        const [rem2, right] = this.#split(rem1, m);
        const [head, left] = this.#split(rem2, l);
        this.#root = this.#merge(this.#merge(head, right), this.#merge(left, tail));
    }

    /**
     * 配列の区間 $[l, r)$ を削除します。
     *
     * @summary - Remove all elements in the range $[l, r)$.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * rbst.deleteRange(1, 4); // index 1〜3 を削除
     * console.log(rbst.toArray()); // => [1, 5]
     * ```
     *
     * @param l - 区間の左端 (0-indexed, l含む)
     * @param r - 区間の右端 (0-indexed, r含まない)
     * @throws {RangeError} - $l \le r$ でないか、範囲外を含む区間を指定したとき
     */
    deleteRange(l: number, r: number): void {
        if (l < 0 || r > this.size || l > r || !Number.isSafeInteger(l) || !Number.isSafeInteger(r))
            throw new RangeError("l and r must be integers satisfying 0 <= l <= r <= size");
        if (l === r) return;
        // [l, r)とその前後に分ける
        const [rem, tail] = this.#split(this.#root, r);
        const [head, _mid] = this.#split(rem, l);
        // midを捨ててheadとtailをmergeして戻す
        this.#root = this.#merge(head, tail);
    }

    /**
     * 配列の`k`番目の直前に別の配列(木)`other`を挿入します。
     * 操作後、`other`は要素を持たない(空の)木になります。
     *
     * @summary - Insert another tree `other` right before index `k`.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は結合する2つの木の要素数の和
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 5]);
     * const other = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [2, 3, 4]);
     * rbst.insertTree(1, other); // 1番目(0-indexed)の直前にotherを挿入
     * console.log(rbst.toArray()); // => [1, 2, 3, 4, 5]
     * console.log(other.size); // => 0 (挿入後、otherは空になる)
     * ```
     *
     * @param k - 何番目の要素の直前に挿入するか。(sizeと同じだと末尾)
     * @param other - 挿入する配列(木)
     * @throws {Error} - otherに自身を指定した場合
     * @throws {RangeError} - $k$ が $0$ 未満・`size` 超過・非整数の場合
     */
    insertTree(k: number, other: LazyReversibleRBST<S, F>): void {
        if (other === this) throw new Error("Cannot insert a tree into itself");
        if (k < 0 || k > this.size || !Number.isSafeInteger(k))
            throw new RangeError("k must be an integer in [0, size]");
        // [0, k)と[k, size)に分ける
        const [head, tail] = this.#split(this.#root, k);
        // other.#rootを間に挟むようにmerge
        this.#root = this.#merge(this.#merge(head, other.#root), tail);
        // other.#rootはnullに
        other.#root = null;
    }

    /**
     * @private
     * 部分木を走査するためのジェネレーターです。自身とその子孫について、in-orderで走査してyieldします。
     *
     * @param node - 走査の開始点となるnode
     * @returns ジェネレーターは、LazyReversibleRBST内のnodeを根とする部分木の範囲の要素を先頭側から順にyieldします
     */
    *#inOrderTraversal(node: RBSTNode<S, F> | null): Generator<S, void, undefined> {
        if (node == null) return;
        const stack: RBSTNode<S, F>[] = [];
        let current: RBSTNode<S, F> | null = node;
        while (current !== null || stack.length > 0) {
            while (current !== null) {
                this.#push(current);
                stack.push(current);
                current = current.left;
            }
            current = stack.pop()!;
            yield current.value;
            current = current.right;
        }
    }

    /**
     * 現在持っている要素を配列に書き出します。
     *
     * @summary - Return all elements in order as a new array.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * rbst.reverse(0, 3);
     * console.log(rbst.toArray()); // => [3, 2, 1, 4, 5]
     * ```
     *
     * @returns - 現在このインスタンスが持っている要素を順番通り配列に書き出したもの
     */
    toArray(): S[] {
        return Array.from(this.#inOrderTraversal(this.#root));
    }

    /**
     * この配列(木)内の全要素を先頭から順番通り列挙するイテレーターを返します。
     * このイテレーターは、配列(木)内の全要素を順にyieldします。
     *
     * @summary - Iterate over all elements in the sequence in order.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - 全要素の反復: $\mathrm{worst}\ O(N)$, ただし $N$ は要素数
     *
     * @example for...of ループを用いた反復処理
     * このメソッドが存在することで、`for...of`ループを使用して`LazyReversibleRBST`内の要素を反復処理できます。
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3]);
     * for (const val of rbst) {
     *     console.log(val);
     * }
     * // Expected Log Outputs :
     * // <number> 1
     * // <number> 2
     * // <number> 3
     * ```
     *
     * @example イテレーターを手動で手繰る
     * 返されたイテレーターオブジェクトの`next()`メソッドを手動で呼び出すことで、反復処理の制御を細かく行うこともできます。
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3]);
     * const iterator = rbst[Symbol.iterator]();
     * console.log(iterator.next().value); // Expected Log Output : 1
     * console.log(iterator.next().value); // Expected Log Output : 2
     * console.log(iterator.next().value); // Expected Log Output : 3
     * console.log(iterator.next().done);  // Expected Log Output : true
     * console.log(iterator.next().value); // Expected Log Output : undefined
     * ```
     *
     * @yields - 配列内の要素
     */
    *[Symbol.iterator](): Generator<S, void, undefined> {
        yield* this.#inOrderTraversal(this.#root);
    }

    /**
     * 区間の左端`l`を固定して、区間の総モノイド積が条件`fn`を満たせる最大の右端`r`を返します。
     *
     * @summary - Find the largest `r` such that `fn(query(l, r))` holds.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * // l = 1 から始めて、区間和が6以下である最大のrを探索
     * console.log(rbst.maxRight(1, (sum) => sum <= 6)); // => 3 ([1, 3)の和は2+3=5で6以下、[1, 4)の和は9で6超過のため)
     * ```
     *
     * @param l - 区間の左端 (0-indexed, l含む)
     * @param fn - 区間の総モノイド積が満たすべき条件 (積`s: S`を取って条件を満たすかをbooleanで返す関数)
     * @returns - 条件を満たす最長の区間 $[l, r)$ の `r` (0-indexed, `r` 含まない)
     * @throws {RangeError} - `l`が範囲外の場合
     * @throws {Error} - `fn(e)`は`true`である必要があり、そうでない場合はError
     */
    maxRight(l: number, fn: (s: S) => boolean): number {
        if (!fn(this.#e)) throw new Error("fn(e) must be true");
        if (l < 0 || l > this.size || !Number.isSafeInteger(l))
            throw new RangeError("l must be an integer in [0, size]");
        if (l === this.size) return this.size;
        // 一旦lより左は除外する
        const [head, range] = this.#split(this.#root, l);
        // whileループで降りる
        let current = range;
        let acc = this.#e;
        let offset = l;
        while (current) {
            this.#push(current);
            // 左の子全体を試す
            const acc_left = this.#op(acc, this.#getProd(current.left));
            // 左の子の中にrがある場合はそっちに入る
            if (!fn(acc_left)) {
                current = current.left;
                continue;
            }
            // 左の子は採用する
            acc = acc_left;
            offset += this.#getSize(current.left);
            // node自身を試す
            const acc_self = this.#op(acc, current.value);
            // nodeまで含めるとNGなら左の子まででちょうど終わり
            if (!fn(acc_self)) {
                break;
            }
            // node自身を採用して右の子にはいる
            acc = acc_self;
            offset += 1;
            current = current.right;
        }
        // 一旦戻す
        this.#root = this.#merge(head, range);
        // 答えはoffset
        return offset;
    }

    /**
     * 区間の右端`r`を固定して、区間の総モノイド積が条件`fn`を満たせる最小の左端`l`を返します。
     *
     * @summary - Find the smallest `l` such that `fn(query(l, r))` holds.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 2, 3, 4, 5]);
     * // r = 5 から始めて、区間和が10以下である最小のlを探索
     * console.log(rbst.minLeft(5, (sum) => sum <= 10)); // => 3 ([3, 5)の和は4+5=9で10以下、[2, 5)の和は12で10超過のため)
     * ```
     *
     * @param r - 区間の右端 (0-indexed, r含まない)
     * @param fn - 区間の総モノイド積が満たすべき条件 (積`s: S`を取って条件を満たすかをbooleanで返す関数)
     * @returns - 条件を満たす最長の区間 $[l, r)$ の `l` (0-indexed, `l` 含む)
     * @throws {RangeError} - `r`が範囲外の場合
     * @throws {Error} - `fn(e)`は`true`である必要があり、そうでない場合はError
     */
    minLeft(r: number, fn: (s: S) => boolean): number {
        if (!fn(this.#e)) throw new Error("fn(e) must be true");
        if (r < 0 || r > this.size || !Number.isSafeInteger(r))
            throw new RangeError("r must be an integer in [0, size]");
        if (r === 0) return 0;
        // 一旦rより右は除外する
        const [range, tail] = this.#split(this.#root, r);
        // whileループで降りる
        let current = range;
        let acc = this.#e;
        let offset = r;
        while (current) {
            this.#push(current);
            // 右の子全体を試す
            const acc_right = this.#op(this.#getProd(current.right), acc);
            // 右の子の中にlがある場合はそっちに入る
            if (!fn(acc_right)) {
                current = current.right;
                continue;
            }
            // 右の子は採用する
            acc = acc_right;
            offset -= this.#getSize(current.right);
            // node自身を試す
            const acc_self = this.#op(current.value, acc);
            // nodeまで含めるとNGなら右の子まででちょうど終わり
            if (!fn(acc_self)) {
                break;
            }
            // node自身を採用して左の子にはいる
            acc = acc_self;
            offset -= 1;
            current = current.left;
        }
        // 一旦戻す
        this.#root = this.#merge(range, tail);
        // 答えはoffset
        return offset;
    }

    /**
     * 配列が`compareFn`でソートされていることを前提として、`val`**以上**と判定される最初の要素のindexを取得します。
     * そのような要素が存在しない場合はundefinedを返します。
     *
     * @summary - Find the first element greater than or equal to `val` in a sorted sequence.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和 (昇順ソート済み配列での探索)
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 3, 3, 5]);
     * console.log(rbst.lowerBound(3, (a, b) => a - b)); // => { index: 1, value: 3 } (重複時は最初のindex)
     * console.log(rbst.lowerBound(4, (a, b) => a - b)); // => { index: 3, value: 5 }
     * console.log(rbst.lowerBound(6, (a, b) => a - b)); // => undefined
     * ```
     *
     * @param val - 基準値
     * @param compareFn - ソート比較関数(aがbより先なら負、aがbより後なら正、順序が等しいなら0を返す)
     * @returns - 基準値以上と判定される最初の要素のindexとその値
     */
    lowerBound(val: S, compareFn: (a: S, b: S) => number): { index: number; value: S } | undefined {
        /** 現在の探索位置 */
        let currentNode = this.#root;
        /** 現在の探索位置を根とする部分木の先頭より左にある要素の数 */
        let baseIndex = 0;
        // 探索位置と別で「暫定最も左のNodeとそのindex」を持つ必要があって、持つ
        /** 今見つかっている最も左のNode */
        let candNode: RBSTNode<S, F> | null = null;
        /** candNodeのindex */
        let candIndex = 0;
        // 木を降りながら……
        while (currentNode) {
            // まずpushしておく
            this.#push(currentNode);
            // 左に降りるべきか右に降りるべきかを確認
            const leftSize = this.#getSize(currentNode.left);
            const compare = compareFn(val, currentNode.value);
            // compare <= 0なら左の子に降りれる可能性があり、暫定1位を更新して左へ降りる
            if (compare <= 0) {
                // 暫定1位であるcurrentNodeはbaseIndex + 左部分木の要素数番目
                candIndex = baseIndex + leftSize;
                candNode = currentNode;
                currentNode = currentNode.left;
            } else {
                // そうでないなら右の子に条件を満たすやつを探しに行く必要がある
                // 右に降りた先の部分木より前のやつが左部分木とcurrentNodeのleftSize+1個増えるので、足す
                baseIndex += leftSize + 1;
                currentNode = currentNode.right;
            }
        }
        if (candNode != null) {
            return { index: candIndex, value: candNode.value };
        } else {
            return undefined;
        }
    }

    /**
     * 配列が`compareFn`でソートされていることを前提として、`val`**を超える**と判定される最初の要素のindexを取得します。
     * そのような要素が存在しない場合はundefinedを返します。
     *
     * @summary - Find the first element strictly greater than `val` in a sorted sequence.
     * @since Introduced in v2.5.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は要素数
     *
     * @example 作用: 区間加算 / 区間総積: 区間和 (昇順ソート済み配列での探索)
     * ```ts
     * const rbst = new LazyReversibleRBST(0, (a, b) => a + b, (s, f, len) => s + f * len, 0, (newF, oldF) => newF + oldF, [1, 3, 3, 5]);
     * console.log(rbst.upperBound(3, (a, b) => a - b)); // => { index: 3, value: 5 } (3より大きい最初の要素)
     * console.log(rbst.upperBound(5, (a, b) => a - b)); // => undefined
     * ```
     *
     * @param val - 基準値
     * @param compareFn - ソート比較関数(aがbより先なら負、aがbより後なら正、順序が等しいなら0を返す)
     * @returns - 基準値を超えると判定される最初の要素のindexとその値
     */
    upperBound(val: S, compareFn: (a: S, b: S) => number): { index: number; value: S } | undefined {
        /** 現在の探索位置 */
        let currentNode = this.#root;
        /** 現在の探索位置を根とする部分木の先頭より左にある要素の数 */
        let baseIndex = 0;
        // 探索位置と別で「暫定最も左のNodeとそのindex」を持つ必要があって、持つ
        /** 今見つかっている最も左のNode */
        let candNode: RBSTNode<S, F> | null = null;
        /** candNodeのindex */
        let candIndex = 0;
        // 木を降りながら……
        while (currentNode) {
            // まずpushしておく
            this.#push(currentNode);
            // 左に降りるべきか右に降りるべきかを確認
            const leftSize = this.#getSize(currentNode.left);
            const compare = compareFn(val, currentNode.value);
            // compare < 0なら左の子に降りれる可能性があり、暫定1位を更新して左へ降りる
            if (compare < 0) {
                // 暫定1位であるcurrentNodeはbaseIndex + 左部分木の要素数番目
                candIndex = baseIndex + leftSize;
                candNode = currentNode;
                currentNode = currentNode.left;
            } else {
                // そうでないなら右の子に条件を満たすやつを探しに行く必要がある
                // 右に降りた先の部分木より前のやつが左部分木とcurrentNodeのleftSize+1個増えるので、足す
                baseIndex += leftSize + 1;
                currentNode = currentNode.right;
            }
        }
        if (candNode != null) {
            return { index: candIndex, value: candNode.value };
        } else {
            return undefined;
        }
    }
}
