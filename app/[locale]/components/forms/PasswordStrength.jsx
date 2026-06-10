import { getPasswordStrength, passwordRules } from "../../lib/utils/regEx";

export default function PasswordStrength({ password }) {
  const strength = getPasswordStrength(password);
  const passedRuleIds = new Set(strength.passedRules.map((rule) => rule.id));

  return (
    <div className="space-y-3">
      <div className="h-2 overflow-hidden bg-chino/60">
        <div
          className={`h-full ${strength.colorClass} transition-all duration-300`}
          style={{ width: strength.percent }}
        />
      </div>
      <p className={`text-xs font-bold ${strength.textClass}`}>
        {strength.label}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {passwordRules.map((rule) => {
          const passed = passedRuleIds.has(rule.id);

          return (
            <p
              key={rule.id}
              className={`text-xs ${
                passed ? "font-semibold text-green" : "text-emperor"
              }`}
            >
              {passed ? "✓" : "-"} {rule.label}
            </p>
          );
        })}
      </div>
    </div>
  );
}
