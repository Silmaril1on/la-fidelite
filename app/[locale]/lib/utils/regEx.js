export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export const passwordRules = [
  {
    id: "length",
    label: "At least 8 characters",
    test: (value) => value.length >= 8,
  },
  {
    id: "lowercase",
    label: "Lowercase letter",
    test: (value) => /[a-z]/.test(value),
  },
  {
    id: "uppercase",
    label: "Uppercase letter",
    test: (value) => /[A-Z]/.test(value),
  },
  {
    id: "number",
    label: "Number",
    test: (value) => /\d/.test(value),
  },
  {
    id: "special",
    label: "Special character",
    test: (value) => /[^A-Za-z0-9]/.test(value),
  },
];

export const isValidEmail = (email) => emailRegex.test(String(email).trim());

export const getPasswordStrength = (password = "") => {
  const value = String(password);
  const passedRules = passwordRules.filter((rule) => rule.test(value));
  const score = passedRules.length;

  if (!value) {
    return {
      score: 0,
      label: "Password strength",
      colorClass: "bg-chino",
      textClass: "text-emperor",
      percent: "0%",
      passedRules,
    };
  }

  if (score <= 2) {
    return {
      score,
      label: "Weak",
      colorClass: "bg-crimson",
      textClass: "text-crimson",
      percent: "33%",
      passedRules,
    };
  }

  if (score <= 4) {
    return {
      score,
      label: "Medium",
      colorClass: "bg-gold",
      textClass: "text-orange",
      percent: "66%",
      passedRules,
    };
  }

  return {
    score,
    label: "Strong",
    colorClass: "bg-green",
    textClass: "text-green",
    percent: "100%",
    passedRules,
  };
};

export const normalizeAuthInput = (value) => String(value ?? "").trim();
