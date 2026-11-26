const { handleRequest } = require("../src/app/functions/NewEndpointFunction");

// ID cards, shaped like HubSpot's real context.contact
const asha    = { vid: 101, isLoggedIn: true,  listMemberships: [18] }; // in the course list
const ashaOut = { vid: 101, isLoggedIn: false, listMemberships: [18] }; // logged out
const chris   = { vid: 103, isLoggedIn: true,  listMemberships: [] };   // NOT in the list

// A fake request, shaped like HubSpot's real one
const request = (contact, body) => ({ method: "POST", params: {}, headers: {}, body, contact });

const tests = [
  { name: "Unknown visitor (no ID card)", req: request(undefined, { recordId: "e1", properties: { progress: 60 } }), expect: 401 },
  { name: "Asha logged out",              req: request(ashaOut,   { recordId: "e1", properties: { progress: 60 } }), expect: 401 },
  { name: "Chris not in the course list", req: request(chris,     { recordId: "e3", properties: { progress: 60 } }), expect: 403 },
  { name: "Asha editing Ben's record",    req: request(asha,      { recordId: "e2", properties: { progress: 99 } }), expect: 403 },
  { name: "Asha changing her own grade",  req: request(asha,      { recordId: "e1", properties: { grade: "A+" } }),  expect: 400 },
  { name: "Asha updates her progress",    req: request(asha,      { recordId: "e1", properties: { progress: 60 } }), expect: 200 },
];

(async () => {
  for (const t of tests) {
    const res = await handleRequest(t.req);
    const ok = res.statusCode === t.expect;
    console.log(`${ok ? "✅" : "❌"} ${t.name} → ${res.statusCode} ${res.body.message}`);
  }
})();
