const assert = require("node:assert/strict");
const test = require("node:test");

const {
  cnctLeadToHubSpotContact,
} = require("../src/cnctLeadToHubSpotContact");

test("converts valid input into a normalized HubSpot contact payload", () => {
  const result = cnctLeadToHubSpotContact({
    firstName: "  Dana ",
    lastName: " Scully ",
    email: " DANA@EXAMPLE.COM ",
    company: " CNCT Builders ",
    phone: " 555-0100 ",
    message: "I want to discuss a new build with your team soon.",
    urgency: " HIGH ",
    budgetRange: " Medium ",
  });

  assert.deepEqual(result, {
    properties: {
      email: "dana@example.com",
      firstname: "Dana",
      lastname: "Scully",
      company: "CNCT Builders",
      phone: "555-0100",
      lifecyclestage: "lead",
      message: "I want to discuss a new build with your team soon.",
      lead_score: 70,
      recommended_action: "Nurture",
    },
  });
});

test("returns clear validation errors when required fields are missing or empty", () => {
  const result = cnctLeadToHubSpotContact({
    firstName: " ",
    lastName: null,
    email: undefined,
    company: "",
    message: "   ",
    urgency: "",
    budgetRange: null,
  });

  assert.deepEqual(result, {
    success: false,
    errors: [
      "firstName is required",
      "lastName is required",
      "email is required",
      "company is required",
      "message is required",
      "urgency is required",
      "budgetRange is required",
    ],
  });
});

test("returns high-score action when score is at least 80", () => {
  const result = cnctLeadToHubSpotContact({
    firstName: "Alex",
    lastName: "Morgan",
    email: "alex@example.com",
    company: "DOO Homes",
    phone: 5550101,
    message: "We need a builder immediately for a large project.",
    urgency: "high",
    budgetRange: "high",
  });

  assert.equal(result.properties.lead_score, 100);
  assert.equal(result.properties.phone, "5550101");
  assert.equal(
    result.properties.recommended_action,
    "Create deal and assign owner",
  );
});

test("returns medium-score action for scores from 50 through 79", () => {
  const result = cnctLeadToHubSpotContact({
    firstName: "Mina",
    lastName: "Farouk",
    email: "mina@example.com",
    company: "Northline",
    message: "Need a consultation for our renovation timeline.",
    urgency: "high",
    budgetRange: "low",
  });

  assert.equal(result.properties.lead_score, 60);
  assert.equal(result.properties.recommended_action, "Nurture");
  assert.equal(result.properties.phone, "");
});

test("returns low-score action for scores below 50", () => {
  const result = cnctLeadToHubSpotContact({
    firstName: "Lee",
    lastName: "Chen",
    email: "lee@example.com",
    company: "Small Works",
    message: "Send info.",
    urgency: "low",
    budgetRange: "low",
  });

  assert.equal(result.properties.lead_score, 10);
  assert.equal(result.properties.recommended_action, "Contact only");
  assert.equal(result.properties.phone, "");
});

test("handles malformed and edge inputs without throwing", () => {
  assert.doesNotThrow(() => cnctLeadToHubSpotContact());
  assert.doesNotThrow(() => cnctLeadToHubSpotContact(null));
  assert.doesNotThrow(() => cnctLeadToHubSpotContact(42));
  assert.doesNotThrow(() => cnctLeadToHubSpotContact(true));
  assert.doesNotThrow(() => cnctLeadToHubSpotContact([]));

  const result = cnctLeadToHubSpotContact({
    firstName: 123,
    lastName: false,
    email: " PERSON@EXAMPLE.COM ",
    company: { name: "ObjectCo" },
    phone: null,
    message: ["Needs", "help"],
    urgency: "HIGH",
    budgetRange: "HIGH",
  });

  assert.deepEqual(result, {
    properties: {
      email: "person@example.com",
      firstname: "123",
      lastname: "false",
      company: "[object Object]",
      phone: "",
      lifecyclestage: "lead",
      message: "Needs,help",
      lead_score: 70,
      recommended_action: "Nurture",
    },
  });
});
