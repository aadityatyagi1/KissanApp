import { useCallback, useEffect, useState } from "react";
import api, { errMsg } from "../api/axios";

// GET helper: returns { data, meta (full response body), loading, error, reload }
export default function useFetch(url, params) {
  const [s, set] = useState({ data: null, meta: null, loading: true, error: "" });
  const key = JSON.stringify(params || {});
  const load = useCallback(async () => {
    if (!url) return;
    set((x) => ({ ...x, loading: true, error: "" }));
    try { const r = await api.get(url, { params }); set({ data: r.data.data, meta: r.data, loading: false, error: "" }); }
    catch (e) { set((x) => ({ ...x, loading: false, error: errMsg(e) })); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, key]);
  useEffect(() => { load(); }, [load]);
  return { ...s, reload: load };
}