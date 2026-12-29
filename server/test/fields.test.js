require("dotenv").config();
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../server");

let tokenA, tokenB, fieldId;
const reg = async (email) =>
  (await request(app).post("/api/auth/register").send({ fullName: "Farmer " + email, email, password: "Farmer@123" })).body.data.token;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI + "_test");
  tokenA = await reg("a@test.com");
  tokenB = await reg("b@test.com");
});
afterAll(async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });

test("farmer A creates a field", async () => {
  const res = await request(app).post("/api/fields").set("Authorization", `Bearer ${tokenA}`)
    .send({ name: "North plot", size: 2.5, unit: "acre" });
  expect(res.status).toBe(201);
  fieldId = res.body.data._id;
});

test("farmer B cannot read, edit or delete A's field", async () => {
  const auth = { Authorization: `Bearer ${tokenB}` };
  expect((await request(app).get(`/api/fields/${fieldId}`).set(auth)).status).toBe(404);
  expect((await request(app).put(`/api/fields/${fieldId}`).set(auth).send({ name: "hacked" })).status).toBe(404);
  expect((await request(app).delete(`/api/fields/${fieldId}`).set(auth)).status).toBe(404);
  const list = await request(app).get("/api/fields").set(auth);
  expect(list.body.data).toHaveLength(0);
});

test("rejects negative size", async () => {
  const res = await request(app).post("/api/fields").set("Authorization", `Bearer ${tokenA}`).send({ name: "Bad", size: -1 });
  expect(res.status).toBe(400);
});