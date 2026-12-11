import { describe, expect, it } from "vitest";
import { LazyReversibleRBST } from "../src/LazyReversibleRBST.ts";

describe("LazyReversibleRBST - JSDoc @example", () => {
    it("new LazyReversibleRBST()", () => {
        expect(() => {
            const _rbst = new LazyReversibleRBST(
                0,
                (a, b) => a + b,
                (s, f, len) => s + f * len,
                0,
                (newF, oldF) => newF + oldF,
                [1, 2, 3, 4, 5],
            );
        }).not.toThrow();
    });

    it("get size", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        expect(rbst.size).toBe(5);
        rbst.insert(5, 6);
        expect(rbst.size).toBe(6);
    });

    it("split()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        const right = rbst.split(2);
        expect(rbst.toArray()).toEqual([1, 2]);
        expect(right.toArray()).toEqual([3, 4, 5]);
    });

    it("merge()", () => {
        const left = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2],
        );
        const right = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [3, 4, 5],
        );
        left.merge(right);
        expect(left.toArray()).toEqual([1, 2, 3, 4, 5]);
        expect(right.size).toBe(0);
    });

    it("at()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [10, 20, 30],
        );
        expect(rbst.at(1)).toBe(20);
        expect(rbst.at(-1)).toBe(30);
        expect(rbst.at(5)).toBeUndefined();
    });

    it("set()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        rbst.set(2, 10);
        expect(rbst.toArray()).toEqual([1, 2, 10, 4, 5]);
    });

    it("insert()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 4],
        );
        rbst.insert(2, 3);
        rbst.insert(4, 5);
        expect(rbst.toArray()).toEqual([1, 2, 3, 4, 5]);
    });

    it("delete()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        rbst.delete(2);
        expect(rbst.toArray()).toEqual([1, 2, 4, 5]);
    });

    it("query()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        expect(rbst.query(1, 4)).toBe(9);
    });

    it("queryAll()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        expect(rbst.queryAll()).toBe(15);
    });

    it("apply()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        rbst.apply(1, 4, 10);
        expect(rbst.toArray()).toEqual([1, 12, 13, 14, 5]);
        expect(rbst.query(1, 4)).toBe(39);
    });

    it("reverse()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        rbst.reverse(1, 4);
        expect(rbst.toArray()).toEqual([1, 4, 3, 2, 5]);
    });

    it("applyAt()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        rbst.applyAt(2, 10);
        expect(rbst.at(2)).toBe(13);
    });

    it("rotate()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        rbst.rotate(1, 3, 5);
        expect(rbst.toArray()).toEqual([1, 4, 5, 2, 3]);
    });

    it("deleteRange()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        rbst.deleteRange(1, 4);
        expect(rbst.toArray()).toEqual([1, 5]);
    });

    it("insertTree()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 5],
        );
        const other = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [2, 3, 4],
        );
        rbst.insertTree(1, other);
        expect(rbst.toArray()).toEqual([1, 2, 3, 4, 5]);
        expect(other.size).toBe(0);
    });

    it("toArray()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        rbst.reverse(0, 3);
        expect(rbst.toArray()).toEqual([3, 2, 1, 4, 5]);
    });

    it("*[Symbol.iterator]() [for...of ループを用いた反復処理]", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3],
        );
        const values: number[] = [];
        for (const val of rbst) {
            values.push(val);
        }
        expect(values).toEqual([1, 2, 3]);
    });

    it("*[Symbol.iterator]() [イテレーターを手動で手繰る]", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3],
        );
        const iterator = rbst[Symbol.iterator]();
        expect(iterator.next().value).toBe(1);
        expect(iterator.next().value).toBe(2);
        expect(iterator.next().value).toBe(3);
        expect(iterator.next().done).toBe(true);
        expect(iterator.next().value).toBeUndefined();
    });

    it("maxRight()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        expect(rbst.maxRight(1, (sum) => sum <= 6)).toBe(3);
    });

    it("minLeft()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        expect(rbst.minLeft(5, (sum) => sum <= 10)).toBe(3);
    });

    it("lowerBound()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 3, 3, 5],
        );
        expect(rbst.lowerBound(3, (a, b) => a - b)).toEqual({ index: 1, value: 3 });
        expect(rbst.lowerBound(4, (a, b) => a - b)).toEqual({ index: 3, value: 5 });
        expect(rbst.lowerBound(6, (a, b) => a - b)).toBeUndefined();
    });

    it("upperBound()", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 3, 3, 5],
        );
        expect(rbst.upperBound(3, (a, b) => a - b)).toEqual({ index: 3, value: 5 });
        expect(rbst.upperBound(5, (a, b) => a - b)).toBeUndefined();
    });
});

