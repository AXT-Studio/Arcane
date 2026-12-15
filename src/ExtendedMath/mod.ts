// ================================================================
// Exports
// ================================================================

/**
 * 数学的な関数のうち、JavaScript標準の`Math`にないものを提供するユーティリティクラスです。
 *
 * @summary - Extended mathematical utility functions.
 * @since Introduced in v1.0.0
 *
 * @remarks
 * - 収録内容を以下にまとめます
 *     - number: 最大公約数・最小公倍数・約数列挙・popcount(下位32bit)
 *     - bigint: 最大公約数・最小公倍数・拡張ユークリッドの互除法・min, max, abs, sign, div・整数平方根
 *     - bigint: 冪乗mod・逆元・中国剰余定理(CRT)・床関数和(floorSum)
 *     - ミラー-ラビン素数判定法
 */
export class ExtendedMath {
    /**
     * 2つの整数の最大公約数を求めます。
     *
     * @summary - Compute the greatest common divisor (GCD) of two integers.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log \min(|a|, |b|))$, ただし $|n|$ は $n$ の絶対値
     * - 注意点
     *     - $\gcd(0, 0) = 0$、$\gcd(a, 0) = \gcd(0, a) = |a|$ とします
     *     - $a, b$ に `Infinity`, `NaN` などを代入したときの挙動は未定義です
     *
     * @example number型の場合
     * ```ts
     * ExtendedMath.gcd(48, 18) // => 6
     * ```
     *
     * @example bigint型の場合
     * ```ts
     * ExtendedMath.gcd(48n, 18n) // => 6n
     * ```
     *
     * @template T - 引数と返り値の型。numberまたはbigint。
     * @param a - 1つ目の整数。
     * @param b - 2つ目の整数。
     * @returns - $a$ と $b$ の最大公約数。引数と同じ型で返されます。
     */
    static gcd<T extends number | bigint>(this: void, a: T, b: T): T {
        while (b) {
            const r = (a % b) as T;
            a = b;
            b = r;
        }
        return a < 0 ? (-a as T) : a;
    }

    /**
     * 2つの整数の最小公倍数を求めます。
     *
     * @summary - Compute the least common multiple (LCM) of two integers.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log \min(|a|, |b|))$, ただし $|n|$ は $n$ の絶対値
     * - 注意点
     *     - $\mathrm{lcm}(0, 0) = 0$、$\mathrm{lcm}(a, 0) = \mathrm{lcm}(0, a) = 0$ とします
     *     - 計算量は{@link ExtendedMath.gcd}に依存します
     *
     * @example number型の場合
     * ```ts
     * ExtendedMath.lcm(12, 18) // => 36
     * ```
     *
     * @example bigint型の場合
     * ```ts
     * ExtendedMath.lcm(12n, 18n) // => 36n
     * ```
     *
     * @template T - 引数と返り値の型。numberまたはbigint。
     * @param a - 1つ目の整数。
     * @param b - 2つ目の整数。
     * @returns - $a$ と $b$ の最小公倍数。引数と同じ型で返されます。
     */
    static lcm<T extends number | bigint>(this: void, a: T, b: T): T {
        if (a === 0 || b === 0 || a === 0n || b === 0n) {
            return (typeof a === "bigint" ? 0n : 0) as T;
        }
        return ((a * b) / ExtendedMath.gcd(a, b)) as T;
    }

