import CrudPage from "../components/CrudPage";
import { inr, fmtDate } from "../lib/format";
const CATS = ["Household", "Healthcare", "Medicines", "Education", "Transportation", "Personal", "Utilities", "Other"].map((x) => ({ value: x, label: x }));
export default function Household() {
  return <CrudPage title="Household Expenses" endpoint="/household"
    hint="Family and personal spending. Kept separate from farming costs, so it never reduces your crop profit."
    filters={[{ name: "category", label: "Category", type: "select", options: CATS }, { name: "from", label: "From", type: "date" }, { name: "to", label: "To", type: "date" }]}
    columns={[{ label: "Date", render: (r) => fmtDate(r.date) }, { label: "Category", key: "category" }, { label: "Description", render: (r) => r.description || "-" }, { label: "Amount", render: (r) => inr(r.amount) }]}
    fields={[{ name: "amount", label: "Amount (Rs)", type: "number", required: true }, { name: "date", label: "Date", type: "date", required: true, default: "today" }, { name: "category", label: "Category", type: "select", options: CATS, required: true },
      { name: "paymentMethod", label: "Payment method", type: "select", options: ["cash", "upi", "bank", "credit", "other"].map((x) => ({ value: x, label: x })) }, { name: "description", label: "Description" }, { name: "notes", label: "Notes", type: "textarea" }]} />;
}