const REQUIRED_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "company",
  "message",
  "urgency",
  "budgetRange",
];

function valueToString(value) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
}

function normalizeLead(lead) {
  const source = lead && typeof lead === "object" && !Array.isArray(lead) ? lead : {};

  return {
    firstName: valueToString(source.firstName),
    lastName: valueToString(source.lastName),
    email: valueToString(source.email).toLowerCase(),
    company: valueToString(source.company),
    message: valueToString(source.message),
    urgency: valueToString(source.urgency).toLowerCase(),
    budgetRange: valueToString(source.budgetRange).toLowerCase(),
    phone: valueToString(source.phone),
  };
}

function validateRequiredFields(normalizedLead) {
  return REQUIRED_FIELDS.reduce((errors, field) => {
    if (!normalizedLead[field]) {
      errors.push(`${field} is required`);
    }

    return errors;
  }, []);
}

function calculateLeadScore(normalizedLead) {
  let score = 0;

  if (normalizedLead.urgency === "high") {
    score += 30;
  }

  if (normalizedLead.budgetRange === "high") {
    score += 30;
  }

  if (normalizedLead.company) {
    score += 10;
  }

  if (normalizedLead.phone) {
    score += 10;
  }

  if (normalizedLead.message.length > 30) {
    score += 20;
  }

  return Math.min(score, 100);
}

function getRecommendedAction(score) {
  if (score >= 80) {
    return "Create deal and assign owner";
  }

  if (score >= 50) {
    return "Nurture";
  }

  return "Contact only";
}

function cnctLeadToHubSpotContact(lead) {
  const normalizedLead = normalizeLead(lead);
  const errors = validateRequiredFields(normalizedLead);

  if (errors.length > 0) {
    return {
      success: false,
      errors,
    };
  }

  const leadScore = calculateLeadScore(normalizedLead);

  return {
    properties: {
      email: normalizedLead.email,
      firstname: normalizedLead.firstName,
      lastname: normalizedLead.lastName,
      company: normalizedLead.company,
      phone: normalizedLead.phone,
      lifecyclestage: "lead",
      message: normalizedLead.message,
      lead_score: leadScore,
      recommended_action: getRecommendedAction(leadScore),
    },
  };
}

module.exports = {
  cnctLeadToHubSpotContact,
};
