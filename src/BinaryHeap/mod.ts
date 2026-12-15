// ================================================================
// Exports
// ================================================================

/**
 * 要素の削除・更新に対応した二分ヒープです。値の挿入、最優先要素の取り出しを対数時間で行うことができます。
 * Priority Queueとして利用することができます。
 *
 * @summary - Binary Heap
 * @since Introduced in v1.0.0
 *
 * @remarks
 * - 値の削除・更新が不要である場合は、{@link BinaryHeapLite}を使用したほうが定数倍軽いことに留意してください。
 *
 * @template T - 二分ヒープに格納する要素の型
 */
export class BinaryHeap<T> {
    /** ヒープの要素を格納する配列 0番目は現在の要素数 */
    #elements: [number, ...T[]];
    /** 比較関数(aの優先度が高いなら負、bの優先度が高いなら正、等しいなら0) */
    #compareFn: (a: T, b: T) => number;
    /** 要素のインデックスを保持するマップ */
    #indexMap: Map<T, Set<number>>;

    /**
     * 新しい`BinaryHeap`インスタンスを作成します。初期値として配列を与えた場合、その配列の要素をヒープに追加します。
     *
     * @summary - Create new `BinaryHeap` instance.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - 初期値を与えた場合: $\mathrm{worst}\ O(N)$, ただし $N$ は初期値の要素数
     *     - 初期値を与えない場合: $\mathrm{worst}\ O(1)$
     *
     * @example 数値の昇順でソートする二分ヒープを作る場合
     * ```ts
     * const minHeap = new BinaryHeap<number>((a, b) => a - b);
     * ```
     *
     * @example 初期値を与える場合
     * ```ts
     * const minHeap = new BinaryHeap<number>((a, b) => a - b, [5, 3, 8, 1]);
     * console.log(minHeap.pop()); // => 1
     * console.log(minHeap.pop()); // => 3
     * ```
     *
     * @param compareFn - 比較関数 (aの優先度が高いなら負、bの優先度が高いなら正、等しいなら0を返す関数)
     * @param [initialValues] - 初期値の配列 (省略可)
     */
    constructor(compareFn: (a: T, b: T) => number, initialValues: T[] = []) {
        this.#compareFn = compareFn;
        this.#elements = [initialValues.length, ...initialValues];
        this.#indexMap = new Map<T, Set<number>>();
        // initialValuesのheapify
        for (let i = Math.floor(this.#elements[0] / 2); i >= 1; i--) {
            this.#downHeap(i, false);
        }
        // indexMapの初期化
        for (let i = 1; i <= this.#elements[0]; i++) {
            const value = this.#elements[i];
            const indexSet = this.#indexMap.get(value as T);
            if (indexSet) {
                indexSet.add(i);
            } else {
                this.#indexMap.set(value as T, new Set([i]));
            }
        }
    }

    /**
     * 現在このヒープが持っている要素の数を取得します。
     *
     * @summary - Get the number of elements in the heap.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const heap = new BinaryHeap<number>((a, b) => a - b);
     * console.log(heap.size); // => 0
     * heap.push(5);
     * console.log(heap.size); // => 1
     * heap.push(3);
     * console.log(heap.size); // => 2
     * heap.pop();
     * console.log(heap.size); // => 1
     * ```
     *
     * @returns - ヒープの要素数
     */
    get size(): number {
        return this.#elements[0];
    }

    /**
     * @private
     * 指定要素をdown-heapで再配置する (プライベートメソッド)
     * @param startIndex - down-heapを開始するインデックス
     * @param [editIndexMap=true] - indexMapも更新するかどうか (falseにするのはheapify時くらい)
     * @returns 最終的な配置先インデックス
     */
    #downHeap(startIndex: number, editIndexMap: boolean = true): number {
        let currentIndex = startIndex;
        // valueをずらしていくので一旦退避
        const value = this.#elements[currentIndex];
        while (true) {
            const leftChildIndex = currentIndex * 2;
            const rightChildIndex = currentIndex * 2 + 1;
            if (leftChildIndex > this.#elements[0]) {
                break; // 子がいない
            }
            let compareTargetChildIndex: number;
            if (rightChildIndex > this.#elements[0]) {
                // 右の子がいない場合は左の子と比較で確定する
                compareTargetChildIndex = leftChildIndex;
            } else {
                // 左右の子で優先度が高い方を比較対象にする
                if (this.#compareFn(this.#elements[leftChildIndex] as T, this.#elements[rightChildIndex] as T) < 0) {
                    compareTargetChildIndex = leftChildIndex;
                } else {
                    compareTargetChildIndex = rightChildIndex;
                }
            }
            // 親より子の方が優先度高ければずらす
            if (this.#compareFn(this.#elements[compareTargetChildIndex] as T, value as T) < 0) {
                // indexMapを先にずらす
                const childElement = this.#elements[compareTargetChildIndex];
                if (editIndexMap) {
                    const childIndexSet = this.#indexMap.get(childElement as T);
                    if (childIndexSet) {
                        childIndexSet.delete(compareTargetChildIndex);
                        childIndexSet.add(currentIndex);
                    }
                }
                // ずらす
                this.#elements[currentIndex] = childElement;
                currentIndex = compareTargetChildIndex;
            } else {
                break;
            }
        }
        // ずらした先にvalueとindexMapを移す
        if (currentIndex !== startIndex) {
            if (editIndexMap) {
                const valueIndexSet = this.#indexMap.get(value as T);
                if (valueIndexSet) {
                    valueIndexSet.delete(startIndex);
                    valueIndexSet.add(currentIndex);
                }
            }
            this.#elements[currentIndex] = value;
        }
        return currentIndex;
    }

