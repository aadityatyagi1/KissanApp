import CrudPage from "../components/CrudPage";
import { inr, fmtDate, fileUrl } from "../lib/format";
const CATS = ["Seeds", "Fertilizers", "Pesticides", "Irrigation", "Labour", "Machinery", "Tractor rental", "Fuel", "Transportation", "Storage", "Equipment", "Other"].map((x) => ({ value: x, label: x }));
const PAY = ["cash", "upi", "bank", "credit", "other"].map((x) => ({ value: x, label: x }));
const cropLabel = (c) => `${c.name} (${c.season} ${c.year || ""})`;
export default function Expenses() {
  return <CrudPage title="Farming Expenses" endpoint="/expenses"
    hint="Farming costs only. Household and medical costs go in the Household page so your crop profit stays accurate."
    upload={{ field: "receipt", label: "Receipt photo (optional)", url: (id) => `/expenses/${id}/receipt` }}
    filters={[{ name: "category", label: "Category", type: "select", options: CATS }, { name: "crop", label: "Crop", type: "select", optionsFrom: "/crops", optionLabel: cropLabel }, { name: "field", label: "Field", type: "select", optionsFrom: "/fields" }, { name: "from", label: "From", type: "date" }, { name: "to", label: "To", type: "date" }]}
    columns={[{ label: "Date", render: (r) => fmtDate(r.date) }, { label: "Category", key: "category" }, { label: "Crop", render: (r) => r.crop?.name || "General" }, { label: "Field", render: (r) => r.field?.name || "-" }, { label: "Amount", render: (r) => inr(r.amount) }, { label: "Receipt", render: (r) => (r.receiptUrl ? <a className="text-leaf-700 underline" href={fileUrl(r.receiptUrl)} target="_blank" rel="noreferrer">View</a> : "-") }]}
    fields={[{ name: "amount", label: "Amount (Rs)", type: "number", required: true }, { name: "date", label: "Date", type: "date", required: true, default: "today" }, { name: "category", label: "Category", type: "select", options: CATS, required: true },
      { name: "crop", label: "Crop", type: "select", optionsFrom: "/crops", optionLabel: cropLabel }, { name: "field", label: "Field", type: "select", optionsFrom: "/fields" }, { name: "paymentMethod", label: "Payment method", type: "select", options: PAY },
      { name: "description", label: "Description" }, { name: "notes", label: "Notes", type: "textarea" }]} />;
}