// ================================================================
// Imports
// ================================================================

import { ModOps } from "../ModOps/mod.ts";

// ================================================================
// Exports
// ================================================================

/**
 * 組み合わせ(二項係数)を計算するためのクラスです。
 *
 * @summary - Binomial coefficient (nCk mod p) calculator.
 * @since - Introduced in v1.0.0
 */
export class Combination {
    #modOps: ModOps;
    /** #fact[i] := i! mod p */
    #fact: bigint[];
    /** #ifact[i] := (i!)^(-1) mod p */
    #ifact: bigint[];

    /**
     * nCk mod p (ただし、1 <= k <= n <= max, n < p, pは素数)を計算するためのクラスを生成します。
     *
     * @summary - Create a new `Combination` instance (nCk mod p calculator).
     * @since - Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - worst O(max + log p), ただしmax, pはconstructorの引数として指定した値
     *
     * @example
     * ```ts
     * const combination = new Combination(83n, 10n);
     * ```
     *
     * @param p - 法(素数)
     * @param max - n, kの最大値
     * @throws {Error} - `p`が0以下の場合、または`max!`と`p`が互いに素でない場合
     */
    constructor(p: bigint, max: bigint) {
        this.#modOps = new ModOps(p);
        const max_number = Number(max);
        // 先にfact, ifactを計算しておく
        this.#fact = [1n];
        for (let i = 1; i <= max_number; i++) {
            this.#fact[i] = this.#modOps.mul(this.#fact[i - 1], BigInt(i));
        }
        if (max_number <= 0) {
            this.#ifact = [1n];
            return;
        }
        // (max!)^(-1) を逆元計算1回で求め、ifact[i-1] = ifact[i] * i で降順に埋める
        // oxlint-disable-next-line unicorn/no-new-array
        this.#ifact = new Array<bigint>(max_number + 1);
        this.#ifact[max_number] = this.#modOps.inv(this.#fact[max_number]);
        for (let i = max_number; i >= 1; i--) this.#ifact[i - 1] = this.#modOps.mul(this.#ifact[i], BigInt(i));
    }

    /**
     * nCk mod pを計算します。
     *
     * @summary - Compute nCk mod p.
     * @since - Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - worst O(1)
     *
     * @example
     * ```ts
     * const combination = new Combination(83n, 10n);
     * console.log(combination.get(10, 5)); // => 3n (252 ≡ 3 (mod 83))
     * ```
     *
     * @param n - 整数
     * @param k - 整数
     * @returns - nCk mod p
     */
    get(n: number, k: number): bigint {
        if (n < k) return 0n;
        if (n < 0 || k < 0) return 0n;
        return this.#modOps.mul(this.#modOps.mul(this.#fact[n], this.#ifact[k]), this.#ifact[n - k]);
    }
}
