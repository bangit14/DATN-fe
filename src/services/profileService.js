import apiClient, { unwrap } from "./apiClient";

const CANDIDATES_URL = "/profile/candidates";
const COMPANIES_URL = "/profile/companies";
const EMPLOYERS_URL = "/profile/employers";

const profileService = {
    // --- CANDIDATE PROFILE ---
    getCandidateProfile: async () => {
        const response = await apiClient.get(`${CANDIDATES_URL}/me`);
        return unwrap(response);
    },

    getStudentProfile: async () => {
        const response = await apiClient.get(`${CANDIDATES_URL}/me`);
        return unwrap(response);
    },

    getCandidateById: async (userId) => {
        const response = await apiClient.get(`${CANDIDATES_URL}/${userId}`);
        return unwrap(response);
    },

    getStudentById: async (userId) => {
        const response = await apiClient.get(`${CANDIDATES_URL}/${userId}`);
        return unwrap(response);
    },

    updateBasicProfile: async (profileData) => {
        const response = await apiClient.put(`${CANDIDATES_URL}/me`, profileData);
        return unwrap(response);
    },

    updateVisibility: async (isPublic) => {
        const response = await apiClient.patch(`${CANDIDATES_URL}/me/visibility`, null, {
            params: { public: isPublic }
        });
        return unwrap(response);
    },

    updateAvatar: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await apiClient.patch(`${CANDIDATES_URL}/me/avatar`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return unwrap(response);
    },

    // --- EDUCATION ---
    getAllEducations: async () => {
        const response = await apiClient.get(`${CANDIDATES_URL}/me/educations`);
        return unwrap(response) || [];
    },

    addEducation: async (educationData) => {
        const response = await apiClient.post(`${CANDIDATES_URL}/me/educations`, educationData);
        return unwrap(response);
    },

    updateEducation: async (id, educationData) => {
        const response = await apiClient.put(`${CANDIDATES_URL}/me/educations/${id}`, educationData);
        return unwrap(response);
    },

    deleteEducation: async (id) => {
        await apiClient.delete(`${CANDIDATES_URL}/me/educations/${id}`);
    },

    // --- EXPERIENCE ---
    getAllExperiences: async () => {
        const response = await apiClient.get(`${CANDIDATES_URL}/me/experiences`);
        return unwrap(response) || [];
    },

    addExperience: async (experienceData) => {
        const response = await apiClient.post(`${CANDIDATES_URL}/me/experiences`, experienceData);
        return unwrap(response);
    },

    updateExperience: async (id, experienceData) => {
        const response = await apiClient.put(`${CANDIDATES_URL}/me/experiences/${id}`, experienceData);
        return unwrap(response);
    },

    deleteExperience: async (id) => {
        await apiClient.delete(`${CANDIDATES_URL}/me/experiences/${id}`);
    },

    // --- PROJECTS ---
    getAllProjects: async () => {
        const response = await apiClient.get(`${CANDIDATES_URL}/me/projects`);
        return unwrap(response) || [];
    },

    addProject: async (projectData) => {
        const response = await apiClient.post(`${CANDIDATES_URL}/me/projects`, projectData);
        return unwrap(response);
    },

    updateProject: async (id, projectData) => {
        const response = await apiClient.put(`${CANDIDATES_URL}/me/projects/${id}`, projectData);
        return unwrap(response);
    },

    deleteProject: async (id) => {
        await apiClient.delete(`${CANDIDATES_URL}/me/projects/${id}`);
    },

    // --- SOCIAL LINKS ---
    getAllSocialLinks: async () => {
        const response = await apiClient.get(`${CANDIDATES_URL}/me/social-links`);
        return unwrap(response) || [];
    },

    addSocialLink: async (socialLinkData) => {
        const response = await apiClient.post(`${CANDIDATES_URL}/me/social-links`, socialLinkData);
        return unwrap(response);
    },

    updateSocialLink: async (id, socialLinkData) => {
        const response = await apiClient.put(`${CANDIDATES_URL}/me/social-links/${id}`, socialLinkData);
        return unwrap(response);
    },

    deleteSocialLink: async (id) => {
        await apiClient.delete(`${CANDIDATES_URL}/me/social-links/${id}`);
    },

    // --- CANDIDATE SKILLS ---
    getCandidateSkills: async () => {
        const response = await apiClient.get(`${CANDIDATES_URL}/me/skills`);
        return unwrap(response) || [];
    },

    addCandidateSkill: async (skillData) => {
        const response = await apiClient.post(`${CANDIDATES_URL}/me/skills`, skillData);
        return unwrap(response);
    },

    updateCandidateSkill: async (candidateSkillId, skillData) => {
        const response = await apiClient.put(`${CANDIDATES_URL}/me/skills/${candidateSkillId}`, skillData);
        return unwrap(response);
    },

    deleteCandidateSkill: async (candidateSkillId) => {
        await apiClient.delete(`${CANDIDATES_URL}/me/skills/${candidateSkillId}`);
    },

    // --- COMPANIES ---
    getAllCompanies: async () => {
        const response = await apiClient.get(COMPANIES_URL);
        return unwrap(response) || [];
    },

    getCompanyById: async (id) => {
        const response = await apiClient.get(`${COMPANIES_URL}/${id}`);
        return unwrap(response);
    },

    getMyCompany: async () => {
        const response = await apiClient.get(`${COMPANIES_URL}/my-company`);
        return unwrap(response);
    },

    createCompany: async (companyData) => {
        const response = await apiClient.post(COMPANIES_URL, companyData);
        return unwrap(response);
    },

    updateCompany: async (companyData) => {
        const response = await apiClient.put(COMPANIES_URL, companyData);
        return unwrap(response);
    },

    uploadCompanyLogo: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await apiClient.post(`${COMPANIES_URL}/upload-logo`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return unwrap(response);
    },

    uploadCompanyCover: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await apiClient.post(`${COMPANIES_URL}/upload-cover`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return unwrap(response);
    },

    // --- EMPLOYERS ---
    getEmployerProfile: async () => {
        const response = await apiClient.get(`${EMPLOYERS_URL}/me`);
        return unwrap(response);
    },

    updateEmployerProfile: async (data) => {
        const response = await apiClient.put(`${EMPLOYERS_URL}/me`, data);
        return unwrap(response);
    },

    getCompanyMembers: async () => {
        const response = await apiClient.get(`${EMPLOYERS_URL}/members`);
        return unwrap(response) || [];
    },

    joinCompany: async (companyId) => {
        const response = await apiClient.post(`${EMPLOYERS_URL}/join/${companyId}`);
        return unwrap(response);
    },

    leaveCompany: async () => {
        await apiClient.post(`${EMPLOYERS_URL}/leave`);
    }
};

export default profileService;