    /**
     * 非負整数 $a, b$ について、$ax + by = \gcd(a, b)$ を満たす整数 $x, y$ を求めます。
     *
     * @summary - Compute $g = \gcd(a, b)$ and integers $x, y$ satisfying $ax + by = g$.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log \min(a, b))$
     * - 注意点
     *     - $\gcd(0, 0) = 0$ とします
     *
     * @example
     * ```ts
     * const [g, x, y] = ExtendedMath.extendedGCD(30n, 21n);
     * console.log(g); // => 3n
     * console.log(x); // => -2n
     * console.log(y); // => 3n
     * // 確認: 30*(-2) + 21*3 === 3
     * console.log(30n * x + 21n * y === g); // => true
     * ```
     *
     * @param a - 非負整数 $a$
     * @param b - 非負整数 $b$
     * @returns - $[g, x, y]$: $g$ は $a$ と $b$ の最大公約数、$x$ と $y$ は $ax + by = g$ を満たす整数
     */
    static extendedGCD(a: bigint, b: bigint): [g: bigint, x: bigint, y: bigint] {
        let r0 = a;
        let r1 = b;
        let x0 = 1n;
        let x1 = 0n;
        let y0 = 0n;
        let y1 = 1n;

        while (r1 !== 0n) {
            const q = r0 / r1;
            const temp = r1;
            r1 = r0 % r1;
            r0 = temp;

            const tempX = x0;
            x0 = x1;
            x1 = tempX - q * x1;

            const tempY = y0;
            y0 = y1;
            y1 = tempY - q * y1;
        }

        return [r0, x0, y0];
    }

    /**
     * 整数`n`の正の約数を列挙します。
     *
     * @summary - List all positive divisors of an integer in ascending order.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\sqrt{n})$
     * - 注意点
     *     - $n = 1$ なら `[1]`、$n < 1$ なら `[]` を返します。
     *
     * @example
     * ```ts
     * ExtendedMath.getDivisors(28) // => [1, 2, 4, 7, 14, 28]
     * ExtendedMath.getDivisors(1) // => [1]
     * ExtendedMath.getDivisors(0) // => []
     * ExtendedMath.getDivisors(-5) // => []
     * ```
     *
     * @param n - 対象の整数
     * @returns - 正の約数を昇順で列挙した配列
     */
    static getDivisors(n: number): number[] {
        if (n < 1) return [];
        if (n === 1) return [1];
        /** @type {number[]} */
        const smallDivisors: number[] = [];
        /** @type {number[]} */
        const largeDivisors: number[] = [];
        const limit = Math.sqrt(n);
        // 1から√nまでの整数で割り切れるかを調べ、割り切れたらiをsmallDivisors、n/iをlargeDivisorsに追加する
        for (let i = 1; i <= limit; i++) {
            if (n % i === 0) {
                smallDivisors.push(i);
                if (i !== n / i) {
                    largeDivisors.push(n / i);
                }
            }
        }
        // smallDivisorsにlargeDivisorsの逆順を追加して返す。
        largeDivisors.reverse();
        smallDivisors.push(...largeDivisors);
        return smallDivisors;
    }

    /**
     * 整数 $n$ の整数平方根を求めます。すなわち、$x^2 \le n < (x + 1)^2$ を満たす唯一の整数 $x$ を返します。
     *
     * @summary - Compute the integer square root of a non-negative `bigint`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $n$ が $2^{104}$ 未満の場合: $\mathrm{worst}\ O(1)$
     *     - $n$ が $2^{104}$ 以上の場合: $\mathrm{worst}\ O(M(\log_2 n) \log \log n)$, ただし $M(k)$ は $k$ ビット整数の乗算の時間計算量
     * - 注意点
     *     - $M(k)$ は実行エンジンに依存します。一般に $M(k)$ は $O(k^{\log_2 3})$ もしくは $O(k \log k \log \log k)$ となります。
     *
     * @example
     * ```ts
     * ExtendedMath.isqrt(10n) // => 3n
     * ExtendedMath.isqrt(15n) // => 3n
     * ExtendedMath.isqrt(16n) // => 4n
     * ```
     *
     * @param n - 対象の整数 ($n \ge 0$)
     * @returns - $n$ の整数平方根
     * @throws {RangeError} - $n$ が負の数の場合
     */
    static isqrt(this: void, n: bigint): bigint {
        // nが負の数の場合はエラー
        if (n < 0n) {
            throw new RangeError("n must be non-negative");
        }
        // f64 で扱える範囲ならば、Math.sqrt + 1段階の補正を利用する
        // n <= 2^104 では floor(sqrt) が高々 +1 しかずれないことが示されている
        if (n < 20282409603651670423947251286016n /* 2n ** 104n */) {
            let s = BigInt(Math.floor(Math.sqrt(Number(n))));
            if (s * s > n) s--;
            return s;
        }
        // 漸化式の初期値
        // 効率的なビット長の近似計算: 16進数文字列長 * 4
        const bitLength = BigInt(n.toString(16).length * 4);
        let x0 = 1n << ((bitLength + 1n) / 2n);
        let x1 = (x0 + n / x0) / 2n; // 漸化式で次のステップの値を計算

        // x1 が x0 より小さい間 = まだ収束していない間
        while (x1 < x0) {
            x0 = x1; // 値を更新
            x1 = (x0 + n / x0) / 2n; // 再度、次のステップの値を計算
        }

        // ループを抜けた時点の x0 が求める答え
        return x0;
    }

