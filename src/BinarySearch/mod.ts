// ================================================================
// Exports
// ================================================================

/**
 * 二分探索を行うためのメソッド群を提供するユーティリティクラスです。
 *
 * @summary - Binary search utility functions.
 * @since Introduced in v1.0.0
 *
 * @remarks
 * - 二分探索を行うためにはその配列がソートされている必要があります。
 * - なお、ソート用の比較関数として本ライブラリは{@link CompareFn}クラスを提供しています。必要に応じてそちらも利用してください。
 */
export class BinarySearch {
    /**
     * 配列`array`に`target`と等しい値が存在するかどうかを、二分探索を用いて判定します。
     *
     * @summary - Check whether `target` exists in a sorted array using binary search.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ は配列の要素数
     *
     * @example
     * ```ts
     * const arr = [1, 3, 5, 7, 9];
     * console.log(BinarySearch.binary_search(arr, 5, (a, b) => a - b)); // true
     * console.log(BinarySearch.binary_search(arr, 4, (a, b) => a - b)); // false
     * ```
     *
     * @template T - 配列の要素の型
     * @param array - ソート済み配列
     * @param target - 探索対象の値
     * @param compareFn - 比較関数
     * @returns - `target`と等しい値が存在すれば`true`、そうでなければ`false`
     */
    static binary_search<T>(array: readonly T[], target: T, compareFn: (a: T, b: T) => number): boolean {
        let low = 0;
        let high = array.length - 1;
        while (low <= high) {
            const mid = Math.floor((low + high) / 2);
            const cmp = compareFn(array[mid], target);
            if (cmp === 0) return true;
            if (cmp < 0) low = mid + 1;
            else high = mid - 1;
        }
        return false;
    }

    /**
     * 配列`array`の中で、`target`以上と判定される最初の要素のインデックスを返します。
     * `array`内に`target`以上の要素が存在しない場合は`array.length`を返します。
     *
     * @summary - Find the first index whose element is greater than or equal to `target`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ は配列の要素数
     * - 注意点
     *     - `target`未満と判定される最後の要素のindexは、`lower_bound() - 1`で求めることができます (`target`未満が存在しない場合`-1`となる)
     *
     * @example
     * ```ts
     * const arr = [1, 3, 5, 7, 9];
     * console.log(BinarySearch.lower_bound(arr, 4, (a, b) => a - b)); // 2
     * console.log(BinarySearch.lower_bound(arr, 10, (a, b) => a - b)); // 5
     * ```
     *
     * @template T - 配列の要素の型
     * @param array - ソート済み配列
     * @param target - 探索対象の値
     * @param compareFn - 比較関数
     * @returns - `target`以上と判定される最初の要素のインデックス または`array.length`
     */
    static lower_bound<T>(array: readonly T[], target: T, compareFn: (a: T, b: T) => number): number {
        let low = 0;
        let high = array.length;
        while (low < high) {
            const mid = Math.floor((low + high) / 2);
            const cmp = compareFn(array[mid], target);
            if (cmp < 0) low = mid + 1;
            else high = mid;
        }
        return low;
    }

    /**
     * 配列`array`の中で、`target`より大きいと判定される最初の要素のインデックスを返します。
     * `array`内に`target`より大きい要素が存在しない場合は`array.length`を返します。
     *
     * @summary - Find the first index whose element is strictly greater than `target`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ は配列の要素数
     * - 注意点
     *     - `target`以下と判定される最後の要素のindexは、`upper_bound() - 1`で求めることができます (`target`以下が存在しない場合`-1`となる)
     *
     * @example
     * ```ts
     * const arr = [1, 3, 5, 7, 9];
     * console.log(BinarySearch.upper_bound(arr, 2, (a, b) => a - b)); // 1
     * console.log(BinarySearch.upper_bound(arr, 5, (a, b) => a - b)); // 3
     * console.log(BinarySearch.upper_bound(arr, 9, (a, b) => a - b)); // 5
     * ```
     *
     * @template T - 配列の要素の型
     * @param array - ソート済み配列
     * @param target - 探索対象の値
     * @param compareFn - 比較関数
     * @returns - `target`より大きいと判定される最初の要素のインデックス または`array.length`
     */
    static upper_bound<T>(array: readonly T[], target: T, compareFn: (a: T, b: T) => number): number {
        let low = 0;
        let high = array.length;
        while (low < high) {
            const mid = Math.floor((low + high) / 2);
            const cmp = compareFn(array[mid], target);
            if (cmp <= 0) low = mid + 1;
            else high = mid;
        }
        return low;
    }
}
