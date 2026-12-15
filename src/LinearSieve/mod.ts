// ================================================================
// Exports
// ================================================================

/**
 * 線形篩アルゴリズムとそれに関連したメソッドを提供するユーティリティクラスです。
 *
 * @summary - Utility class for linear sieve and prime factorization.
 * @since Introduced in v1.0.0
 */
export class LinearSieve {
    /**
     * $N$ 以下のすべての整数について、その最小素因数を列挙します。
     * 戻り値の `0` 番目・`1` 番目の要素は `NaN` になります。
     *
     * @summary - Compute the smallest prime factor for every integer up to `N`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(N)$, ただし $N$ は最大値
     *
     * @example
     * ```ts
     * const mpf = LinearSieve.getAllMPF(10);
     * console.log(mpf); // [NaN, NaN, 2, 3, 2, 5, 2, 7, 2, 3, 2]
     * ```
     *
     * @param N - 最大値。
     * @returns - $0$ から $N$ までを添字とする長さ $N + 1$ の配列。各 $i\ (2 \le i \le N)$ について `mpf[i]` は $i$ の最小素因数を表します。
     */
    static getAllMPF(N: number): number[] {
        /** 発見した素数のリスト */
        const primes: number[] = [];
        const length = Math.trunc(N + 1);
        /** 最小素因数のリスト */
        // oxlint-disable-next-line unicorn/no-new-array
        const mpf: number[] = new Array<number>(length > 0 ? length : 0).fill(NaN);
        for (let i = 2; i <= N; i++) {
            if (Number.isNaN(mpf[i])) {
                mpf[i] = i;
                primes.push(i);
            }
            const mpfI = mpf[i];
            for (let j = 0; j < primes.length; j++) {
                const p = primes[j];
                if (p > mpfI || p * i > N) break;
                mpf[p * i] = p;
            }
        }
        return mpf;
    }

    /**
     * $N$ 以下のすべての素数を列挙します。
     * $N < 2$ の場合は空配列を返します。
     *
     * @summary - List all prime numbers up to `N` in ascending order.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(N)$, ただし $N$ は最大値
     *
     * @example
     * ```ts
     * const primes = LinearSieve.getAllPrimes(10);
     * console.log(primes); // [2, 3, 5, 7]
     * ```
     *
     * @param N - 最大値。
     * @returns - $N$ 以下のすべての素数を昇順で列挙した配列。
     */
    static getAllPrimes(N: number): number[] {
        if (N < 2) return [];
        const mpf = LinearSieve.getAllMPF(N);
        const primes: number[] = [];
        for (let i = 2; i <= N; i++) {
            if (mpf[i] === i) primes.push(i);
        }
        return primes;
    }

    /**
     * $N$ の素因数分解を行います。
     * $N < 2$ の場合は空配列を返します。
     *
     * @summary - Factorize `N` into prime factors using a precomputed MPF table.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log N)$, ただし $N$ は対象の整数
     *
     * @example
     * ```ts
     * LinearSieve.factorize(12, LinearSieve.getAllMPF(12)); // [2, 2, 3]
     * LinearSieve.factorize(3, LinearSieve.getAllMPF(3)); // [3]
     * LinearSieve.factorize(1, LinearSieve.getAllMPF(1)); // []
     * ```
     *
     * @param N - 対象の整数。
     * @param MPF - $N$ 以下のすべての整数について、その最小素因数を列挙した配列。`MPF[i]` は $i$ の最小素因数を表す。
     * @returns - $N$ の素因数を昇順で列挙した配列。重複あり。
     */
    static factorize(N: number, MPF: number[]): number[] {
        if (N < 2) return [];
        let now = N;
        const factors: number[] = [];
        while (now > 1) {
            factors.push(MPF[now]);
            now /= MPF[now];
        }
        return factors;
    }
}
