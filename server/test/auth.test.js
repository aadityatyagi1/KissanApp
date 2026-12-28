module.exports = app;
if (require.main === module) {
  mongoose.connect(process.env.MONGO_URI).then(() => app.listen(process.env.PORT || 5000));
}





require("dotenv").config();
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../server");

beforeAll(() => mongoose.connect(process.env.MONGO_URI + "_test"));
afterAll(async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });

const user = { fullName: "Test Farmer", email: "t@test.com", password: "Farmer@123" };

test("registers a farmer and ignores a role sent in the body", async () => {
  const res = await request(app).post("/api/auth/register").send({ ...user, role: "admin" });
  expect(res.status).toBe(201);
  expect(res.body.data.user.role).toBe("farmer");
});

test("rejects duplicate email", async () => {
  const res = await request(app).post("/api/auth/register").send(user);
  expect(res.status).toBe(409);
});

test("rejects wrong password", async () => {
  const res = await request(app).post("/api/auth/login").send({ email: user.email, password: "wrongpass1" });
  expect(res.status).toBe(401);
});

test("/me needs a token", async () => {
  expect((await request(app).get("/api/auth/me")).status).toBe(401);
  const login = await request(app).post("/api/auth/login").send({ email: user.email, password: user.password });
  const res = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${login.body.data.token}`);
  expect(res.status).toBe(200);
  expect(res.body.data.password).toBeUndefined();
});