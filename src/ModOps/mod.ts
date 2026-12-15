// ================================================================
// Imports
// ================================================================

import { ExtendedMath } from "../ExtendedMath/mod.ts";

// ================================================================
// Exports
// ================================================================

/**
 * 指定された法の中で整数の演算を行うための演算器クラスです。
 *
 * @summary - Modular arithmetic operator using `bigint`.
 * @since Introduced in v1.0.0
 *
 * @remarks
 * - 加算、減算、乗算、累乗、逆元、除算などの演算を提供します。
 * - 内部でbigintを使用しているため、大きな整数の演算も正確に行うことができます。
 */
export class ModOps {
    /** 演算の法 */
    #mod: bigint;

    /**
     * 新しいModOpsインスタンス(演算器)を生成します。
     *
     * @summary - Create a new `ModOps` instance with the given modulus.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$, ただし `bigint` に対する演算が $O(1)$ であると仮定した場合
     *
     * @example
     * ```ts
     * const mod7 = new ModOps(7n);
     * ```
     *
     * @param mod - 演算の法 (1以上の整数)
     * @throws {Error} - `mod`が正の整数でない(0以下の)場合
     */
    constructor(mod: bigint) {
        if (mod <= 0n) {
            throw new Error("mod must be a positive integer");
        }
        this.#mod = mod;
    }
    /**
     * 引数`value`を、この演算器の法で割った余りを返します。
     *
     * @summary - Normalize `value` into $[0, \mathrm{mod})$.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$, ただし `bigint` に対する演算が $O(1)$ であると仮定した場合
     *
     * @example
     * ```ts
     * const mod5 = new ModOps(5n);
     * console.log(mod5.normalize(12n)); // => 2n
     * console.log(mod5.normalize(-3n)); // => 2n
     * ```
     *
     * @param value - 余りを計算するためのbigint
     * @returns - valueをこの演算器の法で割った余り
     */
    normalize(value: bigint): bigint {
        const r = value % this.#mod;
        return r < 0n ? r + this.#mod : r;
    }

    /**
     * $a + b$ を、この演算器の法で割った余りを返します。
     *
     * @summary - Compute $(a + b) \bmod m$.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$, ただし `bigint` に対する演算が $O(1)$ であると仮定した場合
     *
     * @example
     * ```ts
     * const mod10 = new ModOps(10n);
     * console.log(mod10.add(7n, 8n)); // => 5n
     * console.log(mod10.add(-3n, 4n)); // => 1n
     * ```
     *
     * @param a - 加算されるbigint
     * @param b - 加算されるbigint
     * @returns - $a + b$ をこの演算器の法で割った余り
     */
    add(a: bigint, b: bigint): bigint {
        return this.normalize(a + b);
    }

    /**
     * 引数として与えられたbigintの総和を、この演算器の法で割った余りを返します。
     *
     * @summary - Compute the sum of all arguments modulo `m`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(n)$, ただし $n$ は引数の数で、`bigint` に対する演算が $O(1)$ であると仮定した場合
     *
     * @example
     * ```ts
     * const mod100 = new ModOps(100n);
     * console.log(mod100.sum(10n, 20n, 30n)); // => 60n
     * console.log(mod100.sum(-50n, 25n, 75n)); // => 50n
     * ```
     *
     * @param values - 足し合わせるbigint (可変長引数)
     * @returns - valuesの総和をこの演算器の法で割った余り
     */
    sum(...values: bigint[]): bigint {
        let total = 0n;
        for (const value of values) {
            total = this.add(total, value);
        }
        return total;
    }

    /**
     * $a - b$ を、この演算器の法で割った余りを返します。
     *
     * @summary - Compute $(a - b) \bmod m$.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$, ただし `bigint` に対する演算が $O(1)$ であると仮定した場合
     *
     * @example
     * ```ts
     * const mod10 = new ModOps(10n);
     * console.log(mod10.sub(7n, 8n)); // => 9n
     * console.log(mod10.sub(-3n, 4n)); // => 3n
     * ```
     *
     * @param a - 減算されるbigint
     * @param b - 減算するbigint
     * @returns - $a - b$ をこの演算器の法で割った余り
     */
    sub(a: bigint, b: bigint): bigint {
        return this.normalize(a - b);
    }

