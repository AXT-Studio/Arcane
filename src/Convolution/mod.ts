// ================================================================
// Imports
// ================================================================

import { ModOps } from "../ModOps/mod.ts";

// ================================================================
// Types / Data
// ================================================================

type ConvolutionMod = 998244353n | 167772161n | 3221225473n;

/**
 * keyがNTT-Friendlyな素数、valueは「key = a * 2^b + 1」「法keyの原始根はg」を{a, b, g}で保持
 * @see https://www.mathenachia.blog/ntt-mod-list-01/
 */
const nttConfigs = new Map<ConvolutionMod, { a: bigint; b: bigint; g: bigint }>([
    [998244353n, { a: 119n, b: 23n, g: 3n }],
    [167772161n, { a: 5n, b: 25n, g: 3n }],
    [3221225473n, { a: 3n, b: 30n, g: 5n }],
]);

// ================================================================
// Exports
// ================================================================

/**
 * 畳み込みを計算するためのユーティリティクラスです。
 *
 * @summary - Utility class for computing convolution.
 * @since Introduced in v2.0.0
 */
export class Convolution {
    /**
     * @private calcの内部で使うNTTパートの実装です
     *
     * @param c - c[i]は多項式Aのi次の係数。長さL (Lは2の冪で、cは空でない。各要素は0以上p未満に正規化済みであること。)
     * @param omega - 法pにおける原始L乗根 (0 <= omega < p, L=1の場合omega=1n)
     * @param p - 法p (奇素数)
     * @returns - result[i]はA(omega**i) mod p。長さLで、cをin-placeに書き換えて返すこともある
     */
    static #ntt(c: bigint[], omega: bigint, p: bigint): bigint[] {
        const L = c.length;
        // L === 1の場合、c[0]は定数項なのでそのまま返せばOK
        if (L === 1) return [((c[0] % p) + p) % p];
        const modP = new ModOps(p);