describe("LazyReversibleRBST - Edge Cases", () => {
    it("空の木(initialValues未指定・空配列)の初期状態はsize===0, queryAll()===e, toArray()===[]", () => {
        const omitted = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
        );
        const emptyArr = new LazyReversibleRBST<number, number>(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [],
        );

        expect(omitted.size).toBe(0);
        expect(omitted.queryAll()).toBe(0);
        expect(omitted.toArray()).toEqual([]);
        expect([...omitted]).toEqual([]);

        expect(emptyArr.size).toBe(0);
        expect(emptyArr.queryAll()).toBe(0);
        expect(emptyArr.toArray()).toEqual([]);
        expect([...emptyArr]).toEqual([]);
    });

    it("空の木に対する空区間操作は例外を出さず安全に動作する", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
        );

        expect(rbst.query(0, 0)).toBe(0);
        expect(() => rbst.apply(0, 0, 10)).not.toThrow();
        expect(() => rbst.reverse(0, 0)).not.toThrow();
        expect(() => rbst.rotate(0, 0, 0)).not.toThrow();
        expect(() => rbst.deleteRange(0, 0)).not.toThrow();
        expect(rbst.size).toBe(0);
        expect(rbst.toArray()).toEqual([]);
    });

    it("空の木に対するat, lowerBound, upperBound, maxRight, minLeftの境界挙動", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
        );

        expect(rbst.at(0)).toBeUndefined();
        expect(rbst.at(-1)).toBeUndefined();
        expect(rbst.lowerBound(1, (a, b) => a - b)).toBeUndefined();
        expect(rbst.upperBound(1, (a, b) => a - b)).toBeUndefined();
        expect(rbst.maxRight(0, () => true)).toBe(0);
        expect(rbst.minLeft(0, () => true)).toBe(0);
    });

    it("空の木に対するinsert, insertTree, merge, splitが正しく動作する", () => {
        const rbst1 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
        );
        const splitRight = rbst1.split(0);
        expect(rbst1.size).toBe(0);
        expect(splitRight.size).toBe(0);

        rbst1.insert(0, 42);
        expect(rbst1.toArray()).toEqual([42]);
        expect(rbst1.queryAll()).toBe(42);

        const rbst2 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
        );
        rbst2.insertTree(0, rbst1);
        expect(rbst2.toArray()).toEqual([42]);
        expect(rbst1.size).toBe(0);

        const rbst3 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
        );
        rbst3.merge(rbst2);
        expect(rbst3.toArray()).toEqual([42]);
        expect(rbst2.size).toBe(0);
    });

    it("最後の1要素をdelete(0)やdeleteRange(0, 1)で消して空に戻したあと再度操作できる", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [10],
        );
        rbst.delete(0);
        expect(rbst.size).toBe(0);
        expect(rbst.queryAll()).toBe(0);
        expect(rbst.toArray()).toEqual([]);

        rbst.insert(0, 20);
        expect(rbst.size).toBe(1);
        expect(rbst.queryAll()).toBe(20);
        expect(rbst.toArray()).toEqual([20]);

        rbst.deleteRange(0, 1);
        expect(rbst.size).toBe(0);
        expect(rbst.queryAll()).toBe(0);

        rbst.insert(0, 30);
        expect(rbst.toArray()).toEqual([30]);
        expect(rbst.queryAll()).toBe(30);
    });

    it("split, insert, insertTreeはkが範囲外または非整数のときRangeError", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3],
        );
        const other = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [4],
        );

        for (const badK of [-1, 4, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
            expect(() => rbst.split(badK)).toThrow(RangeError);
            expect(() => rbst.insert(badK, 99)).toThrow(RangeError);
            expect(() => rbst.insertTree(badK, other)).toThrow(RangeError);
        }
    });

    it("set, delete, applyAtはkが範囲外または非整数のときRangeError", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3],
        );

        for (const badK of [-1, 3, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
            expect(() => rbst.set(badK, 99)).toThrow(RangeError);
            expect(() => rbst.delete(badK)).toThrow(RangeError);
            expect(() => rbst.applyAt(badK, 10)).toThrow(RangeError);
        }
    });

    it("query, apply, reverse, deleteRangeは区間が不正または非整数のときRangeError", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3],
        );

        const badRanges: [number, number][] = [
            [-1, 2],
            [0, 4],
            [2, 1],
            [0.5, 2],
            [0, 1.5],
            [Number.NaN, 1],
            [0, Number.POSITIVE_INFINITY],
        ];
        for (const [l, r] of badRanges) {
            expect(() => rbst.query(l, r)).toThrow(RangeError);
            expect(() => rbst.apply(l, r, 5)).toThrow(RangeError);
            expect(() => rbst.reverse(l, r)).toThrow(RangeError);
            expect(() => rbst.deleteRange(l, r)).toThrow(RangeError);
        }
    });

    it("rotateはl, m, rが範囲外・順序不正・非整数のときRangeError", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4],
        );

        const badArgs: [number, number, number][] = [
            [-1, 1, 2],
            [0, 2, 5],
            [2, 1, 3],
            [1, 3, 2],
            [0.5, 1, 2],
            [0, 1.5, 2],
            [0, 1, 2.5],
            [0, Number.NaN, 2],
            [0, 1, Number.POSITIVE_INFINITY],
        ];
        for (const [l, m, r] of badArgs) {
            expect(() => rbst.rotate(l, m, r)).toThrow(RangeError);
        }
    });

    it("atは範囲外や非整数でも例外を投げずundefinedを返す", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [10, 20, 30],
        );

        expect(rbst.at(3)).toBeUndefined();
        expect(rbst.at(-4)).toBeUndefined();
        expect(rbst.at(1.5)).toBeUndefined();
        expect(rbst.at(Number.NaN)).toBeUndefined();
    });

    it("merge(self)とinsertTree(k, self)はErrorを投げる", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3],
        );

        expect(() => rbst.merge(rbst)).toThrow(Error);
        expect(() => rbst.insertTree(0, rbst)).toThrow(Error);
    });

    it("maxRight, minLeftはfn(e)===falseでError、範囲外・非整数でRangeError", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3],
        );

        expect(() => rbst.maxRight(0, () => false)).toThrow(Error);
        expect(() => rbst.minLeft(3, () => false)).toThrow(Error);

        for (const badIdx of [-1, 4, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
            expect(() => rbst.maxRight(badIdx, () => true)).toThrow(RangeError);
            expect(() => rbst.minLeft(badIdx, () => true)).toThrow(RangeError);
        }
    });

    it("反転フラグが未伝搬のままat, set, lowerBound, upperBound, maxRight, minLeft, toArray, イテレータを呼んでも正しい", () => {
        // 降順配列を全反転して昇順にするケース
        const rbst1 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [5, 4, 3, 2, 1],
        );
        rbst1.reverse(0, 5);
        expect(rbst1.at(0)).toBe(1);
        expect(rbst1.at(-1)).toBe(5);

        const rbst2 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [5, 4, 3, 2, 1],
        );
        rbst2.reverse(0, 5);
        rbst2.set(1, 20);
        expect(rbst2.toArray()).toEqual([1, 20, 3, 4, 5]);
        expect(rbst2.queryAll()).toBe(33);

        const rbst3 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [5, 3, 3, 1],
        );
        rbst3.reverse(0, 4);
        expect(rbst3.lowerBound(3, (a, b) => a - b)).toEqual({ index: 1, value: 3 });

        const rbst4 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [5, 3, 3, 1],
        );
        rbst4.reverse(0, 4);
        expect(rbst4.upperBound(3, (a, b) => a - b)).toEqual({ index: 3, value: 5 });

        const rbst5 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [5, 4, 3, 2, 1],
        );
        rbst5.reverse(0, 5);
        expect(rbst5.maxRight(0, (s) => s <= 6)).toBe(3);
        expect(rbst5.minLeft(5, (s) => s <= 9)).toBe(3);

        const rbst6 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [5, 4, 3, 2, 1],
        );
        rbst6.reverse(0, 5);
        expect(rbst6.toArray()).toEqual([1, 2, 3, 4, 5]);

        const rbst7 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [5, 4, 3, 2, 1],
        );
        rbst7.reverse(0, 5);
        expect([...rbst7]).toEqual([1, 2, 3, 4, 5]);
    });

    it("同じ区間を2回reverseすると元の順序に戻る", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        rbst.reverse(1, 4);
        rbst.reverse(1, 4);
        expect(rbst.toArray()).toEqual([1, 2, 3, 4, 5]);
    });

    it("部分的に重なる区間への連続reverseとapplyの組み合わせが正しい", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        // [11, 12, 13, 14, 5]
        rbst.apply(0, 4, 10);
        // [11, 5, 14, 13, 12]
        rbst.reverse(1, 5);
        // [11, 5, 17, 16, 15]
        rbst.apply(2, 5, 3);

        expect(rbst.toArray()).toEqual([11, 5, 17, 16, 15]);
        expect(rbst.at(2)).toBe(17);
        expect(rbst.query(1, 4)).toBe(38);
        expect(rbst.queryAll()).toBe(64);
    });

    it("未伝搬のlazyとrevがある状態でset(k, val)を呼んでも子孫が壊れずprodが再計算される", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5, 6],
        );
        rbst.apply(0, 6, 10); // [11, 12, 13, 14, 15, 16]
        rbst.reverse(0, 6); // [16, 15, 14, 13, 12, 11]
        rbst.set(2, 100); // [16, 15, 100, 13, 12, 11]

        expect(rbst.toArray()).toEqual([16, 15, 100, 13, 12, 11]);
        expect(rbst.query(0, 3)).toBe(131);
        expect(rbst.query(3, 6)).toBe(36);
        expect(rbst.queryAll()).toBe(167);
    });

    it("rotate(l, m, r)の境界ケース(m===l, m===r, l===r)と通常ケースが正しい", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        rbst.rotate(1, 1, 4);
        expect(rbst.toArray()).toEqual([1, 2, 3, 4, 5]);
        rbst.rotate(1, 4, 4);
        expect(rbst.toArray()).toEqual([1, 2, 3, 4, 5]);
        rbst.rotate(2, 2, 2);
        expect(rbst.toArray()).toEqual([1, 2, 3, 4, 5]);

        rbst.rotate(0, 2, 5);
        expect(rbst.toArray()).toEqual([3, 4, 5, 1, 2]);
        expect(rbst.query(1, 4)).toBe(10);
        expect(rbst.at(3)).toBe(1);
    });

    it("split(0)とsplit(size)の境界分割が正しい", () => {
        const rbst1 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3],
        );
        const right1 = rbst1.split(0);
        expect(rbst1.size).toBe(0);
        expect(rbst1.toArray()).toEqual([]);
        expect(right1.toArray()).toEqual([1, 2, 3]);

        const right2 = right1.split(3);
        expect(right1.toArray()).toEqual([1, 2, 3]);
        expect(right2.size).toBe(0);
        expect(right2.toArray()).toEqual([]);
    });

    it("merge・insertTree後にotherが空になり、空になったotherへの操作が結合先に影響しない", () => {
        const main = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2],
        );
        const other1 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [3, 4],
        );
        main.merge(other1);
        expect(other1.size).toBe(0);
        expect(other1.toArray()).toEqual([]);

        other1.insert(0, 999);
        other1.apply(0, 1, 100);
        expect(other1.toArray()).toEqual([1099]);
        expect(main.toArray()).toEqual([1, 2, 3, 4]);

        const other2 = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [5, 6],
        );
        main.insertTree(2, other2);
        expect(other2.size).toBe(0);
        expect(other2.toArray()).toEqual([]);

        other2.insert(0, 777);
        expect(main.toArray()).toEqual([1, 2, 5, 6, 3, 4]);
    });

    it("insertTreeの先頭挿入(0)・末尾挿入(size)・空の木とのmerge/insertTreeが正しい", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [3, 4],
        );
        const head = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2],
        );
        const tail = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [5, 6],
        );
        const empty = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
        );

        rbst.insertTree(0, head);
        rbst.insertTree(rbst.size, tail);
        rbst.merge(empty);
        rbst.insertTree(2, empty);
        expect(rbst.toArray()).toEqual([1, 2, 3, 4, 5, 6]);
    });

    it("maxRightの境界ケースと探索後の不変性", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [2, 4, 6, 8],
        );
        expect(rbst.maxRight(4, (s) => s <= 10)).toBe(4);
        expect(rbst.maxRight(1, (s) => s <= 3)).toBe(1);
        expect(rbst.maxRight(0, (s) => s <= 100)).toBe(4);
        expect(rbst.size).toBe(4);
        expect(rbst.toArray()).toEqual([2, 4, 6, 8]);
        expect(rbst.queryAll()).toBe(20);
    });

    it("minLeftの境界ケースと探索後の不変性", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [2, 4, 6, 8],
        );
        expect(rbst.minLeft(0, (s) => s <= 10)).toBe(0);
        expect(rbst.minLeft(3, (s) => s <= 5)).toBe(3);
        expect(rbst.minLeft(4, (s) => s <= 100)).toBe(0);
        expect(rbst.size).toBe(4);
        expect(rbst.toArray()).toEqual([2, 4, 6, 8]);
        expect(rbst.queryAll()).toBe(20);
    });

    it("lowerBound, upperBoundの重複要素・境界値・未伝搬タグありでの探索が正しい", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 3, 3, 3, 5],
        );
        const cmp = (a: number, b: number) => a - b;

        expect(rbst.lowerBound(3, cmp)).toEqual({ index: 1, value: 3 });
        expect(rbst.upperBound(3, cmp)).toEqual({ index: 4, value: 5 });
        expect(rbst.lowerBound(0, cmp)).toEqual({ index: 0, value: 1 });
        expect(rbst.upperBound(0, cmp)).toEqual({ index: 0, value: 1 });
        expect(rbst.lowerBound(5, cmp)).toEqual({ index: 4, value: 5 });
        expect(rbst.upperBound(5, cmp)).toBeUndefined();
        expect(rbst.lowerBound(6, cmp)).toBeUndefined();
        expect(rbst.upperBound(6, cmp)).toBeUndefined();

        // 全体加算と2回反転による未伝搬タグがある状態
        rbst.apply(0, 5, 10); // [11, 13, 13, 13, 15]
        rbst.reverse(0, 5);
        rbst.reverse(0, 5);
        expect(rbst.lowerBound(13, cmp)).toEqual({ index: 1, value: 13 });
        expect(rbst.upperBound(13, cmp)).toEqual({ index: 4, value: 15 });
    });

    it("区間加算+区間和でmappingのlen引数(1と部分木サイズ)が正しく機能する", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
            [1, 2, 3, 4, 5],
        );
        rbst.apply(0, 5, 10);
        expect(rbst.queryAll()).toBe(65);
        expect(rbst.at(2)).toBe(13);
        rbst.applyAt(2, 5);
        expect(rbst.at(2)).toBe(18);
        expect(rbst.query(1, 4)).toBe(44);
    });

    it("区間アフィン変換(ax+b mod 998244353)+区間和でオブジェクト型Fと非可換合成が正しく機能する", () => {
        const MOD = 998244353n;
        type Affine = { a: number; b: number } | null;

        const rbst = new LazyReversibleRBST<number, Affine>(
            0,
            (a, b) => (a + b) % 998244353,
            (s, f, len) => {
                if (f === null) return s;
                const res = (BigInt(f.a) * BigInt(s) + BigInt(f.b) * BigInt(len)) % MOD;
                return Number(res);
            },
            null,
            (newF, oldF) => {
                if (newF === null) return oldF;
                if (oldF === null) return newF;
                const a = (BigInt(newF.a) * BigInt(oldF.a)) % MOD;
                const b = (BigInt(newF.a) * BigInt(oldF.b) + BigInt(newF.b)) % MOD;
                return { a: Number(a), b: Number(b) };
            },
            [1, 2, 3, 4, 5],
        );

        // 先に 2x + 3、次に 5x + 7 => 5(2x + 3) + 7 = 10x + 22
        rbst.apply(0, 4, { a: 2, b: 3 });
        rbst.reverse(1, 5); // [5, 11, 9, 7, 5] (apply前[1,2,3,4,5] -> [5,7,9,11,5] -> reverse(1,5) -> [5,5,11,9,7])
        rbst.apply(1, 4, { a: 5, b: 7 });
        // index 0: 5
        // index 1: 5*5 + 7 = 32
        // index 2: 5*11 + 7 = 62 (x=4に対して 10*4+22 = 62)
        // index 3: 5*9 + 7 = 52 (x=3に対して 10*3+22 = 52)
        // index 4: 7 (x=2に対して 2*2+3 = 7)
        expect(rbst.toArray()).toEqual([5, 32, 62, 52, 7]);
        expect(rbst.query(1, 4)).toBe(32 + 62 + 52);
        expect(rbst.queryAll()).toBe(5 + 32 + 62 + 52 + 7);
    });

    it("区間上書き+区間最小値で0への上書きがid=nullと混同されない", () => {
        const rbst = new LazyReversibleRBST<number, number | null>(
            Number.POSITIVE_INFINITY,
            (a, b) => Math.min(a, b),
            (s, f) => (f === null ? s : f),
            null,
            (newF, oldF) => (newF === null ? oldF : newF),
            [5, 8, 3, 9, 4],
        );

        rbst.apply(1, 4, 0);
        expect(rbst.toArray()).toEqual([5, 0, 0, 0, 4]);
        expect(rbst.query(0, 5)).toBe(0);

        rbst.apply(1, 3, 7);
        expect(rbst.toArray()).toEqual([5, 7, 7, 0, 4]);
        expect(rbst.query(1, 3)).toBe(7);
        expect(rbst.query(1, 4)).toBe(0);
    });
});

