import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { Plus, Pencil, Trash2 } from "lucide-react";
import api, { errMsg } from "../api/axios";
import { Loader, ErrorBox, EmptyState, Modal } from "../components/ui";

export default function Fields() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {...} = edit
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/fields", { params: { search } });
      setItems(res.data.data);
    } catch (e) { setError(errMsg(e)); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const openForm = (field = {}) => {
    reset({ name: "", location: "", size: "", unit: "acre", soilType: "", irrigation: "", ...field });
    setEditing(field);
  };

  const onSubmit = async (d) => {
    try {
      const body = { ...d, size: Number(d.size) };
      if (editing._id) await api.put(`/fields/${editing._id}`, body);
      else await api.post("/fields", body);
      setEditing(null);
      load();
    } catch (e) { setError(errMsg(e)); }
  };

  const remove = async (f) => {
    if (!window.confirm(`Delete field "${f.name}"?`)) return;
    try { await api.delete(`/fields/${f._id}`); load(); }
    catch (e) { setError(errMsg(e)); }
  };

  const input = "w-full border rounded p-2";
  return (
    <div>
      <div className="flex flex-wrap gap-2 justify-between mb-4">
        <h2 className="text-xl font-bold">My Fields</h2>
        <div className="flex gap-2">
          <input placeholder="Search field..." aria-label="Search fields" className="border rounded p-2"
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <button onClick={() => openForm()} className="bg-leaf-600 text-white px-3 rounded flex items-center gap-1">
            <Plus size={16} /> Add field
          </button>
        </div>
      </div>

      <ErrorBox message={error} />
      {loading ? <Loader /> : items.length === 0 ? (
        <EmptyState title="No fields yet" hint="Add your first field to start tracking crops and costs." />
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow">
          <table className="w-full text-sm">
            <thead className="bg-leaf-50 text-left">
              <tr><th className="p-3">Name</th><th>Size</th><th>Soil</th><th>Irrigation</th><th className="text-right pr-3">Actions</th></tr>
            </thead>
            <tbody>
              {items.map((f) => (
                <tr key={f._id} className="border-t">
                  <td className="p-3 font-medium">{f.name}</td>
                  <td>{f.size} {f.unit}</td>
                  <td>{f.soilType || "-"}</td>
                  <td>{f.irrigation || "-"}</td>
                  <td className="text-right pr-3 space-x-3">
                    <button onClick={() => openForm(f)} aria-label="Edit"><Pencil size={16} /></button>
                    <button onClick={() => remove(f)} aria-label="Delete" className="text-red-600"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? "Edit field" : "New field"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div>
            <label htmlFor="name">Field name</label>
            <input id="name" className={input} {...register("name", { required: "Name is required" })} />
            {errors.name && <p className="text-red-600 text-xs">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="size">Size</label>
              <input id="size" type="number" step="0.01" className={input}
                {...register("size", { required: "Size is required", min: { value: 0.01, message: "Must be above 0" } })} />
              {errors.size && <p className="text-red-600 text-xs">{errors.size.message}</p>}
            </div>
            <div>
              <label htmlFor="unit">Unit</label>
              <select id="unit" className={input} {...register("unit")}>
                <option>acre</option><option>hectare</option><option>bigha</option><option>guntha</option>
              </select>
            </div>
          </div>
          <div><label htmlFor="location">Location</label><input id="location" className={input} {...register("location")} /></div>
          <div className="grid grid-cols-2 gap-2">
            <div><label htmlFor="soil">Soil type</label><input id="soil" className={input} {...register("soilType")} /></div>
            <div><label htmlFor="irr">Irrigation</label><input id="irr" className={input} {...register("irrigation")} /></div>
          </div>
          <button disabled={isSubmitting} className="w-full bg-leaf-600 text-white p-2 rounded disabled:opacity-50">Save</button>
        </form>
      </Modal>
    </div>
  );
}