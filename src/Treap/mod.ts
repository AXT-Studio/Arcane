// ================================================================
// Utilities
// ================================================================

/**
 * Treapのノードを表すクラス
 * @template K - キーの型
 * @template V - 値の型
 */
class TreapNode<K, V> {
    /** ノードのキー */
    key: K;
    /** ノードの値 */
    value: V;
    /**  0以上1以下の値で、大きい値のほうが優先度が高いことを表します */
    priority: number;
    /** 自分自身を含むサブツリーの要素数 */
    size: number;
    /** 左の子ノード */
    left: TreapNode<K, V> | null;
    /** 右の子ノード */
    right: TreapNode<K, V> | null;

    constructor(key: K, value: V) {
        this.key = key;
        this.value = value;
        this.priority = Math.random();
        this.left = null;
        this.right = null;
        this.size = 1;
    }
}

// ================================================================
// Exports
// ================================================================

/**
 * 平衡二分探索木の一種であるTreapを実装したクラスです。
 *
 * @summary - Treap (randomized balanced binary search tree) key-value map.
 * @since Introduced in v1.0.0
 *
 * @template K - キーの型
 * @template V - 値の型
 */
export class Treap<K, V> {
    /**
     * 根となるノード
     *
     * @summary - Root node of the treap.
     * @since Introduced in v1.0.0
     */
    root: TreapNode<K, V> | null;
    /** キーを比較するための関数。aがbより先なら負、aがbより後なら正、順序が等しいなら0を返す。 */
    #keyCompareFn: (a: K, b: K) => number;

    /**
     * 新しいTreapインスタンスを生成します。
     *
     * @summary - Create a new `Treap` instance.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * ```
     *
     * @param keyCompareFn - キーを比較するための関数。aがbより先なら負、aがbより後なら正、順序が等しいなら0を返す。
     */
    constructor(keyCompareFn: (a: K, b: K) => number) {
        this.root = null;
        this.#keyCompareFn = keyCompareFn;
    }

