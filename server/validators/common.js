const { z } = require("zod");
const id = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
// empty string / null from a form means "not provided"
const blank = (s) => z.preprocess((v) => (v === "" || v === null ? undefined : v), s.optional());
module.exports = { z, id, blank };