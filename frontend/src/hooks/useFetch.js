import { useCallback, useEffect, useRef, useState } from 'react';

/** useFetch(() => publicApi.projects(params), [deps]) -> { data, meta, loading, error, reload } */
export default function useFetch(fn, deps = []) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null });
  const fnRef = useRef(fn); fnRef.current = fn;
  const run = useCallback(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fnRef.current()
      .then((r) => live && setState({ data: r.data, meta: r.meta || null, loading: false, error: null }))
      .catch((e) => live && setState({ data: null, meta: null, loading: false, error: e.apiMessage || 'Failed to load' }));
    return () => { live = false; };
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(run, deps);
  return { ...state, reload: run };
}
