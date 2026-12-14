import i18n from "i18next";

/**
 * Maps backend error codes or raw English error messages to i18n localization keys.
 */
const ERROR_CODE_MAP = {
  // Auth codes
  AUTH_001: "error_email_already_exists",
  EMAIL_ALREADY_EXISTS: "error_email_already_exists",
  AUTH_002: "error_invalid_credentials",
  INVALID_CREDENTIALS: "error_invalid_credentials",
  AUTH_003: "error_user_not_found",
  USER_NOT_FOUND: "error_user_not_found",
  AUTH_004: "error_account_inactive",
  ACCOUNT_INACTIVE: "error_account_inactive",
  AUTH_005: "error_token_expired",
  TOKEN_EXPIRED: "error_token_expired",
  AUTH_006: "error_token_invalid",
  TOKEN_INVALID: "error_token_invalid",
  AUTH_010: "error_google_auth_failed",
  AUTH_014: "error_wrong_old_password",
  JOB_020: "error_invalid_salary_range",
  JOB_021: "error_post_removed_by_admin",
  AUTH_015: "error_password_confirm_mismatch",
  AUTH_016: "error_same_password",
  INVALID_GOOGLE_TOKEN: "error_google_auth_failed",

  // Candidate codes
  CAN_001: "error_candidate_not_found",
  CANDIDATE_NOT_FOUND: "error_candidate_not_found",
  CAN_002: "error_education_not_found",
  EDUCATION_NOT_FOUND: "error_education_not_found",
  CAN_003: "error_experience_not_found",
  EXPERIENCE_NOT_FOUND: "error_experience_not_found",
  CAN_004: "error_project_not_found",
  PROJECT_NOT_FOUND: "error_project_not_found",
  CAN_005: "error_social_link_not_found",
  SOCIAL_LINK_NOT_FOUND: "error_social_link_not_found",
  CAN_006: "error_candidate_skill_exists",
  CANDIDATE_SKILL_EXISTS: "error_candidate_skill_exists",
  CAN_007: "error_candidate_skill_not_found",
  CANDIDATE_SKILL_NOT_FOUND: "error_candidate_skill_not_found",
  CAN_008: "error_profile_not_public",
  PROFILE_NOT_PUBLIC: "error_profile_not_public",

  // Skills
  SK_001: "error_skill_not_found",
  SKILL_NOT_FOUND: "error_skill_not_found",

  // Employer & Company
  EMP_001: "error_employer_not_found",
  EMPLOYER_NOT_FOUND: "error_employer_not_found",
  EMP_002: "error_employer_profile_existed",
  EMPLOYER_PROFILE_EXISTED: "error_employer_profile_existed",
  EMP_004: "error_employer_already_has_company",
  EMPLOYER_ALREADY_HAS_COMPANY: "error_employer_already_has_company",
  EMP_005: "error_employer_has_no_company",
  EMPLOYER_HAS_NO_COMPANY: "error_employer_has_no_company",
  PRO_001: "error_company_name_existed",
  COMPANY_NAME_EXISTED: "error_company_name_existed",
  PRO_002: "error_company_not_found",
  COMPANY_NOT_FOUND: "error_company_not_found",
  PRO_003: "error_update_company_denied",
  UPDATE_COMPANY_DENIED: "error_update_company_denied",

  // Applications (recruitment-service) and CV
  APP_001: "error_app_not_found",
  APP_002: "error_app_duplicate",
  APP_003: "error_app_job_inactive",
  APP_004: "error_app_cv_invalid",
  APP_005: "error_app_forbidden",
  APP_006: "error_app_closed",
  APP_007: "error_app_reapply_too_soon",
  APP_008: "error_app_reapply_limit",
  CV_IN_USE: "error_cv_in_use",

  // System & Validation
  SYS_400: "error_validation_failed",
  VALIDATION_FAILED: "error_validation_failed",
  SYS_500: "error_internal_error",
  INTERNAL_ERROR: "error_internal_error",
};

/**
 * Translates an API error or exception into a user-friendly string matching the current UI language.
 *
 * @param {Error|Object} error The error thrown by axios / API client
 * @param {Function} [t] Optional i18next translation function (defaults to i18n.t)
 * @param {string} [fallbackKey] Optional fallback translation key or message
 * @returns {string} The localized error message
 */
export function getErrorMessage(error, t, fallbackKey) {
  const translate = t || i18n.t.bind(i18n);

  if (!error) {
    return fallbackKey ? translate(fallbackKey) : translate("error_internal_error");
  }

  // Check network errors
  if (error.message === "Network Error" || error.code === "ERR_NETWORK" || (!error.response && error.request)) {
    return translate("error_network");
  }

  const responseData = error.response?.data;
  const backendCode = responseData?.code;
  const backendMsg = (responseData?.message || error.message || "").toLowerCase();

  // 1. Match by backend error code (e.g. AUTH_001, CANDIDATE_NOT_FOUND)
  if (backendCode && ERROR_CODE_MAP[backendCode]) {
    return translate(ERROR_CODE_MAP[backendCode]);
  }

  // 2. Match by English message keywords
  if (backendMsg.includes("email already exists") || backendMsg.includes("already in use") || backendMsg.includes("email này đã được sử dụng")) {
    return translate("error_email_already_exists");
  }
  if (backendMsg.includes("invalid") && (backendMsg.includes("password") || backendMsg.includes("credential") || backendMsg.includes("mật khẩu"))) {
    return translate("error_invalid_credentials");
  }
  if (backendMsg.includes("user") && backendMsg.includes("not found")) {
    return translate("error_user_not_found");
  }
  if (backendMsg.includes("inactive") || backendMsg.includes("not active")) {
    return translate("error_account_inactive");
  }
  if (backendMsg.includes("expired")) {
    return translate("error_token_expired");
  }
  if (backendMsg.includes("google")) {
    return translate("error_google_auth_failed");
  }
  if (backendMsg.includes("candidate") && backendMsg.includes("not found")) {
    return translate("error_candidate_not_found");
  }
  if (backendMsg.includes("company name already exists") || backendMsg.includes("tên công ty")) {
    return translate("error_company_name_existed");
  }
  if (backendMsg.includes("already has this skill") || backendMsg.includes("kỹ năng này đã có")) {
    return translate("error_candidate_skill_exists");
  }

  // 3. If fallback key provided, translate it
  if (fallbackKey) {
    return translate(fallbackKey);
  }

  // 4. Default system error
  return translate("error_internal_error");
}

export default getErrorMessage;