    /**
     * 整数 $n$ の整数立方根を求めます。すなわち、$x^3 \le n < (x + 1)^3$ を満たす唯一の整数 $x$ を返します。
     *
     * @summary - Compute the integer cube root of a non-negative `bigint`.
     * @since Introduced in v1.9.0
     *
     * @remarks
     * - 時間計算量
     *     - $n$ が $2^{40}$ 未満の場合: $\mathrm{worst}\ O(1)$
     *     - $n$ が $2^{40}$ 以上の場合: $\mathrm{worst}\ O(M(\log_2 n) \log \log n)$, ただし $M(k)$ は $k$ ビット整数の乗算の時間計算量
     * - 注意点
     *     - $M(k)$ は実行エンジンに依存します。一般に $M(k)$ は $O(k^{\log_2 3})$ もしくは $O(k \log k \log \log k)$ となります。
     *     - $0 \le n < 2^{40}$ では`Math.cbrt()`に計算を委譲します。`Math.cbrt()`の精度が十分でない実行環境では不正確な値が返される可能性がある点に注意してください。(DenoとBunで問題ないことはこちらで全列挙して確認してあります。)
     *
     * @example
     * ```ts
     * ExtendedMath.icbrt(8n) // => 2n
     * ExtendedMath.icbrt(26n) // => 2n
     * ExtendedMath.icbrt(27n) // => 3n
     * ```
     *
     * @param n - 対象の整数 ($n \ge 0$)
     * @returns - $n$ の整数立方根
     * @throws {RangeError} - $n$ が負の数の場合
     */
    static icbrt(this: void, n: bigint): bigint {
        // nが負の数の場合はエラー
        if (n < 0n) {
            throw new RangeError("n must be non-negative");
        }
        // f64 で扱える範囲ならば、Math.cbrt + 1段階の補正を利用する
        // n <= 2^40 では floor(cbrt) が高々 +1 しかずれない (全列挙して確認済み、ECMAScriptとしての仕様保証はないがさすがに大丈夫だろう)
        if (n < 1099511627776n /* 2n ** 40n */) {
            let s = BigInt(Math.floor(Math.cbrt(Number(n))));
            if (s ** 3n > n) s--;
            return s;
        }
        // 漸化式の初期値
        // 効率的なビット長の近似計算: 16進数文字列長 * 4
        const bitLength = BigInt(n.toString(16).length * 4);
        let x0 = 1n << ((bitLength + 2n) / 3n);
        let x1 = (2n * x0 + n / (x0 * x0)) / 3n; // 漸化式で次のステップの値を計算

        // x1 が x0 より小さい間 = まだ収束していない間
        while (x1 < x0) {
            x0 = x1; // 値を更新
            x1 = (2n * x0 + n / (x0 * x0)) / 3n; // 再度、次のステップの値を計算
        }

        // ループを抜けた時点の x0 が求める答え
        return x0;
    }

