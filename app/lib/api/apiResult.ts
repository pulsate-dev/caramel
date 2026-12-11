type UpperAlphabetSet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

type StrToUnion<S extends string> = S extends `${infer X}${infer XS}`
  ? X | StrToUnion<XS>
  : never;

type UpperAlphabet = StrToUnion<UpperAlphabetSet>;

/**
 * Check if a string literal type is `SHOUT_CASE` (uppercase alphabets and underscores only).
 */
export type IsShoutCase<S extends string> = S extends `${infer X}${infer XS}`
  ? X extends UpperAlphabet | "_"
    ? IsShoutCase<XS>
    : false
  : S extends ""
    ? true
    : false;

/**
 * The result type that every function calling the Pulsate API under `/app/lib/api/` must return.
 * @see {@link https://github.com/pulsate-dev/caramel/blob/main/doc/api-function-spec.md}
 */
export type ApiResult<T, E extends string> =
  IsShoutCase<E> extends true
    ? { ok: true; data: T } | { ok: false; err: E }
    : never;
