# Test HubSpot serverless functions in 1 second, not 30

HubSpot's Design Manager serverless functions stop running on **February 1, 2027**. In the new Projects setup, every code change needs an upload (about 30 seconds). This repo shows a simple way to test a function on your laptop first, and upload only once.

## The idea

Your function gets two doors to the same code:

- `exports.main`: HubSpot calls this after you upload.
- `exports.handleRequest`: the test file calls this on your laptop. No upload.

The tests send fake requests shaped exactly like HubSpot's real ones, including the visitor "ID card" (`context.contact`).

## The example

A logged-in student updates their course progress. Before saving, the function checks:

1. Is the visitor logged in?
2. Are they in the course member list?
3. Is the record theirs?
4. Are they only changing allowed fields?

## Files

```
src/app/functions/
├── endpoint-function-hsmeta.json   which URL runs which file
└── NewEndpointFunction.js          the function (all four checks)
tests/
└── test.js                         six fake requests, runs on your laptop
```

## Run the tests

```
node --watch tests/test.js
```

You should see six ✅. Try adding `"grade"` to `ALLOWED_FIELDS` and saving: one test turns ❌ in about a second.

## Deploy

You need the [HubSpot CLI](https://developers.hubspot.com/docs/developer-tooling/local-development/hubspot-cli/install-the-cli) and an account with Content Hub Enterprise (a free developer test account works).

```
hs account auth
hs project upload
```

The live URL is `https://<your-domain>/hs/serverless/api/update-enrollment`.

## Notes

- The enrollment records are sample data. In a real build, fetch them from the HubSpot CRM.
- Keep the logic in the entry file. A separate helper file wasn't included when HubSpot ran the function in my setup.
- URL values arrive in `context.params` as lists: `?name=Asha` becomes `{ name: ["Asha"] }`.