    /**
     * 整数 $a$, 非負整数 $n$, 正整数 $m$ について、$a$ の $n$ 乗を $m$ で割った余り ($a^n \bmod m$) を求めます。
     *
     * @summary - Compute $a^n \bmod m$ using binary exponentiation.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log n)$ (ただし、乗算、剰余演算の時間計算量は $O(1)$ と仮定)
     *
     * @example
     * ```ts
     * ExtendedMath.modPow(3n, 200n, 50n) // => 1n
     * ```
     *
     * @param a - 底 (整数)
     * @param n - 指数 (非負整数)
     * @param m - 法 (正整数)
     * @returns - $a^n \bmod m$
     * @throws {RangeError} - $n$ が負の数である場合、または $m$ が正の整数でない場合
     */
    static modPow(a: bigint, n: bigint, m: bigint): bigint {
        // エラーハンドリング
        if (n < 0n) {
            throw new RangeError("exponent (n) must be non-negative integer");
        }
        if (m <= 0n) {
            throw new RangeError("modulus (m) must be a positive integer");
        }
        // m === 1のときは常に0を返す
        if (m === 1n) return 0n;
        // 繰り返し二乗法をやる
        let result = 1n;
        let base = ((a % m) + m) % m;
        let exponent = n;
        while (exponent > 0n) {
            if (exponent % 2n === 1n) {
                result = (result * base) % m;
            }
            base = (base * base) % m;
            exponent = exponent / 2n;
        }
        return result;
    }

    /**
     * 法を $m$ とする合同算術における $a$ のモジュラ逆数(乗法の逆元)を返します。
     * すなわち、$av \equiv 1 \pmod{m}$ となる $0$ 以上 $m$ 未満の唯一の整数 $v$ を返します。
     *
     * @summary - Compute the modular multiplicative inverse of `a` modulo `m`.
     * @since Introduced in v1.6.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log m)$
     * - 注意点
     *     - $\gcd(a, m) \ne 1$ のとき逆元は存在せず、このときは例外を発生させます。
     *
     * @example
     * ```ts
     * console.log(ExtendedMath.modInv(3n, 7n)); // => 5n (3×5 = 15 ≡ 1 (mod 7))
     * console.log(ExtendedMath.modInv(0n, 1n)); // => 0n
     * console.log(ExtendedMath.modInv(-2n, 7n)); // => 3n
     * console.log(ExtendedMath.modInv(2n, 4n)); // => throw Error (gcd(2,4)=2(≠1))
     * ```
     *
     * @param a - 逆元を求めたい整数
     * @param m - 法 ($1$ 以上)
     * @returns - 法を $m$ とする合同算術における $a$ のモジュラ逆数(乗法の逆元)。$0$ 以上 $m$ 未満の整数
     * @throws {Error} - $a$ と $m$ が互いに素でない(つまり、逆元が存在しない)か、$m$ が $1$ 未満である場合
     */
    static modInv(a: bigint, m: bigint): bigint {
        if (m < 1n) {
            throw new Error("The modulus `m` must be greater than or equal to 1.");
        }
        const a_mod_m = a % m;
        const a0 = a_mod_m + (a_mod_m < 0n ? m : 0n);
        const [g, x] = ExtendedMath.extendedGCD(a0, m);
        if (g !== 1n) {
            throw new Error(`Inverse does not exist for ${a} (mod ${m}) because gcd(${a0}, ${m}) = ${g} (is not 1).`);
        }
        const x_mod_m = x % m;
        const x0 = x_mod_m + (x_mod_m < 0n ? m : 0n);
        return x0;
    }