    /**
     * @private
     * 指定要素をup-heapで再配置する (プライベートメソッド)
     * @param startIndex - up-heapを開始するインデックス
     * @returns 最終的な配置先インデックス
     */
    #upHeap(startIndex: number): number {
        let currentIndex = startIndex;
        // valueをずらしていくので一旦退避
        const value = this.#elements[currentIndex];
        while (currentIndex > 1) {
            const parentIndex = Math.floor(currentIndex / 2);
            // 子の方が優先度高ければずらす
            if (this.#compareFn(value as T, this.#elements[parentIndex] as T) < 0) {
                // indexMapを先に更新
                const parentElement = this.#elements[parentIndex];
                const parentIndexSet = this.#indexMap.get(parentElement as T);
                if (parentIndexSet) {
                    parentIndexSet.delete(parentIndex);
                    parentIndexSet.add(currentIndex);
                }
                // ずらす
                this.#elements[currentIndex] = parentElement;
                currentIndex = parentIndex;
            } else {
                break;
            }
        }
        // ずらした先にvalueとindexMapを移す
        if (currentIndex !== startIndex) {
            const valueIndexSet = this.#indexMap.get(value as T);
            if (valueIndexSet) {
                valueIndexSet.delete(startIndex);
                valueIndexSet.add(currentIndex);
            }
            this.#elements[currentIndex] = value;
        }
        return currentIndex;
    }

    /**
     * このBinaryHeapに要素を追加します。
     * 追加された要素はヒープの条件を満たす位置に配置されます。
     *
     * @summary - Add an element to the heap.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はヒープの要素数 (Map・Setの操作を $O(1)$ と仮定)
     * - 注意点
     *     - Map・Setの操作の計算量は実行エンジンに依存します。一般的には「$\mathrm{expected}\ O(1)$, $\mathrm{worst}\ O(N)$」です
     *
     * @example
     * ```ts
     * const heap = new BinaryHeap<number>((a, b) => a - b);
     * heap.push(5);
     * heap.push(3);
     * heap.push(8);
     * console.log(heap.peek()); // => 3 (最小値がルートに来るため)
     * ```
     *
     * @param value - 追加する要素
     */
    push(value: T) {
        // 要素を追加
        this.#elements.push(value);
        this.#elements[0]++;
        // indexMapも更新
        const indexSet = this.#indexMap.get(value);
        if (indexSet) {
            indexSet.add(this.#elements[0]);
        } else {
            this.#indexMap.set(value, new Set([this.#elements[0]]));
        }
        // up-heap
        this.#upHeap(this.#elements[0]);
    }

    /**
     * このBinaryHeapから最優先(ルート)の要素を削除して返します。
     * 削除せず参照だけしたい場合は`peek()`を使用してください。
     * ヒープが空の場合は`undefined`を返します。
     *
     * @summary - Remove and return the highest-priority element.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はヒープの要素数 (Map・Setの操作を $O(1)$ と仮定)
     * - 注意点
     *     - Map・Setの操作の計算量は実行エンジンに依存します。一般的には「$\mathrm{expected}\ O(1)$, $\mathrm{worst}\ O(N)$」です
     *
     * @example
     * ```ts
     * const heap = new BinaryHeap<number>((a, b) => a - b, [5, 3, 8]);
     * console.log(heap.pop()); // => 3 (最小値が削除されて返される)
     * console.log(heap.pop()); // => 5
     * console.log(heap.pop()); // => 8
     * console.log(heap.pop()); // => undefined (ヒープが空の場合)
     * ```
     *
     * @returns - 最優先(ルート)の要素。ヒープが空の場合は`undefined`
     */
    pop(): T | undefined {
        if (this.#elements[0] === 0) {
            return undefined;
        }
        // ルート要素を退避
        const topElement = this.#elements[1];
        // indexMapも更新
        const indexSet = this.#indexMap.get(topElement);
        if (indexSet) {
            indexSet.delete(1);
            if (indexSet.size === 0) {
                this.#indexMap.delete(topElement);
            }
        }
        // 最後の要素をルートに移動し、要素数を1減らす
        const lastElement = this.#elements.pop() as T;
        this.#elements[0]--;
        if (this.#elements[0] > 0) {
            this.#elements[1] = lastElement;
            // indexMapも更新
            const indexSet = this.#indexMap.get(lastElement);
            if (indexSet) {
                indexSet.delete(this.#elements[0] + 1);
                indexSet.add(1);
            }
            // down-heap
            this.#downHeap(1);
        }
        return topElement;
    }

    /**
     * このBinaryHeapの最優先(ルート)の要素を参照します。
     * 参照だけでなく削除もしたい場合は`pop()`を使用してください。
     * ヒープが空の場合は`undefined`を返します。
     *
     * @summary - Return the highest-priority element without removing it.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const heap = new BinaryHeap<number>((a, b) => a - b, [5, 3, 8]);
     * console.log(heap.peek()); // => 3 (最小値がルートに来るため)
     * heap.pop();
     * console.log(heap.peek()); // => 5 (次の最小値がルートに来るため)
     * ```
     *
     * @returns - 最優先(ルート)の要素。ヒープが空の場合は`undefined`
     */
    peek(): T | undefined {
        if (this.#elements[0] === 0) {
            return undefined;
        }
        return this.#elements[1];
    }

    /**
     * 指定した要素をこのBinaryHeapから削除します。
     * 同じ値の要素が複数ある場合は、そのうちの1つだけが削除されます (どれが削除されるかは保証されません)。
     * 指定した要素がヒープ内に存在しない場合は何も削除されません。
     * 戻り値は、指定要素が存在し削除されたかどうかを示す真偽値です。
     *
     * @summary - Remove the specified element from the heap.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はヒープの要素数 (Map・Setの操作を $O(1)$ と仮定)
     * - 注意点
     *     - Map・Setの操作の計算量は実行エンジンに依存します。一般的には「$\mathrm{expected}\ O(1)$, $\mathrm{worst}\ O(N)$」です
     *
     * @example
     * ```ts
     * const heap = new BinaryHeap<number>((a, b) => a - b, [5, 3, 8]);
     * console.log(heap.remove(3)); // => true (3が存在して削除される)
     * console.log(heap.peek()); // => 5 (次の最小値がルートに来るため)
     * console.log(heap.remove(10)); // => false (10は存在しないため削除されない)
     * ```
     *
     * @param value - 削除する要素
     * @returns - 指定要素が存在して削除された場合は`true`、存在しなかった場合は`false`
     */
    remove(value: T): boolean {
        const indexSet = this.#indexMap.get(value);
        if (!indexSet || indexSet.size === 0) {
            return false;
        }
        // indexSetから1つインデックスを取得
        const removeTargetIndex = indexSet.values().next().value;
        if (removeTargetIndex === undefined) {
            return false;
        }
        // indexSetからremoveTargetIndexを削除
        indexSet.delete(removeTargetIndex);
        if (indexSet.size === 0) {
            this.#indexMap.delete(value);
        }
        // 削除対象が最後の要素の場合
        if (removeTargetIndex === this.#elements[0]) {
            this.#elements.pop(); // 末尾を削除
            this.#elements[0]--; // 要素数を減らす
            return true;
        }
        // 配列の末尾の要素を取得
        const lastElement = this.#elements.pop() as T;
        this.#indexMap.get(lastElement)?.delete(this.#elements[0]);
        this.#elements[0]--;
        // 配列の末尾の要素をremoveTargetIndexに移動
        this.#elements[removeTargetIndex] = lastElement;
        const removeTargetIndexSet = this.#indexMap.get(lastElement);
        if (removeTargetIndexSet) {
            removeTargetIndexSet.add(removeTargetIndex);
        } else {
            this.#indexMap.set(lastElement, new Set([removeTargetIndex]));
        }
        // up-heapとdown-heapを試みる
        if (removeTargetIndex > 1 && this.#compareFn(lastElement, this.#elements[removeTargetIndex >> 1] as T) < 0) {
            this.#upHeap(removeTargetIndex);
        } else {
            this.#downHeap(removeTargetIndex);
        }
        return true;
    }

    /**
     * ヒープ内に指定した要素があるか確認し、もし見つかればその値を新しい値に更新します。
     *
     * @summary - Update the specified element to a new value.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はヒープの要素数 (Map・Setの操作を $O(1)$ と仮定)
     * - 注意点
     *     - Map・Setの操作の計算量は実行エンジンに依存します。一般的には「$\mathrm{expected}\ O(1)$, $\mathrm{worst}\ O(N)$」です
     *     - 同じ値の要素が複数ある場合は、そのうちの1つだけが更新されます (どれが更新されるかは保証されません)
     *     - 指定した要素がヒープ内に存在しない場合は何も更新されません
     *     - 戻り値は、指定要素が存在して更新されたかどうかを示す真偽値です
     *
     * @example
     * ```ts
     * const heap = new BinaryHeap<number>((a, b) => a - b, [5, 3, 8]);
     * console.log(heap.peek()); // => 3
     * heap.update(3, 10); // 3を10に更新
     * console.log(heap.peek()); // => 5 (3が10に更新されたため、次の最小値である5がルートに来る)
     * ```
     *
     * @param oldValue - 更新前の値
     * @param newValue - 更新後の値
     * @returns - 更新に成功した場合は`true`、`oldValue`が見つからなかった場合は`false`
     */
    update(oldValue: T, newValue: T): boolean {
        // remove→pushで実現できるが、個別に実装したほうが早い！
        const indexSet = this.#indexMap.get(oldValue);
        if (!indexSet || indexSet.size === 0) {
            return false;
        }
        const targetIndex = indexSet.values().next().value;
        if (targetIndex === undefined) {
            return false;
        }
        // indexMapの張り替え (oldValue -> newValue, 位置は不変)
        indexSet.delete(targetIndex);
        if (indexSet.size === 0) {
            this.#indexMap.delete(oldValue);
        }
        const newIndexSet = this.#indexMap.get(newValue);
        if (newIndexSet) {
            newIndexSet.add(targetIndex);
        } else {
            this.#indexMap.set(newValue, new Set([targetIndex]));
        }
        // 値をその場で差し替え
        this.#elements[targetIndex] = newValue;
        // 親と1回比較してupHeapするかdownHeapするかを決定する
        if (targetIndex > 1 && this.#compareFn(newValue, this.#elements[targetIndex >> 1] as T) < 0) {
            this.#upHeap(targetIndex);
        } else {
            this.#downHeap(targetIndex);
        }
        return true;
    }

    /**
     * このBinaryHeapを空にします。
     *
     * @summary - Remove all elements from the heap.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const heap = new BinaryHeap<number>((a, b) => a - b, [5, 3, 8]);
     * console.log(heap.size); // => 3
     * heap.clear();
     * console.log(heap.size); // => 0
     * console.log(heap.peek()); // => undefined
     * ```
     */
    clear(): void {
        this.#elements = [0];
        this.#indexMap.clear();
    }
}

/**
 * 二分ヒープ(Binary Heap)の軽量版実装です。
 * 定数倍高速化のために、push, pop, peek, size, clear のみをサポートします。
 *
 * @summary - Lightweight Binary Heap
 * @since Introduced in v1.0.0
 *
 * @template T - ヒープに格納する要素の型
 */
export class BinaryHeapLite<T> {
    /** ヒープの要素を格納する配列 0番目は現在の要素数 */
    #elements: [number, ...T[]];
    /** 比較関数(aの優先度が高いなら負、bの優先度が高いなら正、等しいなら0) */
    #compareFn: (a: T, b: T) => number;

    /**
     * 新しいBinaryHeapLiteインスタンスを生成します。
     * 初期値を与えた場合は、その配列の要素をヒープに追加します。
     *
     * @summary - Create new `BinaryHeapLite` instance.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - 初期値を与えた場合: $\mathrm{worst}\ O(N)$, ただし $N$ は初期値の要素数
     *     - 初期値を与えない場合: $\mathrm{worst}\ O(1)$
     *
     * @example 数値の昇順でソートする二分ヒープを作る場合
     * ```ts
     * const minHeap = new BinaryHeapLite<number>((a, b) => a - b);
     * ```
     *
     * @example 初期値を与える場合
     * ```ts
     * const minHeap = new BinaryHeapLite<number>((a, b) => a - b, [5, 3, 8, 1]);
     * console.log(minHeap.pop()); // => 1
     * console.log(minHeap.pop()); // => 3
     * ```
     *
     * @param compareFn - 比較関数 (aの優先度が高いなら負、bの優先度が高いなら正、等しいなら0を返す関数)
     * @param [initialValues] - 初期値の配列 (省略可)
     */
    constructor(compareFn: (a: T, b: T) => number, initialValues: T[] = []) {
        this.#compareFn = compareFn;
        this.#elements = [initialValues.length, ...initialValues];
        // initialValuesのheapify
        for (let i = Math.floor(this.#elements[0] / 2); i >= 1; i--) {
            this.#downHeap(i);
        }
    }

    /**
     * ヒープの要素数を取得します。
     *
     * @summary - Get the number of elements in the heap.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const heap = new BinaryHeapLite<number>((a, b) => a - b);
     * console.log(heap.size); // => 0
     * heap.push(5);
     * console.log(heap.size); // => 1
     * heap.push(3);
     * console.log(heap.size); // => 2
     * heap.pop();
     * console.log(heap.size); // => 1
     * ```
     *
     * @returns - ヒープの要素数
     */
    get size(): number {
        return this.#elements[0];
    }

    /**
     * @private
     * 指定要素をdown-heapで再配置する (プライベートメソッド)
     * @param startIndex - down-heapを開始するインデックス
     * @returns 最終的な配置先インデックス
     */
    #downHeap(startIndex: number): number {
        let currentIndex = startIndex;
        // valueをずらしていくので一旦退避
        const value = this.#elements[currentIndex];
        while (true) {
            const leftChildIndex = currentIndex * 2;
            const rightChildIndex = currentIndex * 2 + 1;
            if (leftChildIndex > this.#elements[0]) {
                break; // 子がいない
            }
            let compareTargetChildIndex: number;
            if (rightChildIndex > this.#elements[0]) {
                // 右の子がいない場合は左の子と比較で確定する
                compareTargetChildIndex = leftChildIndex;
            } else {
                // 左右の子で優先度が高い方を比較対象にする
                if (this.#compareFn(this.#elements[leftChildIndex] as T, this.#elements[rightChildIndex] as T) < 0) {
                    compareTargetChildIndex = leftChildIndex;
                } else {
                    compareTargetChildIndex = rightChildIndex;
                }
            }
            // 親より子の方が優先度高ければずらす
            if (this.#compareFn(this.#elements[compareTargetChildIndex] as T, value as T) < 0) {
                // ずらす
                this.#elements[currentIndex] = this.#elements[compareTargetChildIndex];
                currentIndex = compareTargetChildIndex;
            } else {
                break;
            }
        }
        // ずらした先にvalueを移す
        if (currentIndex !== startIndex) {
            this.#elements[currentIndex] = value;
        }
        return currentIndex;
    }

    /**
     * @private
     * 指定要素をup-heapで再配置する (プライベートメソッド)
     * @param startIndex - up-heapを開始するインデックス
     * @returns 最終的な配置先インデックス
     */
    #upHeap(startIndex: number): number {
        let currentIndex = startIndex;
        // valueをずらしていくので一旦退避
        const value = this.#elements[currentIndex];
        while (currentIndex > 1) {
            const parentIndex = Math.floor(currentIndex / 2);
            // 子の方が優先度高ければずらす
            if (this.#compareFn(value as T, this.#elements[parentIndex] as T) < 0) {
                // ずらす
                this.#elements[currentIndex] = this.#elements[parentIndex];
                currentIndex = parentIndex;
            } else {
                break;
            }
        }
        // ずらした先にvalueを移す
        if (currentIndex !== startIndex) {
            this.#elements[currentIndex] = value;
        }
        return currentIndex;
    }

    /**
     * このBinaryHeapLiteに要素を追加します。
     * 追加された要素はヒープの条件を満たす位置に配置されます。
     *
     * @summary - Add an element to the heap.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はヒープの要素数
     *
     * @example
     * ```ts
     * const heap = new BinaryHeapLite<number>((a, b) => a - b);
     * heap.push(5);
     * heap.push(3);
     * heap.push(8);
     * console.log(heap.peek()); // => 3 (最小値がルートに来るため)
     * ```
     *
     * @param value - 追加する要素
     */
    push(value: T): void {
        // 要素を追加
        this.#elements.push(value);
        this.#elements[0]++;
        // up-heap
        this.#upHeap(this.#elements[0]);
    }

    /**
     * このBinaryHeapLiteから最優先(ルート)の要素を削除して返します。
     * 削除せず参照だけしたい場合は`peek()`を使用してください。
     * ヒープが空の場合は`undefined`を返します。
     *
     * @summary - Remove and return the highest-priority element.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ はヒープの要素数
     *
     * @example
     * ```ts
     * const heap = new BinaryHeapLite<number>((a, b) => a - b, [5, 3, 8]);
     * console.log(heap.pop()); // => 3 (最小値が削除されて返される)
     * console.log(heap.pop()); // => 5
     * console.log(heap.pop()); // => 8
     * console.log(heap.pop()); // => undefined (ヒープが空の場合)
     * ```
     *
     * @returns - 最優先(ルート)の要素。ヒープが空の場合は`undefined`
     */
    pop(): T | undefined {
        if (this.#elements[0] === 0) {
            return undefined;
        }
        // ルート要素を退避
        const topElement = this.#elements[1];
        // 最後の要素をルートに移動し、要素数を1減らす
        const lastElement = this.#elements.pop() as T;
        this.#elements[0]--;
        if (this.#elements[0] > 0) {
            this.#elements[1] = lastElement;
            // down-heap
            this.#downHeap(1);
        }
        return topElement;
    }

    /**
     * このBinaryHeapLiteの最優先(ルート)の要素を参照します。
     * 参照だけでなく削除もしたい場合は`pop()`を使用してください。
     * ヒープが空の場合は`undefined`を返します。
     *
     * @summary - Return the highest-priority element without removing it.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const heap = new BinaryHeapLite<number>((a, b) => a - b, [5, 3, 8]);
     * console.log(heap.peek()); // => 3 (最小値がルートに来るため)
     * heap.pop();
     * console.log(heap.peek()); // => 5 (次の最小値がルートに来るため)
     * ```
     *
     * @returns - 最優先(ルート)の要素。ヒープが空の場合は`undefined`
     */
    peek(): T | undefined {
        if (this.#elements[0] === 0) {
            return undefined;
        }
        return this.#elements[1];
    }

    /**
     * このBinaryHeapLiteを空にします。
     *
     * @summary - Remove all elements from the heap.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const heap = new BinaryHeapLite<number>((a, b) => a - b, [5, 3, 8]);
     * console.log(heap.size); // => 3
     * heap.clear();
     * console.log(heap.size); // => 0
     * console.log(heap.peek()); // => undefined
     * ```
     */
    clear() {
        this.#elements = [0];
    }
}