        // cをビット反転順へ並べ替えておく
        Convolution.#bitReverseInPlace(c);
        // cをそのまま途中計算→最終結果に使う
        // 2個のブロック→4個のブロック→8個のブロック……というように範囲を倍々にしながら組み合わせていく
        for (let size = 2; size <= L; size *= 2) {
            const half = size / 2;
            const stageOmega = modP.pow(omega, BigInt(L / size));
            // size 要素のブロックを先頭から順に処理する
            for (let start = 0; start < L; start += size) {
                // このあとのループでstageOmegaの(非負整数)乗を順に使うので、それを保持する変数を用意しておく。初期値はstageOmega**0 = 1
                let x = 1n;
                for (let k = 0; k < half; k++) {
                    const evenIndex = start + k;
                    const oddIndex = start + half + k;
                    // eとxoは先に計算しないと上書きにより元の値が失われるので注意
                    const e = c[evenIndex];
                    const xo = (x * c[oddIndex]) % p;
                    c[evenIndex] = (e + xo) % p;
                    c[oddIndex] = (e - xo + p) % p;
                    x = (x * stageOmega) % p;
                }
            }
        }
        return c;
    }

    /**
     * @private #nttの内部で使います。配列を添字をbit反転したときの昇順に従って(in-placeで)並び替えます
     */
    static #bitReverseInPlace(c: bigint[]): void {
        const L = c.length;
        // 2進数カウントを左から自力でやるイメージ
        let j = 0;
        for (let i = 1; i < L; i++) {
            let bit = L >>> 1;
            while ((j & bit) !== 0) {
                j ^= bit;
                bit >>>= 1;
            }
            j ^= bit;
            if (i < j) {
                const temp = c[i];
                c[i] = c[j];
                c[j] = temp;
            }
        }
    }

    /**
     * 長さ $N$ の数列 $a\ (a_0, a_1, \dots, a_{N-1})$ と長さ $M$ の数列 $b\ (b_0, b_1, \dots, b_{M-1})$ から、以下を満たす長さ $N+M-1$ の数列 $c$ の各要素の値を、指定された法のもとで求めます。
     * $c_i = \sum_{j=0}^{i} (a_j \times b_{i-j}) \bmod p$ (ただし、配列の範囲外の要素は $0$ とみなします。)
     *
     * @summary - Compute the convolution of two sequences modulo an NTT-friendly prime.
     * @since Introduced in v2.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(n \log n + \log p)$, ただし $n = N + M$ (各種 `bigint` 演算は $O(1)$ と仮定)
     * - 注意点
     *     - $a, b$ の少なくとも一方が空配列のときは、空配列を返します
     *     - 法 `p` に指定できる値は制限されています (NTT-Friendlyな素数である必要があるため)
     *     - 指定した法 `p` によって、$N+M-1$ の上限が変わります
     *     - 以下に、法 `p` として指定可能な値と、それらの値における $N+M-1$ の上限を列挙します
     *         - `p = 998244353n`  ... $N + M - 1 \le 2^{23}$
     *         - `p = 167772161n`  ... $N + M - 1 \le 2^{25}$
     *         - `p = 3221225473n` ... $N + M - 1 \le 2^{30}$
     *
     * @example
     * ```ts
     * console.log(Convolution.calc([2n, 1n], [3n, 4n, 5n], 998244353n)); // => [6n, 11n, 14n, 5n] (※(x + 2)(5x^2 + 4x + 3) = (5x^3 + 14x^2 + 11x + 6))
     * ```
     *
     * @param a - 畳み込みを行う一方の数列
     * @param b - 畳み込みを行うもう一方の数列
     * @param p - 戻り値の法
     * @returns - `result[i]` $:= c_i = \sum_{j=0}^{i} (a_j \times b_{i-j}) \bmod p$
     * @throws {RangeError} - 法 `p` として指定した値の特徴に対して、$N + M - 1$ ($a$ の長さ $+ b$ の長さ $- 1$)が大きすぎる場合
     */
    static calc(a: readonly bigint[], b: readonly bigint[], p: ConvolutionMod): bigint[] {
        const modP = new ModOps(p);
        const N = a.length;
        const M = b.length;
        // AtCoder Libraryと挙動をある程度揃えるために、少なくとも一方が空配列なら空配列を返します
        if (N === 0 || M === 0) return [];
        // 出力長と、それ以上で最小の2の冪である数Lを求めます
        const resultLength = N + M - 1;
        const nttConfig = nttConfigs.get(p)!;
        if (BigInt(resultLength) > 2n ** nttConfig.b) {
            throw new RangeError("The output length exceeds the maximum transform length for this modulus.");
        }
        let L = 1;
        while (L < resultLength) {
            L *= 2;
        }
        // aとbそれぞれ、入力を非負の余りに揃えたうえで、Lに満たない部分は0埋めします
        const a_padded: bigint[] = [];
        const b_padded: bigint[] = [];
        for (let i = 0; i < L; i++) {
            a_padded[i] = i < a.length ? modP.normalize(a[i]) : 0n;
            b_padded[i] = i < b.length ? modP.normalize(b[i]) : 0n;
        }
        // aとbの順変換(NTT)の結果を得ます
        const omega = modP.pow(nttConfig.g, (p - 1n) / BigInt(L));
        const a_transformed = Convolution.#ntt(a_padded, omega, p);
        const b_transformed = Convolution.#ntt(b_padded, omega, p);
        const c_transformed: bigint[] = [];
        for (let i = 0; i < L; i++) {
            c_transformed[i] = modP.mul(a_transformed[i], b_transformed[i]);
        }
        // c_transformedを逆変換(根をomegaの乗法の逆元に入れ替えてNTT→Lで割る)を得て、先頭N+M-1項を返す
        const omega_inv = modP.inv(omega);
        const cL_inversed = Convolution.#ntt(c_transformed, omega_inv, p);
        const L_inv = modP.inv(BigInt(L));
        const result: bigint[] = [];
        for (let i = 0; i < N + M - 1; i++) {
            result[i] = modP.mul(cL_inversed[i], L_inv);
        }
        return result;
    }
}
