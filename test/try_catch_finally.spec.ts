import exp from '../src/index';

describe('[try/catch/finally]', () => {
  it('try/catch: block try', async () => {
    const result = await exp
      .try(async () => {
        return 1;
      })
      .catch(async (err) => {
        return err.name;
      });

    expect(result).toBe(1);
  });

  it('try/catch: block catch ', async () => {
    const result = await exp
      .try(async () => {
        if (Date.now() > 1) {
          throw new Error('STOP');
        }
        return 1;
      })
      .catch(async (err) => {
        return err.name;
      });

    expect(result).toBe('Error');
  });

  it('try/finally: block finally', async () => {
    const result = await exp
      .try(async () => {
        return 1;
      })
      // eslint-disable-next-line promise/no-return-in-finally
      .finally(() => {
        return 'finally';
      });

    expect(result.toUpperCase()).toBe('FINALLY');
  });

  it('try/finally: block try', async () => {
    const result = await exp
      .try(async () => {
        return 1;
      })
      .finally(async () => {});

    expect(result.toFixed()).toBe('1');
  });

  it('try/catch/finally: block try', async () => {
    const result = await exp
      .try(async () => {
        return 1;
      })
      .catch(async (err) => {
        return err.name;
      })
      .finally(async () => {});

    expect(result).toBe(1);
  });

  it('try/catch/finally: block catch', async () => {
    const result = await exp
      .try(async () => {
        if (Date.now() > 1) {
          throw new Error('STOP');
        }
        return 1;
      })
      .catch((err) => {
        return err.name;
      })
      .finally(() => {});

    expect(result).toBe('Error');
  });

  it('try/catch/finally: block finally', async () => {
    const result = await exp
      .try(async () => {
        return 1;
      })
      .catch(async (err) => {
        return err.name;
      })
      // eslint-disable-next-line promise/no-return-in-finally
      .finally(async () => {
        return true;
      });

    expect(result).toBe(true);
  });

  it('try/catch/finally: rethrow', async () => {
    expect.assertions(1);
    try {
      const result = await exp
        .try(async () => {
          if (Date.now() > 1) {
            throw new Error('STOP');
          }
          return 1;
        })
        .catch((err) => {
          throw new Error(`Rethrow ${err.name}`);
        })
        .finally(() => {});
      console.log(result);
    } catch (error) {
      expect((error as unknown as Error).message).toBe('Rethrow Error');
    }
  });

  it('try/catch/finally: finally return does not swallow error', async () => {
    expect.assertions(1);
    try {
      const result = await exp
        .try(async () => {
          if (Date.now() > 1) {
            throw new Error('STOP');
          }
          return 1;
        })
        .catch((err) => {
          throw new Error(`Rethrow ${err.name}`);
        })
        // eslint-disable-next-line promise/no-return-in-finally
        .finally(() => {
          return 42;
        });
      console.log(result);
    } catch (error) {
      expect((error as unknown as Error).message).toBe('Rethrow Error');
    }
  });

  it('try/finally: finally return does not swallow error', async () => {
    expect.assertions(1);
    try {
      const result = await exp
        .try(async () => {
          if (Date.now() > 1) {
            throw new Error('STOP');
          }
          return 1;
        })
        // eslint-disable-next-line promise/no-return-in-finally
        .finally(() => {
          return 42;
        });
      console.log(result);
    } catch (error) {
      expect((error as unknown as Error).message).toBe('STOP');
    }
  });

  it('try/catch: wrap incorrect error', async () => {
    expect.assertions(2);
    const result = await exp
      .try(async () => {
        if (Date.now() > 1) {
          // eslint-disable-next-line no-throw-literal
          throw 'Stop';
        }
        return 1;
      })
      .catch((err) => {
        expect(err).toBeInstanceOf(Error);
        return err;
      });
    expect((result as Error).message).toBe('Stop');
  });

  it('try/catch/finally: wrap incorrect error', async () => {
    expect.assertions(1);
    const result = await exp
      .try(async () => {
        if (Date.now() > 1) {
          // eslint-disable-next-line no-throw-literal
          throw 'Stop';
        }
        return 1;
      })
      .catch((err) => {
        return err;
      })
      .finally(() => {});
    expect((result as Error).message).toBe('Stop');
  });

  it('try/finally: finally may return undefined', async () => {
    const result = await exp.try(async () => 'ok').finally((): number | undefined => undefined);
    const typed: number | string = result;
    expect(typed).toBe('ok');
  });

  it('try/catch/finally: catch may return void and finally may return undefined', async () => {
    const result = await exp
      .try(async () => {
        if (Date.now() > 1) {
          throw new Error('STOP');
        }
        return 1;
      })
      .catch((): void => {})
      .finally((): number | undefined => undefined);
    const typed: number | void = result;
    const exact: typeof result = typed;
    expect(exact).toBeUndefined();
  });

  it('try/finally: then without onFulfilled keeps the result', async () => {
    const onRejected = jest.fn();
    const promise = exp.try(async () => 1).finally(() => {});
    const result = await promise.then(undefined, onRejected);
    expect(result).toBe(1);
    expect(onRejected).not.toHaveBeenCalled();
  });

  it('shared thenable runs the expression once', async () => {
    let runs = 0;
    const shared = exp
      .try(async () => {
        runs += 1;
        return 1;
      })
      .catch(() => 2);
    const [first, second] = await Promise.all([shared, shared]);
    expect(runs).toBe(1);
    expect([first, second]).toEqual([1, 1]);
  });

  it('result returns a native Promise', async () => {
    const promise = exp
      .try(async () => 1)
      .catch(() => 2)
      .result();
    expect(promise).toBeInstanceOf(Promise);
    await expect(promise).resolves.toBe(1);
  });
});