    /**
     * $a \times b$ を、この演算器の法で割った余りを返します。
     *
     * @summary - Compute $(a \times b) \bmod m$.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$, ただし `bigint` に対する演算が $O(1)$ であると仮定した場合
     *
     * @example
     * ```ts
     * const mod10 = new ModOps(10n);
     * console.log(mod10.mul(7n, 8n)); // => 6n
     * console.log(mod10.mul(-3n, 4n)); // => 8n
     * ```
     *
     * @param a - 乗算されるbigint
     * @param b - 乗算されるbigint
     * @returns - $a \times b$ をこの演算器の法で割った余り
     */
    mul(a: bigint, b: bigint): bigint {
        return this.normalize(a * b);
    }

    /**
     * 引数として与えられたbigintの総積を、この演算器の法で割った余りを返します。
     *
     * @summary - Compute the product of all arguments modulo `m`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(n)$, ただし $n$ は引数の数で、`bigint` に対する演算が $O(1)$ であると仮定した場合
     *
     * @example
     * ```ts
     * const mod12 = new ModOps(12n);
     * console.log(mod12.prod(2n, 3n, 4n)); // => 0n
     * console.log(mod12.prod(-1n, 5n)); // => 7n
     * ```
     *
     * @param values - 掛け合わせるbigint (可変長引数)
     * @returns - valuesの総積をこの演算器の法で割った余り
     */
    prod(...values: bigint[]): bigint {
        let total = this.normalize(1n);
        for (const value of values) {
            total = this.mul(total, value);
        }
        return total;
    }

    /**
     * $a^b$ を、この演算器の法で割った余りを返します。
     *
     * @summary - Compute $a^b \bmod m$.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log b)$, ただし $b$ は指数で、`bigint` に対する演算が $O(1)$ であると仮定した場合
     *
     * @example
     * ```ts
     * const mod7 = new ModOps(7n);
     * console.log(mod7.pow(3n, 4n)); // => 4n (3^4 mod 7 = 81 mod 7 = 4)
     * ```
     *
     * @param a - 累乗されるbigint
     * @param b - 累乗するbigint (非負整数でなければならない)
     * @returns - $a^b$ をこの演算器の法で割った余り
     * @throws {RangeError} - `b`が負の整数である場合
     */
    pow(a: bigint, b: bigint): bigint {
        if (b < 0n) {
            throw new RangeError("Exponent b must be a non-negative integer");
        }
        // m === 1 -> 常に0を返す
        if (this.#mod === 1n) return 0n;
        // 繰り返し二乗法
        let result = 1n;
        let base = this.normalize(a);
        let exponent = b;
        while (exponent > 0n) {
            if (exponent % 2n === 1n) {
                result = this.mul(result, base);
            }
            base = this.mul(base, base);
            exponent = exponent / 2n;
        }
        return result;
    }

    /**
     * この演算器の法における $a$ の逆元を返します。
     * なお、法 $p$ における $a$ の逆元とは、$av \equiv 1 \pmod{p}$ を満たす $0$ 以上 $p$ 未満の唯一の整数 $v$ のことです。
     * $1 \div a \equiv v \pmod{p}$ と考えることもできます。
     *
     * @summary - Compute the modular multiplicative inverse of `a`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log m)$, ただし $m$ はこの演算器の法で、`bigint` に対する演算が $O(1)$ であると仮定した場合
     *
     * @example
     * ```ts
     * const mod7 = new ModOps(7n);
     * console.log(mod7.inv(3n)); // => 5n (3 * 5 mod 7 = 15 mod 7 = 1)
     * ```
     *
     * @param a - 逆元を求めるbigint
     * @returns - aのこの演算器の法における逆元
     * @throws {Error} - aとこの演算器の法が互いに素でない場合 (つまり、逆元が存在しない場合)
     */
    inv(a: bigint): bigint {
        return ExtendedMath.modInv(a, this.#mod);
    }

    /**
     * $a / b$ を、この演算器の法で割った余りを返します。
     * すなわち、$a$ に $b$ の逆元を掛けた値をこの演算器の法で割った余りを返します。
     *
     * @summary - Compute $(a / b) \bmod m$.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log m)$, ただし $m$ はこの演算器の法で、`bigint` に対する演算が $O(1)$ であると仮定した場合
     *
     * @example
     * ```ts
     * const mod7 = new ModOps(7n);
     * console.log(mod7.div(3n, 2n)); // => 5n (mod7における2の逆元は4nなので、3 * 4 mod 7 = 12 mod 7 = 5)
     * ```
     *
     * @param a - 除算されるbigint
     * @param b - 除算するbigint (逆元が存在することが前提)
     * @returns - $a / b$ をこの演算器の法で割った余り
     * @throws {Error} - bの逆元が存在しない場合 (つまり、bとこの演算器の法が互いに素でない場合)
     */
    div(a: bigint, b: bigint): bigint {
        return this.mul(a, this.inv(b));
    }
}
