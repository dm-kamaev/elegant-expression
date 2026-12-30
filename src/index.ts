type GetResult<ResultFinally, ResultTry, ResultCatch> =
  // We wrapping  data  callback try/catch/finally into tuple for disable distribution when GetResult<void, string, never>:
  /**
   * Details: The behavior you are seeing is caused by distribution. K is a naked generic type on the left side of a conditional. Therefore the compiler is trying to distribute the union in K over the conditional.
   * If K is never, this union is empty and there is "nothing" to distribute over.
   * Therefore, the whole type returns never.
   * You can imagine this being similar to an empty for-loop which never starts iterating leading to no result.
   * */
  | Exclude<ResultFinally, undefined | void>
  | ([undefined] extends [ResultFinally]
      ? [ResultCatch] extends [never]
        ? ResultTry
        : ResultTry | ResultCatch
      : never);

type ThenableResult<Result> = PromiseLike<Result> & {
  result(): Promise<Result>;
};

function makeThenable<Result>(run: () => Promise<Result>): ThenableResult<Result> {
  let promise: Promise<Result> | undefined;
  const result = () => (promise ??= run());
  return {
    then: (onFulfilled?: ((value: Result) => any) | null, onRejected?: ((reason: any) => any) | null) =>
      result().then(onFulfilled, onRejected),
    result,
  } as ThenableResult<Result>;
}

async function execTryCatchFinally<
  fnTry extends () => any,
  fnCatch extends (error: Error) => any,
  fnFinally extends () => any,
>(try_: fnTry, catch_?: fnCatch, finally_?: fnFinally) {
  if (!try_ || (!catch_ && !finally_)) {
    throw new Error('Invalid parameters');
  }
  const toError = (err: unknown) => (err instanceof Error ? err : new Error(`${err}`, { cause: err }));
  let result: any;
  let error: Error | undefined;
  try {
    result = await try_();
  } catch (err) {
    error = toError(err);
    if (catch_) {
      try {
        result = await catch_(error);
        error = undefined;
      } catch (err2) {
        error = toError(err2);
      }
    }
  }
  const final = finally_ ? await finally_() : undefined;
  if (error) {
    throw error;
  }
  return final !== undefined ? final : result;
}

function try_<FnTry extends () => any>(_try: FnTry) {
  return {
    catch: function <FnCatch extends (error: Error) => any>(_catch: FnCatch) {
      const catchResult = makeThenable(() => execTryCatchFinally(_try, _catch)) as ThenableResult<
        GetResult<void, Awaited<ReturnType<FnTry>>, Awaited<ReturnType<FnCatch>>>
      >;
      return Object.assign(catchResult, {
        finally: function <FnFinally extends () => any>(finally_: FnFinally) {
          return makeThenable(() => execTryCatchFinally(_try, _catch, finally_)) as ThenableResult<
            GetResult<Awaited<ReturnType<FnFinally>>, Awaited<ReturnType<FnTry>>, Awaited<ReturnType<FnCatch>>>
          >;
        },
      });
    },
    finally: function <FnFinally extends () => any>(_finally: FnFinally) {
      return makeThenable(() => execTryCatchFinally(_try, undefined, _finally)) as ThenableResult<
        GetResult<Awaited<ReturnType<FnFinally>>, Awaited<ReturnType<FnTry>>, never>
      >;
    },
  };
}

const expression = {
  try: try_,
};

export default expression;