    /**
     * @private
     * 2つのTreapをマージして、新しいTreapを返します。
     */
    static #merge<K, V>(left: TreapNode<K, V> | null, right: TreapNode<K, V> | null): TreapNode<K, V> | null {
        if (!left) return right;
        if (!right) return left;
        if (left.priority > right.priority) {
            left.right = Treap.#merge(left.right, right);
            left.size = 1 + Treap.#getSize(left.left) + Treap.#getSize(left.right);
            return left;
        } else {
            right.left = Treap.#merge(left, right.left);
            right.size = 1 + Treap.#getSize(right.left) + Treap.#getSize(right.right);
            return right;
        }
    }

    /**
     * @private
     * Treapをkを基準に"keyがk以下の木"と"keyがkより大きい木"に分割します。
     * @param rootNode - 分割対象のTreapの根となるノード
     * @param k - 分割の基準となるキー
     * @param keyCompareFn - キーを比較するための関数。aがbより先なら負、aがbより後なら正、順序が等しいなら0を返す。
     */
    static #split<K, V>(
        rootNode: TreapNode<K, V> | null,
        k: K,
        keyCompareFn: (a: K, b: K) => number,
    ): { left: TreapNode<K, V> | null; right: TreapNode<K, V> | null } {
        if (!rootNode) return { left: null, right: null };
        if (keyCompareFn(rootNode.key, k) <= 0) {
            // 根がk以下 -> rootNodeが左の木 / rootNode.rightを分割して左をrootNode.right、右を右の木に
            const right_split = Treap.#split(rootNode.right, k, keyCompareFn);
            rootNode.right = right_split.left;
            rootNode.size = 1 + Treap.#getSize(rootNode.left) + Treap.#getSize(rootNode.right);
            return { left: rootNode, right: right_split.right };
        } else {
            // 根がkより大きい -> rootNodeが右の木 / rootNode.leftを分割して左を左の木、右をrootNode.leftに
            const left_split = Treap.#split(rootNode.left, k, keyCompareFn);
            rootNode.left = left_split.right;
            rootNode.size = 1 + Treap.#getSize(rootNode.left) + Treap.#getSize(rootNode.right);
            return { left: left_split.left, right: rootNode };
        }
    }

    /**
     * @private
     * Treapをkを基準に"keyがk未満の木"・"keyがkと等しいノード"・"keyがkより大きい木"に分割します。
     * @param rootNode - 分割対象のTreapの根となるノード
     * @param k - 分割の基準となるキー
     * @param keyCompareFn - キーを比較するための関数。aがbより先なら負、aがbより後なら正、順序が等しいなら0を返す。
     */
    static #splitThreeWays<K, V>(
        rootNode: TreapNode<K, V> | null,
        k: K,
        keyCompareFn: (a: K, b: K) => number,
    ): {
        less: TreapNode<K, V> | null;
        equal: TreapNode<K, V> | null;
        greater: TreapNode<K, V> | null;
    } {
        if (!rootNode) return { less: null, equal: null, greater: null };
        // - split1.left: key以下 / split1.right: keyより大きい
        const split1 = Treap.#split(rootNode, k, keyCompareFn);
        // - split2.left: key未満 / split2.right: keyと等しい
        const split2 = Treap.#split(split1.left, k, (a, b) => {
            const cmp = keyCompareFn(a, b);
            return cmp === 0 ? 1 : cmp; // 等しい場合は常にa > bとみなす
        });
        return {
            less: split2.left,
            equal: split2.right,
            greater: split1.right,
        };
    }

    /**
     * @private
     * TreapNodeのサイズを安全に取得します。
     * @param node
     */
    static #getSize<K, V>(node: TreapNode<K, V> | null): number {
        return node ? node.size : 0;
    }

    /**
     * @private
     * keyを持つノードがあれば、それを削除した部分木に書き換えたうえで返します。
     * @param node - 対象の部分木のノード
     * @param k - 削除するキー
     * @param keyCompareFn - キーを比較するための関数。aがbより先なら負、aがbより後なら正、順序が等しいなら0を返す。
     */
    static #removeNodeIfExist<K, V>(
        node: TreapNode<K, V> | null,
        key: K,
        keyCompareFn: (a: K, b: K) => number,
    ): TreapNode<K, V> | null {
        if (!node) return null;
        // どうせO(log N)回なので普通に再帰で書けば良いです
        const cmp = keyCompareFn(key, node.key);
        // 今のノードが削除対象なら子同士をmerge
        if (cmp === 0) return Treap.#merge(node.left, node.right);
        // 左の部分木にあるなら左を見に行くし、そうでなければ右を見に行く
        if (cmp < 0) {
            node.left = Treap.#removeNodeIfExist(node.left, key, keyCompareFn);
        } else {
            node.right = Treap.#removeNodeIfExist(node.right, key, keyCompareFn);
        }
        // サイズは正しく更新すること！
        node.size = 1 + Treap.#getSize(node.left) + Treap.#getSize(node.right);
        return node;
    }

    /**
     * @private
     * keyを持つノードが部分木にあればそのノードを、なければnullを返します。
     * @param k - 削除するキー
     */
    #findNode(key: K): TreapNode<K, V> | null {
        let currentTargetNode = this.root;
        // まあ、繰り返し降りて探すだけですね
        while (currentTargetNode) {
            const cmp = this.#keyCompareFn(key, currentTargetNode.key);
            if (cmp === 0) return currentTargetNode;
            currentTargetNode = cmp < 0 ? currentTargetNode.left : currentTargetNode.right;
        }
        return null;
    }

    /**
     * キーと値のペアをTreapに挿入します。
     * すでに同じキーが存在する場合は、その値を上書きします。
     *
     * @summary - Insert or update a key-value pair in the treap.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は `Treap` 内の要素数
     *
     * @example
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * treap.set(1, 'one');
     * treap.set(2, 'two');
     * treap.set(1, 'uno'); // 1のvalueは"uno"に上書きされる
     * console.log(treap.get(1)); // => "uno"
     * console.log(treap.get(2)); // => "two"
     * ```
     *
     * @param key - 挿入する要素のキー
     * @param value - 挿入する要素の値
     */
    set(key: K, value: V): void {
        // キーが既存のものなら値を差し替えるだけでよい (split/mergeはしなくていい)
        const found = this.#findNode(key);
        if (found) {
            found.key = key;
            found.value = value;
            return;
        }
        // keyが存在しない場合、1回のsplitで未満と超過に分かれることが保証されるので分けて足してくっつける
        const { left, right } = Treap.#split(this.root, key, this.#keyCompareFn);
        this.root = Treap.#merge<K, V>(Treap.#merge<K, V>(left, new TreapNode(key, value)), right);
    }

    /**
     * キーに対応する値をTreapから削除します。
     * そのキーが存在しない場合は何もしません。
     *
     * @summary - Remove the entry with the specified key from the treap.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は `Treap` 内の要素数
     *
     * @example
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * treap.set(1, 'one');
     * treap.set(2, 'two');
     * treap.delete(1);
     * console.log(treap.get(1)); // => undefined
     * console.log(treap.get(2)); // => "two"
     * treap.delete(3); // 存在しないキーの削除は無視される
     * console.log(treap.get(2)); // => "two" (影響なし)
     * ```
     *
     * @param key - 削除する要素のキー
     */
    delete(key: K): void {
        // ほぼそれをやるメソッドができたので、呼ぶだけ
        this.root = Treap.#removeNodeIfExist<K, V>(this.root, key, this.#keyCompareFn);
    }

    /**
     * キーに対応する値をTreapから取得します。
     * そのキーが存在しない場合は`undefined`を返します。
     *
     * @summary - Get the value associated with the specified key.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は `Treap` 内の要素数
     *
     * @example
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * treap.set(1, 'one');
     * treap.set(2, 'two');
     * console.log(treap.get(1)); // => "one"
     * console.log(treap.get(2)); // => "two"
     * console.log(treap.get(3)); // => undefined (存在しないキー)
     * ```
     *
     * @param key - 取得する要素のキー
     * @returns - 指定されたキーの要素の値、存在しない場合は`undefined`
     */
    get(key: K): V | undefined {
        // findNodeが見つけてきてくれるのでそれを呼ぶ
        return this.#findNode(key)?.value;
    }

    /**
     * キー"以上"と判定される最小のキー・その値・その順位(0-indexed)を取得します。
     * そのようなキーが存在しない場合は`undefined`を返します。
     *
     * @summary - Find the smallest entry with a key greater than or equal to `key`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は `Treap` 内の要素数
     *
     * @example
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * treap.set(1, 'one');
     * treap.set(3, 'three');
     * treap.set(5, 'five');
     * console.log(treap.lowerBound(0)); // => { key: 1, value: 'one', index: 0 } (keyが0以上の最小のキーは0番目の{1 -> 'one'})
     * console.log(treap.lowerBound(3)); // => { key: 3, value: 'three', index: 1 } (keyが3以上の最小のキーは1番目の{3 -> 'three'})
     * console.log(treap.lowerBound(6)); // => undefined (6以上のキーは存在しない)
     * ```
     *
     * @param key - 基準となるキー
     * @returns - キーがkey以上の最小のキー・その値・その順位(0-indexed)。存在しない場合は`undefined`
     */
    lowerBound(key: K): { key: K; value: V; index: number } | undefined {
        let currentTargetNode = this.root;
        /** @type {TreapNode<K,V> | undefined} */
        let candidateNode: TreapNode<K, V> | undefined;
        // indexを得るためにメモを用意
        let indexBase = 0;
        let candidateIndex = 0;
        // 木を下りながら……
        while (currentTargetNode) {
            const leftSize = Treap.#getSize(currentTargetNode.left);
            const cmp = this.#keyCompareFn(key, currentTargetNode.key);
            if (cmp === 0) {
                candidateIndex = indexBase + leftSize;
                return {
                    key: currentTargetNode.key,
                    value: currentTargetNode.value,
                    index: candidateIndex,
                };
            } else if (cmp < 0) {
                candidateIndex = indexBase + leftSize;
                candidateNode = currentTargetNode;
                currentTargetNode = currentTargetNode.left;
            } else {
                indexBase += leftSize + 1;
                currentTargetNode = currentTargetNode.right;
            }
        }
        if (candidateNode) {
            return { key: candidateNode.key, value: candidateNode.value, index: candidateIndex };
        } else {
            return undefined;
        }
    }

    /**
     * キー"より大きい"と判定される最小のキー・その値・その順位(0-indexed)を取得します。
     * そのようなキーが存在しない場合は`undefined`を返します。
     *
     * @summary - Find the smallest entry with a key strictly greater than `key`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は `Treap` 内の要素数
     *
     * @example
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * treap.set(1, 'one');
     * treap.set(3, 'three');
     * treap.set(5, 'five');
     * console.log(treap.upperBound(0)); // => { key: 1, value: 'one', index: 0 } (keyが0より大きい最小のキーは0番目の{1 -> 'one'})
     * console.log(treap.upperBound(3)); // => { key: 5, value: 'five', index: 2 } (keyが3より大きい最小のキーは2番目の{5 -> 'five'})
     * console.log(treap.upperBound(5)); // => undefined (5より大きいキーは存在しない)
     * ```
     *
     * @param key - 基準となるキー
     * @returns - キーがkeyより大きい最小のキー・その値・その順位(0-indexed)。存在しない場合は`undefined`
     */
    upperBound(key: K): { key: K; value: V; index: number } | undefined {
        let currentTargetNode = this.root;
        /** @type {TreapNode<K,V> | undefined} */
        let candidateNode: TreapNode<K, V> | undefined;
        // indexを得るためにメモを用意
        let indexBase = 0;
        let candidateIndex = 0;
        // 木を下りながら……
        while (currentTargetNode) {
            const leftSize = Treap.#getSize(currentTargetNode.left);
            const cmp = this.#keyCompareFn(key, currentTargetNode.key);
            if (cmp < 0) {
                candidateIndex = indexBase + leftSize;
                candidateNode = currentTargetNode;
                currentTargetNode = currentTargetNode.left;
            } else {
                indexBase += leftSize + 1;
                currentTargetNode = currentTargetNode.right;
            }
        }
        if (candidateNode) {
            return { key: candidateNode.key, value: candidateNode.value, index: candidateIndex };
        } else {
            return undefined;
        }
    }

    /**
     * キー"以下"と判定される最大のキー・その値・その順位(0-indexed)を取得します。
     * そのようなキーが存在しない場合は`undefined`を返します。
     *
     * @summary - Find the largest entry with a key less than or equal to `key`.
     * @since Introduced in v2.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は `Treap` 内の要素数
     *
     * @example
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * treap.set(1, 'one');
     * treap.set(3, 'three');
     * treap.set(5, 'five');
     * console.log(treap.floor(2)); // => { key: 1, value: 'one', index: 0 } (keyが2以下で最大のキーは0番目の{1 -> 'one'})
     * console.log(treap.floor(3)); // => { key: 3, value: 'three', index: 1 } (keyが3以下で最大のキーは1番目の{3 -> 'three'})
     * console.log(treap.floor(0)); // => undefined (0以下のキーは存在しない)
     * ```
     *
     * @param key - 基準となるキー
     * @returns - キーがkey以下となる最大のキー・その値・その順位(0-indexed)。存在しない場合は`undefined`
     */
    floor(key: K): { key: K; value: V; index: number } | undefined {
        let currentTargetNode = this.root;
        let candidateNode: TreapNode<K, V> | undefined;
        let indexBase = 0;
        let candidateIndex = 0;
        while (currentTargetNode) {
            const leftSize = Treap.#getSize(currentTargetNode.left);
            if (this.#keyCompareFn(key, currentTargetNode.key) < 0) {
                currentTargetNode = currentTargetNode.left;
            } else {
                candidateIndex = indexBase + leftSize;
                candidateNode = currentTargetNode;
                indexBase += leftSize + 1;
                currentTargetNode = currentTargetNode.right;
            }
        }
        if (candidateNode) {
            return { key: candidateNode.key, value: candidateNode.value, index: candidateIndex };
        } else {
            return undefined;
        }
    }

    /**
     * Treap内でk番目に小さい要素のキーと値を取得します。
     * kは0始まりのインデックスです。
     * そのような要素が存在しない場合は`undefined`を返します。
     *
     * @summary - Return the `k`-th smallest key-value pair (0-indexed).
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は `Treap` 内の要素数
     * - 注意点
     *     - kは0以上である必要があり、これを満たさない場合は例外がスローされます。
     *     - kがTreap内の要素数以上の場合は`undefined`を返します。
     *
     * @example
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * treap.set(10, 'ten');
     * treap.set(20, 'twenty');
     * treap.set(30, 'thirty');
     * console.log(treap.kthElement(0)); // => { key: 10, value: 'ten' } (0番目に小さい要素)
     * console.log(treap.kthElement(1)); // => { key: 20, value: 'twenty' } (1番目に小さい要素)
     * console.log(treap.kthElement(2)); // => { key: 30, value: 'thirty' } (2番目に小さい要素)
     * console.log(treap.kthElement(3)); // => undefined (3番目に小さい要素は存在しない)
     * ```
     *
     * @param k - 取得する要素のインデックス (0-indexed)
     * @returns - k番目に小さい要素のキーと値、存在しない場合は`undefined`
     * @throws {RangeError} - kが0未満の場合
     */
    kthElement(k: number): { key: K; value: V } | undefined {
        let currentTargetNode = this.root;
        let currentK = k;
        if (currentK < 0) {
            throw new RangeError("k is out of bounds");
        }
        while (currentTargetNode) {
            const leftSize = Treap.#getSize(currentTargetNode.left);
            if (currentK < leftSize) {
                currentTargetNode = currentTargetNode.left;
            } else if (currentK === leftSize) {
                return {
                    key: currentTargetNode.key,
                    value: currentTargetNode.value,
                };
            } else {
                currentK -= leftSize + 1;
                currentTargetNode = currentTargetNode.right;
            }
        }
        return undefined;
    }

    /**
     * このTreap内にある、キーがkey(未満|以下|以上|超過)の要素の数を取得します。
     *
     * @summary - Count elements whose keys are $<$, $\le$, $>$, and $\ge$ `key`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{expected}\ O(\log N)$, ただし $N$ は `Treap` 内の要素数
     *
     * @example
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * treap.set(10, 'ten');
     * treap.set(20, 'twenty');
     * treap.set(30, 'thirty');
     * const counts = treap.countAllComparisons(20);
     * console.log(counts);
     * // => {
     * //   less: 1,       // 20未満の要素は10の1つ
     * //   lessEqual: 2,  // 20以下の要素は10と20の2つ
     * //   greater: 1,    // 20より大きい要素は30の1つ
     * //   greaterEqual: 2 // 20以上の要素は20と30の2つ
     * // }
     * ```
     *
     * @param key - 比較の基準となるキー
     * @returns - key未満(less)・key以下(lessEqual)・keyより大きい(greater)・key以上(greaterEqual)の要素数を含むオブジェクト
     */
    countAllComparisons(key: K): {
        less: number;
        lessEqual: number;
        greater: number;
        greaterEqual: number;
    } {
        if (!this.root) {
            return { less: 0, lessEqual: 0, greater: 0, greaterEqual: 0 };
        }
        // 現在の木を"key未満"・"keyと等しい"・"keyより大きい"の3つに分割
        const { less, equal, greater } = Treap.#splitThreeWays<K, V>(this.root, key, this.#keyCompareFn);
        // それぞれの要素数を取得
        const lessCount = Treap.#getSize<K, V>(less);
        const equalCount = Treap.#getSize<K, V>(equal);
        const greaterCount = Treap.#getSize<K, V>(greater);
        // 元の木に戻す
        const merged_left = Treap.#merge<K, V>(less, equal);
        this.root = Treap.#merge<K, V>(merged_left, greater);
        // 返す
        return {
            less: lessCount,
            lessEqual: lessCount + equalCount,
            greater: greaterCount,
            greaterEqual: equalCount + greaterCount,
        };
    }

    /**
     * @private
     * Treapの部分木を走査するためのジェネレーターです。自身とその子孫について、in-orderで走査してyieldします
     *
     * @param node - 走査の開始点となるノード
     * @returns ジェネレーターは、Treap内の要素をキーの昇順で{ key, value }の形でyieldします。
     */
    *#inOrderTraversal(node: TreapNode<K, V> | null): Generator<{ key: K; value: V }, void, undefined> {
        if (node == null) return;
        const stack: TreapNode<K, V>[] = [];
        let current: TreapNode<K, V> | null = node;
        while (current !== null || stack.length > 0) {
            while (current !== null) {
                stack.push(current);
                current = current.left;
            }
            current = stack.pop()!;
            yield { key: current.key, value: current.value };
            current = current.right;
        }
    }

    /**
     * Treap内の全要素をキーの"昇順"に列挙するイテレーターを返します。
     * このイテレーターは、Treap内の要素を{ key, value }の形でyieldします。
     *
     * @summary - Iterate over all key-value pairs in ascending key order.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - 全要素の反復: $\mathrm{worst}\ O(N)$, ただし $N$ は要素数
     * - 注意点
     *     - イテレーターは、Treap内の要素をキーの昇順で列挙します。
     *     - イテレーターは、Treap内の要素を{ key, value }の形でyieldします。
     *
     * @example for...of ループを用いた反復処理
     * このメソッドが存在することで、`for...of`ループを使用して`Treap`内の要素を反復処理できます。
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * treap.set(3, 'three');
     * treap.set(1, 'one');
     * treap.set(2, 'two');
     *
     * for (const { key, value } of treap) {
     *     console.log(key, value);
     * }
     * // Expected Log Outputs :
     * // <number> 1 <string> "one"
     * // <number> 2 <string> "two"
     * // <number> 3 <string> "three"
     * ```
     *
     * @example イテレーターを手動で手繰る
     * 返されたイテレーターオブジェクトの`next()`メソッドを手動で呼び出すことで、反復処理の制御を細かく行うこともできます。
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * treap.set(3, 'three');
     * treap.set(1, 'one');
     * treap.set(2, 'two');
     *
     * const iterator = treap[Symbol.iterator]();
     * console.log(iterator.next().value); // Expected Log Output : { key: 1, value: 'one' }
     * console.log(iterator.next().value); // Expected Log Output : { key: 2, value: 'two' }
     * console.log(iterator.next().value); // Expected Log Output : { key: 3, value: 'three' }
     * console.log(iterator.next().done);  // Expected Log Output : true
     * console.log(iterator.next().value); // Expected Log Output : undefined
     * ```
     *
     * @yields - Treap内の要素をキーの昇順で{ key, value }の形でyieldします。
     */
    *[Symbol.iterator](): Generator<{ key: K; value: V }, void, undefined> {
        yield* this.#inOrderTraversal(this.root);
    }

    /**
     * Treap全体の要素数を取得します。
     *
     * @summary - Get the number of elements in the treap.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const treap = new Treap<number, string>((a, b) => a - b);
     * console.log(treap.size); // => 0 (初期状態)
     * treap.set(1, 'one');
     * treap.set(2, 'two');
     * console.log(treap.size); // => 2 (要素が2つ追加された)
     * treap.delete(1);
     * console.log(treap.size); // => 1 (要素が1つ削除された)
     * ```
     *
     * @returns - Treap全体の要素数
     */
    get size(): number {
        return Treap.#getSize<K, V>(this.root);
    }
}
