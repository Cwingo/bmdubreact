import { useEffect, useState } from "react";

export default function useResource(load) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ status: "loading", data: null });
  useEffect(() => {
    const ctrl = new AbortController();
    setState({ status: "loading", data: null });
    load(ctrl.signal)
      .then((data) => {
        if (!ctrl.signal.aborted) setState({ status: "ready", data });
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setState({ status: "error", data: null });
      });
    return () => ctrl.abort();
  }, [load, revision]);
  return { ...state, retry: () => setRevision((n) => n + 1) };
}
