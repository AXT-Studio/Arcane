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
 * @summary - Binomial coefficient (${}_n\mathrm{C}_k \bmod p$) calculator.
 * @since Introduced in v1.0.0
 */
export class Combination {
    #modOps: ModOps;
    /** #fact[i] := i! mod p */
    #fact: bigint[];
    /** #ifact[i] := (i!)^(-1) mod p */
    #ifact: bigint[];

    /**
     * ${}_n\mathrm{C}_k \bmod p$ (ただし、$1 \le k \le n \le \mathrm{max}$, $n < p$, $p$ は素数)を計算するためのクラスを生成します。
     *
     * @summary - Create a new `Combination` instance (${}_n\mathrm{C}_k \bmod p$ calculator).
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\mathrm{max} + \log p)$, ただし $\mathrm{max}, p$ は `constructor` の引数として指定した値
     *
     * @example
     * ```ts
     * const combination = new Combination(83n, 10n);
     * ```
     *
     * @param p - 法(素数)
     * @param max - $n, k$ の最大値
     * @throws {Error} - `p` が $0$ 以下の場合、または $\mathrm{max}!$ と `p` が互いに素でない場合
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
     * ${}_n\mathrm{C}_k \bmod p$ を計算します。
     *
     * @summary - Compute ${}_n\mathrm{C}_k \bmod p$.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * const combination = new Combination(83n, 10n);
     * console.log(combination.get(10, 5)); // => 3n (252 ≡ 3 (mod 83))
     * ```
     *
     * @param n - 整数
     * @param k - 整数
     * @returns - ${}_n\mathrm{C}_k \bmod p$
     */
    get(n: number, k: number): bigint {
        if (n < k) return 0n;
        if (n < 0 || k < 0) return 0n;
        return this.#modOps.mul(this.#modOps.mul(this.#fact[n], this.#ifact[k]), this.#ifact[n - k]);
    }
}
