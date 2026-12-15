---
name: write-tsdoc
description: Write or update JSDoc (TSDoc) for classes and methods.
---

Every public API in this library must be documented using JSDoc.
By writing proper JSDoc, high-quality documentation pages are automatically generated on JSR, the platform where this library is published.

## Prerequisite Knowledges

- JSR’s implementation for interpreting JSDoc tags is shared with Deno Docs and align with sensible standards and features provided by widely used tools and ecosystems in the same feature-space, like TSDoc and TypeDoc.
    - For any free-form text places, ie the main description of a JSDoc comment, the description of a parameter, etc. accept markdown.
    - For details regarding the list of available tags, please check the following page: `https://docs.deno.com/runtime/reference/cli/doc/#supported-jsdoc-features-and-tags`

## Standard Document Structure

You should write JSDoc for public APIs (classes, methods, etc.) following, more or less, the order below.
Not all items are necessarily mandatory.

````ts
/**
 * <description>
 *
 * @summary - <summary>
 * @since - Introduced in vX.Y.Z
 * @deprecated - Since vX.Y.Z, Use {@link hoge} Instead.
 *
 * @remarks
 * - 時間計算量
 *     - <time_complexity>
 * - 注意点
 *     - <remarks>
 *
 * @example hogefuga
 * ```ts
 * ...
 * ```
 *
 * @template T - blahblah
 * @params paramName - blahblah
 * @returns - blahblah
 * @yields - blahblah
 * @throws {Error} - blahblah
 */
````

- `<description>`: Write a description of it in Japanese.
    - There is no need to include detailed remarks here.
- `<summary>`: Write a concise explanation of it in Plain, Global English.
    - Short, simple, and culture-independent single sentences ― such as "Create `Hoge` instance" or "Remove the first element and return the removed element" ― are preferred.
- `@since`: Indicate the version in which it was added, using the format `Introduced in vX.Y.Z`.
- `@deprecated`: Specify the version in which it was deprecated and the alternative, using the format `Since vX.Y.Z, Use {@link hoge} Instead.`
- `<time_complexity>`: Write the time complexity for a single execution of this operation in a bulleted list.
    - The rules for how to format this are provided later.
    - This is not required within the class's JSDoc.
- `<remarks>`: Write additional detailed information regarding this in a bulleted list.
- `@example`: Write an example of its use. You may provide more than one.
- `@template`: Write a brief explanation of this type parameter in Japanese.
    - Include this only for entities that have type parameters.
- `@params`: Write a brief explanation of this parameter in Japanese.
    - Include this only for entities that have parameters.
- `@returns`: Write a concise explanation of the return value in Japanese.
    - Include this only for entities that have a return value.
- `@yields`: Write a concise explanation of the yield value in Japanese.
    - Include this only for entities that have a yield value.
- `@throws`: Write a concise explanation of the conditions under which an exception (error) occurs in Japanese.
    - Include this only for entities that may throw some non-standard errors.

## Rules for Describing Time Complexity

Time complexity must be described accurately and clearly.
Additionally, since mathematical notation cannot be used, the content must be written in plain text in a way that ensures good readability.

In the `<time_complexity>` section, you must write it according to the following:

- Specify which of the following is it: worst, a⁢m⁢o⁢r⁢t⁢i⁢z⁢e⁢d, expected, or a⁢v⁢e⁢r⁢a⁢g⁡e.
- Use O() notation. Ensure proper use of spaces and parentheses to avoid misinterpretation.
    - ex. `O(N^2)`, `O(N log log N)`, `O(√(N+M))`, `O(max(|V|, |E|))`
- Follow this with a brief explanation of the variables in Japanese.

When referring to time complexity in other sections, follow one of the guidelines below:

- Include spaces before and after O() notation.
- Use terms such as "linear time" instead O() notation.

The correspondence between O() and terms is shown below.

- **定数時間** (Constant time): `O(1)`
- **対数時間** (Logarithmic time): `O(log N)`
- **線形時間** (Linear time): `O(N)`
- **線形対数時間** (Linearithmic time): `O(N log N)`
    - a.k.a. **準線形時間**
- **劣線形時間** (Sublinear time): `o(N)`
    - e.g. `O(√N)`, `O(log N)`
- **劣二次時間** (Subquadratic time): `o(N^2)`
    - e.g. `O(N √N)`, `O(N log N)`

---

## Tips

- Scope of application of the rules
    - These rules apply only to JSDoc that describes public APIs. They do not apply to JSDoc for non-public methods or similar elements.
