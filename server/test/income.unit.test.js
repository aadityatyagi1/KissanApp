// Revenue = quantity x price, calculated by the model hook (client values ignored).
// Note: pre("validate") hooks run with validate(), not validateSync().
const Income = require("../../models/Income");
const mk = (o) => new Income({ owner: "aaaaaaaaaaaaaaaaaaaaaaaa", crop: "bbbbbbbbbbbbbbbbbbbbbbbb", unit: "quintal", date: new Date(), ...o });

test("revenue is quantity x price and ignores a client-sent revenue", async () => {
  const d = mk({ quantitySold: 25, sellingPrice: 2275, revenue: 1 });
  await d.validate();
  expect(d.revenue).toBe(56875);
});
test("paid: nothing outstanding", async () => { const d = mk({ quantitySold: 10, sellingPrice: 100, paymentStatus: "paid" }); await d.validate(); expect(d.outstanding).toBe(0); expect(d.amountReceived).toBe(1000); });
test("pending: all outstanding", async () => { const d = mk({ quantitySold: 10, sellingPrice: 100, paymentStatus: "pending" }); await d.validate(); expect(d.outstanding).toBe(1000); });
test("partial: remainder outstanding, never negative", async () => {
  const d = mk({ quantitySold: 10, sellingPrice: 100, paymentStatus: "partial", amountReceived: 400 }); await d.validate(); expect(d.outstanding).toBe(600);
  const e = mk({ quantitySold: 10, sellingPrice: 100, paymentStatus: "partial", amountReceived: 5000 }); await e.validate(); expect(e.outstanding).toBe(0);
});
test("decimal prices do not leave floating point noise", async () => { const d = mk({ quantitySold: 3, sellingPrice: 19.99 }); await d.validate(); expect(d.revenue).toBe(59.97); });
test("rejects zero quantity", async () => { await expect(mk({ quantitySold: 0, sellingPrice: 10 }).validate()).rejects.toThrow(); });