    /**
     * `n`が素数であるかを、ミラー・ラビン素数判定法により判定します。
     *
     * @summary - Test whether `n` is probably prime using the Miller-Rabin primality test.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(b \log n \cdot M(\log_2 n))$, ただし $b$ は `bases` の長さ、$M(k)$ は $k$ ビット整数の乗算の時間計算量
     *     - $b$ は `bases` を省略した場合固定で $7$ で、この場合時間計算量は $\mathrm{worst}\ O(\log n \cdot M(\log_2 n))$
     * - 注意点
     *     - $M(k)$ は実行エンジンに依存しますが、一般に $O(k^{\log_2 3})$ もしくは $O(k \log k \log \log k)$ となります。
     *     - このメソッドは確率的アルゴリズムです。
     *         - `false`が返された場合`n`は確実に合成数です。
     *         - `true`が返された場合`n`は素数である可能性がありますが、確実ではありません。
     *         - ただし、$n < 2^{64}$ の範囲で、かつ`bases`を省略した場合において、`true`が返されたときは`n`は確実に素数です。
     *
     * @example basesを省略した場合（n < 2^64なら決定的）
     * ```ts
     * ExtendedMath.isProbablyPrime(17n) // => true
     * ExtendedMath.isProbablyPrime(18n) // => false
     * ```
     *
     * @example basesを指定した場合（n < 2^64であっても、basesに不適切な値を入れると誤判定する可能性がある）
     * ```ts
     * ExtendedMath.isProbablyPrime(17n, [2n]) // => true
     * ExtendedMath.isProbablyPrime(25326001n, [2n, 3n, 5n]) // => true (※25326001は、bases={2,3,5}に対して通過する最小の合成数(Strong pseudoprime)として知られています)
     * ```
     *
     * @param n - 判定する整数 ($2$ 以上)
     * @param [bases] - 判定に使用する基数の配列 (省略時は $2^{64}$ 未満で決定的になるよう選定)
     * @returns - 素数でなければ `false`、素数かもしれなければ `true` (`bases` 省略時、$n < 2^{64}$ なら決定的)
     */
    static isProbablyPrime(n: bigint, bases?: bigint[]): boolean {
        // エラーハンドリング
        if (n <= 1n) return false;
        if (n === 2n) return true;
        if (n % 2n === 0n) return false;
        // 基数のリストを先に作っておく
        const BASES = bases ?? [2n, 325n, 9375n, 28178n, 450775n, 9780504n, 1795265022n];
        // n - 1 = 2^s * d の形に変形 (dが奇数になるまで2で割る)
        let d = n - 1n;
        let s = 0n;
        while ((d & 1n) === 0n) {
            d >>= 1n;
            s += 1n;
        }
        // 各基数についてテストを行う
        for (const a of BASES) {
            // 底が n と等しい場合は素数
            if (a === n) return true;
            // 底が n の倍数 (a % n === 0) の場合は skip（mod n が 0 になり x=0 となって誤判定するため）
            if (a % n === 0n) continue;
            // (効率化) n が底の倍数なら合成数 (例: n=9, a=3)
            if (n % a === 0n) return false;
            // x = a^d mod n
            let x = ExtendedMath.modPow(a, d, n);
            // x = 1 または x = n - 1 なら「素数っぽい」ので次の底へ
            if (x === 1n || x === n - 1n) continue;
            // xを2乗していき、n - 1 になるかチェック (s-1回繰り返す)
            let isProbablyPrime = false;
            for (let r = 1n; r < s; r++) {
                x = (x * x) % n;
                if (x === n - 1n) {
                    isProbablyPrime = true;
                    break;
                }
            }
            // n - 1 にならなかった場合は合成数
            if (!isProbablyPrime) {
                return false;
            }
        }
        // すべての基数で「素数っぽい」場合は素数かもしれない
        return true;
    }

