/**
 * Password validation utilities
 * Rules:
 * 1. At least 8 characters
 * 2. At least 1 special character (! @ # $ ...)
 * 3. At least 1 number
 * 4. At least 1 uppercase letter
 * 5. At least 1 lowercase letter
 */

export const validatePassword = (password = "") => {
  const minLength = password.length >= 8;
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/`~]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);

  const isValid = minLength && hasSpecialChar && hasDigit && hasUpperCase && hasLowerCase;

  return {
    isValid,
    criteria: {
      minLength,
      hasSpecialChar,
      hasDigit,
      hasUpperCase,
      hasLowerCase,
    },
  };
};

export const getPasswordCriteriaList = (password = "", t) => {
  const { criteria } = validatePassword(password);

  return [
    {
      id: "minLength",
      label: t ? t("pwd_crit_min_length", "Ít nhất 8 ký tự") : "Ít nhất 8 ký tự",
      met: criteria.minLength,
    },
    {
      id: "hasSpecialChar",
      label: t ? t("pwd_crit_special_char", "Ít nhất 1 ký tự đặc biệt (! @ # $ ...)") : "Ít nhất 1 ký tự đặc biệt (! @ # $ ...)",
      met: criteria.hasSpecialChar,
    },
    {
      id: "hasDigit",
      label: t ? t("pwd_crit_digit", "Ít nhất 1 số") : "Ít nhất 1 số",
      met: criteria.hasDigit,
    },
    {
      id: "hasUpperCase",
      label: t ? t("pwd_crit_uppercase", "Ít nhất 1 chữ viết HOA") : "Ít nhất 1 chữ viết HOA",
      met: criteria.hasUpperCase,
    },
    {
      id: "hasLowerCase",
      label: t ? t("pwd_crit_lowercase", "Ít nhất 1 chữ viết thường") : "Ít nhất 1 chữ viết thường",
      met: criteria.hasLowerCase,
    },
  ];
};
