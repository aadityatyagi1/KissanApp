import CrudPage from "../components/CrudPage";
const opt = (a) => a.map((x) => ({ value: x, label: x }));
export default function Crops() {
  return <CrudPage title="Crops" endpoint="/crops"
    filters={[{ name: "field", label: "Field", type: "select", optionsFrom: "/fields" }, { name: "season", label: "Season", type: "select", options: opt(["kharif", "rabi", "zaid"]) }, { name: "status", label: "Status", type: "select", options: opt(["planned", "sown", "growing", "harvested", "sold", "failed"]) }]}
    columns={[{ label: "Crop", key: "name" }, { label: "Field", render: (r) => r.field?.name || "-" }, { label: "Season", render: (r) => `${r.season} ${r.year || ""}` }, { label: "Status", key: "status" }, { label: "Area", render: (r) => (r.area ? `${r.area} ${r.areaUnit}` : "-") }, { label: "Yield", render: (r) => (r.actualYield ? `${r.actualYield} ${r.yieldUnit || ""}` : "-") }]}
    fields={[
      { name: "name", label: "Crop name", required: true }, { name: "field", label: "Field", type: "select", optionsFrom: "/fields", required: true },
      { name: "category", label: "Category", type: "select", options: opt(["cereal", "pulse", "oilseed", "vegetable", "fruit", "cash", "spice", "fodder", "other"]) },
      { name: "season", label: "Season", type: "select", options: opt(["kharif", "rabi", "zaid"]), required: true },
      { name: "year", label: "Year", type: "number", default: new Date().getFullYear() }, { name: "status", label: "Status", type: "select", options: opt(["planned", "sown", "growing", "harvested", "sold", "failed"]) },
      { name: "sowingDate", label: "Sowing date", type: "date" }, { name: "expectedHarvestDate", label: "Expected harvest", type: "date" }, { name: "actualHarvestDate", label: "Actual harvest", type: "date" },
      { name: "area", label: "Area", type: "number" }, { name: "areaUnit", label: "Area unit", type: "select", options: opt(["acre", "hectare", "bigha", "guntha"]) },
      { name: "expectedYield", label: "Expected yield", type: "number" }, { name: "actualYield", label: "Actual yield", type: "number" }, { name: "yieldUnit", label: "Yield unit (e.g. quintal)" },
      { name: "notes", label: "Notes", type: "textarea" }]} />;
}