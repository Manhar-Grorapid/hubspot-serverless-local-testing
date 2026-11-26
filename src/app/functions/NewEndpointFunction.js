// ===== SETTINGS =====
const COURSE_LIST_ID = 18;                    // the member list for this course
const ALLOWED_FIELDS = ["progress", "notes"]; // what a student may change

// ===== RECORDS (in a real build, these come from the HubSpot CRM) =====
const enrollments = {
  e1: { id: "e1", ownerVid: 101, course: "HubSpot 101", progress: 20, grade: "B" }, // Asha's
  e2: { id: "e2", ownerVid: 102, course: "HubSpot 101", progress: 50, grade: "A" }, // Ben's
  e3: { id: "e3", ownerVid: 103, course: "HubSpot 101", progress: 0,  grade: null }, // Chris's
};

// Small helper that builds an answer
const reply = (statusCode, message) => ({ statusCode, body: { message } });

// ===== ALL FOUR CHECKS =====
async function handleRequest(context) {
  const card = context.contact;                            // HubSpot's ID card
  const { recordId, properties = {} } = context.body || {}; // what they want to change

  // 1. Logged in?
  if (!card || !card.isLoggedIn) return reply(401, "Please log in first");

  // 2. In the course list?
  const lists = (card.listMemberships || []).map(Number);
  if (!lists.includes(COURSE_LIST_ID)) return reply(403, "Your membership doesn't include this course");

  // 3. Their own record?
  const record = enrollments[recordId];
  if (!record) return reply(404, "Record not found");
  if (record.ownerVid !== Number(card.vid)) return reply(403, "This record isn't yours");

  // 4. Only allowed fields?
  const badField = Object.keys(properties).find((f) => !ALLOWED_FIELDS.includes(f));
  if (badField) return reply(400, `You can't change "${badField}"`);

  // All good: save
  Object.assign(record, properties);
  return { statusCode: 200, body: { message: "Saved!", record } };
}

exports.main = handleRequest;          // front door: HubSpot
exports.handleRequest = handleRequest; // side door: our tests
