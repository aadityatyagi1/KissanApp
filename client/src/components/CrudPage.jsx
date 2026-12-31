// One reusable page for crops, expenses, income and household. Configure it with columns + fields.
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Plus, Pencil, Trash2 } from "lucide-react";
import api, { errMsg } from "../api/axios";
import useFetch from "../hooks/useFetch";
import { cleanBody, toInputDate } from "../lib/format";
import { Loader, ErrorBox, EmptyState, Modal } from "./ui";

const cls = "w-full border rounded p-2";

export default function CrudPage({ title, endpoint, columns, fields, filters = [], upload, preview, hint }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [fv, setFv] = useState({});
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [opts, setOpts] = useState({});
  const [file, setFile] = useState(null);

  const params = useMemo(() => ({ page, limit: 10, search: search || undefined, ...cleanBody(fv) }), [page, search, fv]);
  const { data: items, meta, loading, error: loadError, reload } = useFetch(endpoint, params);
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm();

  // load dropdown lists (fields, crops) once
  useEffect(() => {
    const urls = [...new Set([...fields, ...filters].map((f) => f.optionsFrom).filter(Boolean))];
    urls.forEach((u) => api.get(u, { params: { limit: 100 } }).then((r) => setOpts((o) => ({ ...o, [u]: r.data.data }))).catch(() => {}));
  }, []); // eslint-disable-line

  const optionsOf = (f) => f.options || (opts[f.optionsFrom] || []).map((o) => ({ value: o._id, label: f.optionLabel ? f.optionLabel(o) : o.name }));

  const openForm = (item = null) => {
    const v = {};
    fields.forEach((f) => {
      let x = item ? item[f.name] : f.default ?? "";
      if (x && typeof x === "object" && x._id) x = x._id;
      if (f.type === "date") x = item ? toInputDate(x) : f.default === "today" ? toInputDate(new Date()) : "";
      v[f.name] = x ?? "";
    });
    reset(v); setFile(null); setError(""); setEditing(item || {});
  };

  const onSubmit = async (values) => {
    try {
      setError("");
      const body = cleanBody(values);
      const res = editing._id ? await api.put(`${endpoint}/${editing._id}`, body) : await api.post(endpoint, body);
      if (upload && file) {
        const fd = new FormData(); fd.append(upload.field, file);
        await api.post(upload.url(res.data.data._id), fd);
      }
      setEditing(null); reload();
    } catch (e) { setError(errMsg(e)); }
  };

  const remove = async (row) => {
    if (!window.confirm("Delete this record?")) return;
    try { await api.delete(`${endpoint}/${row._id}`); reload(); } catch (e) { setError(errMsg(e)); }
  };

  // a plain function, NOT a component: a component defined here would remount (and lose focus) on every keystroke
  const renderInput = (f) => {
    const rules = { required: f.required ? `${f.label} is required` : false };
    if (f.type === "select") return <select id={f.name} className={cls} {...register(f.name, rules)}><option value="">{f.required ? "Select..." : "- none -"}</option>{optionsOf(f).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
    if (f.type === "textarea") return <textarea id={f.name} rows={2} className={cls} {...register(f.name)} />;
    return <input id={f.name} type={f.type || "text"} step={f.type === "number" ? "any" : undefined} min={f.type === "number" ? 0 : undefined} className={cls} {...register(f.name, rules)} />;
  };

  const rows = items || [];
  return (
    <div>
      <div className="flex flex-wrap gap-2 justify-between items-center mb-3">
        <h2 className="text-xl font-bold">{title}</h2>
        <button onClick={() => openForm()} className="bg-leaf-600 hover:bg-leaf-700 text-white px-3 py-2 rounded flex items-center gap-1"><Plus size={16} /> Add</button>
      </div>
      {hint && <p className="text-sm text-gray-600 mb-3 bg-leaf-50 p-2 rounded">{hint}</p>}

      <div className="flex flex-wrap gap-2 mb-3">
        <input placeholder="Search..." aria-label="Search" className="border rounded p-2" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        {filters.map((f) => (
          f.type === "date"
            ? <input key={f.name} type="date" aria-label={f.label} title={f.label} className="border rounded p-2" onChange={(e) => { setFv((p) => ({ ...p, [f.name]: e.target.value })); setPage(1); }} />
            : <select key={f.name} aria-label={f.label} className="border rounded p-2" onChange={(e) => { setFv((p) => ({ ...p, [f.name]: e.target.value })); setPage(1); }}>
                <option value="">{f.label}: all</option>{optionsOf(f).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
        ))}
      </div>

      <ErrorBox message={error || loadError} />
      {loading ? <Loader /> : rows.length === 0 ? <EmptyState title={`No ${title.toLowerCase()} yet`} hint="Press Add to create your first record." /> : (
        <div className="overflow-x-auto bg-white rounded-xl shadow">
          <table className="w-full text-sm">
            <thead className="bg-leaf-50 text-left"><tr>{columns.map((c) => <th key={c.label} className="p-3 whitespace-nowrap">{c.label}</th>)}<th className="p-3 text-right">Actions</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r._id} className="border-t">
                {columns.map((c) => <td key={c.label} className="p-3 whitespace-nowrap">{c.render ? c.render(r) : r[c.key] ?? "-"}</td>)}
                <td className="p-3 text-right space-x-3 whitespace-nowrap">
                  <button onClick={() => openForm(r)} aria-label="Edit"><Pencil size={16} /></button>
                  <button onClick={() => remove(r)} aria-label="Delete" className="text-red-600"><Trash2 size={16} /></button>
                </td>
              </tr>))}
            </tbody>
          </table>
        </div>
      )}
      {meta?.pagination?.pages > 1 && (
        <div className="flex gap-3 items-center justify-center mt-3 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1 border rounded disabled:opacity-40">Previous</button>
          <span>Page {page} of {meta.pagination.pages}</span>
          <button disabled={page >= meta.pagination.pages} onClick={() => setPage(page + 1)} className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? `Edit ${title}` : `Add ${title}`}>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2"><ErrorBox message={error} /></div>
          {fields.map((f) => (
            <div key={f.name} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
              <label htmlFor={f.name} className="block text-sm font-medium">{f.label}{f.required && " *"}</label>
              {renderInput(f)}
              {errors[f.name] && <p className="text-red-600 text-xs">{errors[f.name].message}</p>}
            </div>
          ))}
          {preview && <p className="sm:col-span-2 bg-leaf-50 p-2 rounded text-sm font-medium">{preview(watch())}</p>}
          {upload && <div className="sm:col-span-2"><label className="block text-sm font-medium">{upload.label}</label><input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} /></div>}
          <button disabled={isSubmitting} className="sm:col-span-2 bg-leaf-600 text-white p-2 rounded disabled:opacity-50">{isSubmitting ? "Saving..." : "Save"}</button>
        </form>
      </Modal>
    </div>
  );
}