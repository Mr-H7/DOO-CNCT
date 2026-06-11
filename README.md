# CNCT Lead to HubSpot Contact Utility

Small plain JavaScript utility for converting a CNCT CRM lead object into a HubSpot-style contact payload.

## Usage

```js
const {
  cnctLeadToHubSpotContact,
} = require("./src/cnctLeadToHubSpotContact");

const result = cnctLeadToHubSpotContact({
  firstName: "  Dana ",
  lastName: " Scully ",
  email: " DANA@EXAMPLE.COM ",
  company: " CNCT Builders ",
  phone: " 555-0100 ",
  message: "I want to discuss a new build with your team soon.",
  urgency: " HIGH ",
  budgetRange: " high ",
});
```

## Sample output

```js
{
  properties: {
    email: "dana@example.com",
    firstname: "Dana",
    lastname: "Scully",
    company: "CNCT Builders",
    phone: "555-0100",
    lifecyclestage: "lead",
    message: "I want to discuss a new build with your team soon.",
    lead_score: 100,
    recommended_action: "Create deal and assign owner"
  }
}
```

If required fields are missing or empty, the function returns:

```js
{
  success: false,
  errors: ["firstName is required"]
}
```

## Required fields

- `firstName`
- `lastName`
- `email`
- `company`
- `message`
- `urgency`
- `budgetRange`

## Scoring rules

- `urgency === "high"` adds `30`.
- `budgetRange === "high"` adds `30`.
- Company exists adds `10`.
- Phone exists adds `10`.
- Message length greater than `30` adds `20`.
- Final score is clamped to `100`.

Recommended action:

- `80` or higher: `Create deal and assign owner`
- `50` through `79`: `Nurture`
- Below `50`: `Contact only`

## Edge cases handled

- `undefined`, `null`, arrays, and primitive lead inputs do not throw.
- Required fields are validated after trimming and safe string conversion.
- Email, urgency, and budget range are lowercased.
- Optional phone is always returned as a string in `properties`; absent phone becomes `""`.
- Non-string values are converted predictably with JavaScript's `String(value)`.

## Known limitations

- Email is normalized but not deeply validated against RFC email rules.
- CRM-specific enum validation is intentionally not enforced beyond matching `"high"` for scoring.

## Testing

```bash
npm test
```