describe("LazyReversibleRBST - Random Tests", () => {
    it("全操作について、ECMAScript標準のArrayと比較して一致確認", () => {
        const rbst = new LazyReversibleRBST(
            0,
            (a, b) => a + b,
            (s, f, len) => s + f * len,
            0,
            (newF, oldF) => newF + oldF,
        );
        const arr: number[] = [];

        const randInt = (max: number) => Math.floor(Math.random() * max);

        for (let step = 0; step < 2000; step++) {
            const n = arr.length;
            // サイズが小さいときは追加系を多めにして空・満杯の偏りを防ぐ
            const op =
                n === 0 ? (Math.random() < 0.7 ? 0 : 12) : n > 120 ? (Math.random() < 0.5 ? 1 : 10) : randInt(15);

            switch (op) {
                case 0: {
                    // insert
                    const k = randInt(n + 1);
                    const val = randInt(101);
                    rbst.insert(k, val);
                    arr.splice(k, 0, val);
                    break;
                }
                case 1: {
                    // delete
                    const k = randInt(n);
                    rbst.delete(k);
                    arr.splice(k, 1);
                    break;
                }
                case 2: {
                    // at (正負インデックス)
                    const k = Math.random() < 0.5 ? randInt(n + 2) : -randInt(n + 2) - 1;
                    expect(rbst.at(k)).toBe(arr.at(k));
                    break;
                }
                case 3: {
                    // set
                    const k = randInt(n);
                    const val = randInt(101);
                    rbst.set(k, val);
                    arr[k] = val;
                    break;
                }
                case 4: {
                    // query
                    let l = randInt(n + 1);
                    let r = randInt(n + 1);
                    if (l > r) [l, r] = [r, l];
                    let expected = 0;
                    for (let i = l; i < r; i++) expected += arr[i];
                    expect(rbst.query(l, r)).toBe(expected);
                    break;
                }
                case 5: {
                    // queryAll
                    const expected = arr.reduce((a, b) => a + b, 0);
                    expect(rbst.queryAll()).toBe(expected);
                    break;
                }
                case 6: {
                    // apply
                    let l = randInt(n + 1);
                    let r = randInt(n + 1);
                    if (l > r) [l, r] = [r, l];
                    const delta = randInt(51);
                    rbst.apply(l, r, delta);
                    for (let i = l; i < r; i++) arr[i] += delta;
                    break;
                }
                case 7: {
                    // applyAt
                    const k = randInt(n);
                    const delta = randInt(51);
                    rbst.applyAt(k, delta);
                    arr[k] += delta;
                    break;
                }
                case 8: {
                    // reverse
                    let l = randInt(n + 1);
                    let r = randInt(n + 1);
                    if (l > r) [l, r] = [r, l];
                    rbst.reverse(l, r);
                    let i = l;
                    let j = r - 1;
                    while (i < j) {
                        const tmp = arr[i];
                        arr[i] = arr[j];
                        arr[j] = tmp;
                        i++;
                        j--;
                    }
                    break;
                }
                case 9: {
                    // rotate
                    const pts = [randInt(n + 1), randInt(n + 1), randInt(n + 1)].sort((a, b) => a - b);
                    const [l, m, r] = pts;
                    rbst.rotate(l, m, r);
                    const rotated = [...arr.slice(m, r), ...arr.slice(l, m)];
                    arr.splice(l, r - l, ...rotated);
                    break;
                }
                case 10: {
                    // deleteRange
                    let l = randInt(n + 1);
                    let r = randInt(n + 1);
                    if (l > r) [l, r] = [r, l];
                    rbst.deleteRange(l, r);
                    arr.splice(l, r - l);
                    break;
                }
                case 11: {
                    // split + merge
                    const k = randInt(n + 1);
                    const right = rbst.split(k);
                    expect(rbst.size).toBe(k);
                    expect(right.size).toBe(n - k);
                    rbst.merge(right);
                    expect(right.size).toBe(0);
                    break;
                }
                case 12: {
                    // insertTree
                    const k = randInt(n + 1);
                    const len = randInt(6);
                    const extra = Array.from({ length: len }, () => randInt(101));
                    const other = new LazyReversibleRBST(
                        0,
                        (a, b) => a + b,
                        (s, f, size) => s + f * size,
                        0,
                        (newF, oldF) => newF + oldF,
                        extra,
                    );
                    rbst.insertTree(k, other);
                    expect(other.size).toBe(0);
                    arr.splice(k, 0, ...extra);
                    break;
                }
                case 13: {
                    // maxRight (非負整数なので単調性あり)
                    const l = randInt(n + 1);
                    const limit = randInt(300);
                    let sum = 0;
                    let expectedR = l;
                    while (expectedR < n && sum + arr[expectedR] <= limit) {
                        sum += arr[expectedR];
                        expectedR++;
                    }
                    expect(rbst.maxRight(l, (s) => s <= limit)).toBe(expectedR);
                    break;
                }
                case 14: {
                    // minLeft (非負整数なので単調性あり)
                    const r = randInt(n + 1);
                    const limit = randInt(300);
                    let sum = 0;
                    let expectedL = r;
                    while (expectedL > 0 && sum + arr[expectedL - 1] <= limit) {
                        expectedL--;
                        sum += arr[expectedL];
                    }
                    expect(rbst.minLeft(r, (s) => s <= limit)).toBe(expectedL);
                    break;
                }
            }

            expect(rbst.size).toBe(arr.length);
            expect(rbst.queryAll()).toBe(arr.reduce((a, b) => a + b, 0));

            if (step % 25 === 0) {
                expect(rbst.toArray()).toEqual(arr);
                expect([...rbst]).toEqual(arr);
            }
        }

        expect(rbst.toArray()).toEqual(arr);
        expect([...rbst]).toEqual(arr);
    });
});
