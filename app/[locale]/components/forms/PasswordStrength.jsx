"use client";

import { motion } from "framer-motion";
import { getPasswordStrength, passwordRules } from "../../lib/utils/regEx";

export default function PasswordStrength({ password }) {
  const strength = getPasswordStrength(password);
  const passedRuleIds = new Set(strength.passedRules.map((rule) => rule.id));

  return (
    <motion.div
      className="space-y-3"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <div className="h-2 overflow-hidden bg-chino/60">
        <motion.div
          className={`h-full ${strength.colorClass} transition-colors duration-300`}
          initial={{ width: "0%" }}
          animate={{ width: strength.percent }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />
      </div>
      <motion.p
        className={`text-xs font-bold ${strength.textClass}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.2 }}
      >
        {strength.label}
      </motion.p>
      <div className="grid gap-2 sm:grid-cols-2">
        {passwordRules.map((rule) => {
          const passed = passedRuleIds.has(rule.id);

          return (
            <motion.p
              key={rule.id}
              className={`text-xs ${
                passed ? "font-semibold text-green" : "text-emperor"
              }`}
              animate={{ opacity: passed ? 1 : 0.85 }}
              transition={{ duration: 0.2 }}
            >
              {passed ? "\u2713" : "-"} {rule.label}
            </motion.p>
          );
        })}
      </div>
    </motion.div>
  );
}