    /**
     * 符号なし32bit整数`n`における立っているビットの数(popcount)を返します。
     *
     * @summary - Count the number of set bits in an unsigned 32-bit integer.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     * - 注意点
     *     - `n` が整数でない場合、$0$ 未満の場合、$2^{32}$ 以上の場合の動作は未定義です。(エラーを吐かず、多くの場合で誤った値を返します。この関数を使用する際は入力値が $0$ 以上 $2^{32}$ 未満の整数であることを確認してください。)
     *
     * @example
     * ```ts
     * ExtendedMath.popcount32(0b10101010) // => 4
     * ExtendedMath.popcount32(0b11111111) // => 8
     * ```
     *
     * @param n - 対象の整数 ($0$ 以上 $2^{32}$ 未満)
     * @returns - $n$ における立っているビットの数
     */
    static popcount32(this: void, n: number): number {
        n = n - ((n >>> 1) & 0x55555555);
        n = (n & 0x33333333) + ((n >>> 2) & 0x33333333);
        return (((n + (n >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
    }

    /**
     * 1つ以上のbigintを受け取り、そのうち最大のものを返します。
     *
     * @summary - Return the maximum value among one or more `bigint` values.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(n)$, ただし $n$ は引数の個数で、`bigint` に対する演算が $O(1)$ であることを仮定した場合
     *
     * @example
     * ```ts
     * ExtendedMath.maxBigint(1n, 2n, 3n) // => 3n
     * ```
     *
     * @param first - 1つ目のbigint
     * @param rest - 2つ目以降のbigint
     * @returns - 最大のbigint
     */
    static maxBigint(first: bigint, ...rest: bigint[]): bigint {
        let max = first;
        for (const value of rest) {
            if (value > max) {
                max = value;
            }
        }
        return max;
    }

    /**
     * 1つ以上のbigintを受け取り、そのうち最小のものを返します。
     *
     * @summary - Return the minimum value among one or more `bigint` values.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(n)$, ただし $n$ は引数の個数で、`bigint` に対する演算が $O(1)$ であることを仮定した場合
     *
     * @example
     * ```ts
     * ExtendedMath.minBigint(1n, 2n, 3n) // => 1n
     * ```
     *
     * @param first - 1つ目のbigint
     * @param rest - 2つ目以降のbigint
     * @returns - 最小のbigint
     */
    static minBigint(first: bigint, ...rest: bigint[]): bigint {
        let min = first;
        for (const value of rest) {
            if (value < min) {
                min = value;
            }
        }
        return min;
    }

    /**
     * bigintを受け取り、その絶対値を返します。
     *
     * @summary - Return the absolute value of a `bigint`.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$, ただし `bigint` に対する演算が $O(1)$ であることを仮定した場合
     *
     * @example
     * ```ts
     * ExtendedMath.absBigint(1n) // => 1n
     * ExtendedMath.absBigint(-7n) // => 7n
     * ```
     *
     * @param n - 対象のbigint
     * @returns - nの絶対値
     */
    static absBigint(this: void, n: bigint): bigint {
        return n < 0n ? -n : n;
    }

    /**
     * bigintを受け取り、その符号を返します。
     *
     * @summary - Return the sign of a `bigint` (`-1n`, `0n`, or `1n`).
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$, ただし `bigint` に対する演算が $O(1)$ であることを仮定した場合
     *
     * @example
     * ```ts
     * ExtendedMath.signBigint(1n) // => 1n
     * ExtendedMath.signBigint(-7n) // => -1n
     * ```
     *
     * @param n - 対象のbigint
     * @returns - nの符号
     */
    static signBigint(this: void, n: bigint): 0n | 1n | -1n {
        return n === 0n ? 0n : n < 0n ? -1n : 1n;
    }

    /**
     * 整数 $a$ と正整数 $m$ について、$a = qm + r\ (0 \le r < m)$ を満たす整数 $q$ (商)を求めます。この値は除法の原理により一意に定まります。
     *
     * @summary - Compute the floored quotient of dividing `bigint` `a` by positive `m`.
     * @since Introduced in v1.6.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$, ただし `bigint` に対する各種演算を $O(1)$ と仮定した場合。内部では除算・剰余・条件(三項)・加算を1回ずつ行う。
     * - 注意点
     *     - ECMAScript標準のDivision演算子`/`でbigint同士の計算を行った場合と異なり、剰余が常に非負の数($0$ 以上 $m$ 未満)になるように商を返します
     *     - 言い換えると「$a \div m$ ($1$ 未満の端数は負の無限大方向に丸め)」です。numberでは単にそのように書けば同じ事ができることに留意してください
     *     - 剰余 $r$ が必要な場合は、このメソッドの戻り値を $q$ として $a - qm$ で得ることができます
     *
     * @example
     * ```ts
     * console.log(ExtendedMath.divBigint(1n, 2n)); // => 0n
     * console.log(ExtendedMath.divBigint(5n, 3n)); // => 1n
     * console.log(ExtendedMath.divBigint(-1n, 3n)); // => -1n (※`-1n / 3n`では0nとなる)
     * console.log(ExtendedMath.divBigint(1n, -3n)); // RangeError: `m` must be a positive integer
     * console.log(ExtendedMath.divBigint(2n, 0n)); // RangeError: `m` must be a positive integer
     * ```
     *
     * @param a - 割られる数 ($a / m$, 整数)
     * @param m - 割る数 ($a / m$, 正整数)
     * @returns - $a / m$ の商
     * @throws {RangeError} - $m \le 0$ の場合
     */
    static divBigint(a: bigint, m: bigint): bigint {
        // エラーハンドリング
        if (m <= 0n) {
            throw new RangeError("`m` must be a positive integer");
        }
        return a / m + (a % m < 0n ? -1n : 0n);
    }

    /**
     * ソート済みの数列に対して、中央値を返します。
     * 空配列に対してはNaNを返します。
     *
     * @summary - Return the median of a sorted sequence of numbers.
     * @since Introduced in v1.0.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(1)$
     *
     * @example
     * ```ts
     * ExtendedMath.medianOfSorted([1, 2, 3]) // => 2
     * ExtendedMath.medianOfSorted([1, 2, 3, 4]) // => 2.5
     * ExtendedMath.medianOfSorted([1, 3, 3, 6]) // => 3
     * ExtendedMath.medianOfSorted([]) // => NaN
     * ```
     *
     * @param sequence - ソート済みの数列
     * @returns - 中央値
     */
    static medianOfSorted(sequence: Readonly<ArrayLike<number>>): number {
        if (sequence.length <= 0 || !Number.isSafeInteger(sequence.length)) {
            return NaN;
        }
        if (sequence.length % 2 === 1) {
            return sequence[(sequence.length - 1) / 2];
        } else {
            const a = sequence[sequence.length / 2 - 1];
            const b = sequence[sequence.length / 2];
            return (a + b) / 2;
        }
    }

    /**
     * 非負整数 $n$・正整数 $m$・整数 $a$・整数 $b$ に対して、$\sum_{i=0}^{n-1} \lfloor \frac{ai + b}{m} \rfloor$ を計算します。なお、$\lfloor \cdot \rfloor$ は「負の無限大方向への整数丸め」です。
     * 幾何学的には「直線 $y = (ax + b)/m$ の下にある格子点の数え上げ」に相当します。
     *
     * @summary - Compute $\sum_{i=0}^{n-1} \lfloor \frac{ai + b}{m} \rfloor$.
     * @since Introduced in v1.6.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(\log m)$, ただし `bigint` に対する各種演算を $O(1)$ と仮定した場合。
     * - 注意点
     *     - $O(\log m)$ 回程度の再帰呼び出しを行うため、`m` に非常に大きな値を指定する場合はランタイム等のコールスタックサイズ制限に注意してください。
     *
     * @example
     * ```ts
     * console.log(ExtendedMath.floorSum(4n, 10n, 6n, 3n)); // => 3n
     * ```
     *
     * @param n - 範囲の右端 ($\sum_{i=0}^{n-1} \lfloor \frac{ai + b}{m} \rfloor$)
     * @param m - 直線の分母 ($\sum_{i=0}^{n-1} \lfloor \frac{ai + b}{m} \rfloor$)
     * @param a - 直線の傾き ($\sum_{i=0}^{n-1} \lfloor \frac{ai + b}{m} \rfloor$)
     * @param b - 直線の切片 ($\sum_{i=0}^{n-1} \lfloor \frac{ai + b}{m} \rfloor$)
     * @returns - $\sum_{i=0}^{n-1} \lfloor \frac{ai + b}{m} \rfloor$。幾何学的には「直線 $y = (ax + b)/m$ の下にある格子点の数え上げ」に相当。
     * @throws {Error} - 環境と`m`の大きさによってはコールスタックサイズ制限に触れる可能性あり(Uncaught RangeError: Maximum call stack size exceeded)
     */
    static floorSum(n: bigint, m: bigint, a: bigint, b: bigint): bigint {
        const q = ExtendedMath.divBigint(a, m);
        const r = a - q * m;
        const s = ExtendedMath.divBigint(b, m);
        const t = b - s * m;
        const c1 = (n * (n - 1n) * q) / 2n + n * s;
        if (r === 0n) return c1;
        const jMax = ExtendedMath.divBigint(r * n + t, m);
        if (jMax === 0n) return c1;
        const iMax = jMax * m - t;
        const v = ExtendedMath.divBigint(-iMax, r);
        const w = -iMax - v * r;
        const c2 = jMax * (n + v);
        return c1 + c2 + ExtendedMath.floorSum(jMax, r, m, w);
    }

    /**
     * 中国剰余定理を用いて、連立合同式を合体します。
     * $k$ 元連立合同式 $x \equiv a_i \pmod{n_i}\ (0 \le i < k)$ を満たす $x$ は $0$ 以上 $\mathrm{lcm}(n_0, n_1, \dots)$ 未満の範囲にただ一つ存在します。
     * それを踏まえて、$k$ 元連立合同式の $a$ と $n$ をすべて受け取り、$x$ と $\mathrm{lcm}(n_0, n_1, \dots)$ を返します。
     *
     * @summary - Solve a system of congruences using the Chinese Remainder Theorem.
     * @since Introduced in v1.6.0
     *
     * @remarks
     * - 時間計算量
     *     - $\mathrm{worst}\ O(|n| \log \mathrm{lcm}(n))$, ただし `bigint` に対する各種演算を $O(1)$ と仮定した場合。
     * - 注意点
     *     - "法が同じで $a_i$ が異なる"のような自明な例外を除きます。
     *
     * @example
     * ```ts
     * console.log(ExtendedMath.crt([10n], [7n])); // => [3n, 7n]
     * console.log(ExtendedMath.crt([-1n, 3n], [4n, 6n])); // => [3n, 12n]
     * console.log(ExtendedMath.crt([1n, 3n], [4n, 6n])); // => [9n, 12n]
     * console.log(ExtendedMath.crt([0n, 1n], [2n, 2n])); // => [0n, 0n]
     * console.log(ExtendedMath.crt([0n], [1n])); // => [0n, 1n]
     * ```
     *
     * @param a - `a[i]` は、条件として与える $k$ 元連立合同式 $x \equiv a_i \pmod{n_i}$ の $a_i$
     * @param n - `n[i]` は、条件として与える $k$ 元連立合同式 $x \equiv a_i \pmod{n_i}$ の $n_i$
     * @returns - $[x, l]$ で、$x + lt$ ($t$ は整数)がすべての合同式を満たすことを示す。解なしの場合は `[0n, 0n]`。
     * @throws {Error} - `a` と `n` の長さが一致しないか、`n` に $1$ 未満の値が含まれている場合
     */
    static crt(a: readonly bigint[], n: readonly bigint[]): [x: bigint, l: bigint] {
        if (a.length !== n.length) {
            throw Error("The lengths of arrays `a` and `n` must match.");
        }
        if (n.some((ni) => ni < 1n)) {
            throw Error("Array `n` must not contain any values less than 1.");
        }
        let a1 = 0n;
        let n1 = 1n;
        for (let i = 0; i < a.length; i++) {
            const a2 = a[i];
            const n2 = n[i];
            const g = ExtendedMath.gcd(n1, n2);
            if ((a2 - a1) % g !== 0n) return [0n, 0n];
            const n2g = n2 / g;
            const u = ExtendedMath.modInv(n1 / g, n2g);
            const t = (u * (a2 - a1)) / g;
            const t_mod_n2g = t % n2g;
            const t0 = t_mod_n2g + (t_mod_n2g < 0n ? n2g : 0n);
            a1 = a1 + n1 * t0;
            n1 = n1 * n2g;
        }
        return [a1, n1];
    }
}
