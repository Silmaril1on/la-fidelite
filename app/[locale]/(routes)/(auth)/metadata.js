const AUTH_TITLES = {
  login: "Sign In",
  register: "Register",
  "reset-password": "Reset Password",
  "update-password": "Update Password",
};

export const createAuthMetadata = (routeKey) => {
  const label = AUTH_TITLES[routeKey] ?? routeKey;

  return {
    title: `LA Fidelite | ${label}`,
  };
};
