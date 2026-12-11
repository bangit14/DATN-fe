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
        const response = await apiClient.delete(`${CANDIDATES_URL}/me/educations/${id}`);
        return unwrap(response);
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
        const response = await apiClient.delete(`${CANDIDATES_URL}/me/experiences/${id}`);
        return unwrap(response);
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
        const response = await apiClient.delete(`${CANDIDATES_URL}/me/projects/${id}`);
        return unwrap(response);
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
        const response = await apiClient.delete(`${CANDIDATES_URL}/me/social-links/${id}`);
        return unwrap(response);
    },

    // --- CANDIDATE SKILLS ---
    getCandidateSkills: async () => {
        const response = await apiClient.get(`${CANDIDATES_URL}/me/skills`);
        return unwrap(response) || [];
    },

    getAllSkills: async () => {
        const response = await apiClient.get(`${CANDIDATES_URL}/me/skills`);
        return unwrap(response) || [];
    },

    addCandidateSkill: async (skillData) => {
        const response = await apiClient.post(`${CANDIDATES_URL}/me/skills`, skillData);
        return unwrap(response);
    },

    addSkill: async (skillData) => {
        const response = await apiClient.post(`${CANDIDATES_URL}/me/skills`, skillData);
        return unwrap(response);
    },

    updateCandidateSkill: async (candidateSkillId, skillData) => {
        const response = await apiClient.put(`${CANDIDATES_URL}/me/skills/${candidateSkillId}`, skillData);
        return unwrap(response);
    },

    deleteCandidateSkill: async (candidateSkillId) => {
        const response = await apiClient.delete(`${CANDIDATES_URL}/me/skills/${candidateSkillId}`);
        return unwrap(response);
    },

    deleteSkill: async (candidateSkillId) => {
        const response = await apiClient.delete(`${CANDIDATES_URL}/me/skills/${candidateSkillId}`);
        return unwrap(response);
    },

    // --- COMPANIES ---
    getAllCompanies: async (params = {}) => {
        const response = await apiClient.get(COMPANIES_URL, { params });
        return unwrap(response) || [];
    },

    getCompanyById: async (id) => {
        const response = await apiClient.get(`${COMPANIES_URL}/${id}`);
        return unwrap(response);
    },

    getMyCompany: async () => {
        const response = await apiClient.get(`${COMPANIES_URL}/me`);
        return unwrap(response);
    },

    updateCompany: async (companyData) => {
        const response = await apiClient.patch(`${COMPANIES_URL}/me`, companyData);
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

    getMyEmployerProfile: async () => {
        const response = await apiClient.get(`${EMPLOYERS_URL}/me`);
        return unwrap(response);
    },

    updateEmployerProfile: async (data) => {
        const response = await apiClient.patch(`${EMPLOYERS_URL}/me/profile`, data);
        return unwrap(response);
    },

    getCompanyMembers: async (companyId) => {
        try {
            const url = companyId ? `${EMPLOYERS_URL}/by-company?companyId=${companyId}` : `${EMPLOYERS_URL}/members`;
            const response = await apiClient.get(url);
            return unwrap(response) || [];
        } catch (e) {
            return [];
        }
    },

    // --- COMPANY OFFICE IMAGES ---
    uploadCompanyImage: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await apiClient.post(`${COMPANIES_URL}/me/images`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return unwrap(response);
    },

    deleteCompanyImage: async (imageId) => {
        const response = await apiClient.delete(`${COMPANIES_URL}/me/images/${imageId}`);
        return unwrap(response);
    },

    // --- COMPANY VERIFICATION REVIEWS ---
    submitCompanyVerification: async (data) => {
        const response = await apiClient.post(`${COMPANIES_URL}/verification-reviews`, data);
        return unwrap(response);
    },

    getCompanyVerificationReviews: async () => {
        const response = await apiClient.get(`${COMPANIES_URL}/verification-reviews/me`);
        return unwrap(response);
    },

    // --- COMPANY TEAM & INVITATION ---
    inviteCompanyMember: async (inviteData) => {
        const response = await apiClient.post(`${EMPLOYERS_URL}/invitations`, inviteData);
        return unwrap(response);
    },

    updateMemberRole: async (employerId, role) => {
        const response = await apiClient.patch(`${EMPLOYERS_URL}/members/${employerId}/role`, { role });
        return unwrap(response);
    },

    removeMember: async (employerId) => {
        const response = await apiClient.delete(`${EMPLOYERS_URL}/members/${employerId}`);
        return unwrap(response);
    }
};

export default profileService;