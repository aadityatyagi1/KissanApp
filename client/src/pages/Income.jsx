import CrudPage from "../components/CrudPage";
import { inr, fmtDate } from "../lib/format";
const o = (a) => a.map((x) => ({ value: x, label: x }));
const cropLabel = (c) => `${c.name} (${c.season} ${c.year || ""})`;
export default function Income() {
  return <CrudPage title="Crop Income" endpoint="/income"
    hint="Revenue is calculated automatically: quantity sold x price per unit. Revenue is not profit; profit also subtracts your crop expenses."
    preview={(v) => `Revenue = ${inr((Number(v.quantitySold) || 0) * (Number(v.sellingPrice) || 0))}`}
    filters={[{ name: "crop", label: "Crop", type: "select", optionsFrom: "/crops", optionLabel: cropLabel }, { name: "paymentStatus", label: "Payment", type: "select", options: o(["paid", "pending", "partial"]) }, { name: "from", label: "From", type: "date" }, { name: "to", label: "To", type: "date" }]}
    columns={[{ label: "Date", render: (r) => fmtDate(r.date) }, { label: "Crop", render: (r) => r.crop?.name || "-" }, { label: "Sold", render: (r) => `${r.quantitySold} ${r.unit}` }, { label: "Price/unit", render: (r) => inr(r.sellingPrice) }, { label: "Revenue", render: (r) => <b>{inr(r.revenue)}</b> }, { label: "Payment", render: (r) => (r.paymentStatus === "paid" ? "Paid" : `${r.paymentStatus} (due ${inr(r.outstanding)})`) }]}
    fields={[{ name: "crop", label: "Crop", type: "select", optionsFrom: "/crops", optionLabel: cropLabel, required: true }, { name: "date", label: "Sale date", type: "date", required: true, default: "today" },
      { name: "quantitySold", label: "Quantity sold", type: "number", required: true }, { name: "unit", label: "Unit", type: "select", options: o(["quintal", "kg", "ton", "bag"]), required: true, default: "quintal" },
      { name: "sellingPrice", label: "Price per unit (Rs)", type: "number", required: true }, { name: "harvestQuantity", label: "Total harvest (optional)", type: "number" },
      { name: "buyer", label: "Buyer" }, { name: "mandi", label: "Mandi" }, { name: "paymentStatus", label: "Payment status", type: "select", options: o(["paid", "pending", "partial"]), default: "paid" },
      { name: "amountReceived", label: "Amount received (if partial)", type: "number" }, { name: "transportCost", label: "Transport cost (info only)", type: "number" }, { name: "notes", label: "Notes", type: "textarea" }]} />;
}