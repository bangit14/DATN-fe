// src/services/jobService.js
import apiClient, { unwrap } from "./apiClient";

const JOB_API_URL = "/jobs"; 
const PROFILE_API_URL = "/profile/candidates"; 

const jobService = {
  getIndustries: async () => {
    const response = await apiClient.get(`${JOB_API_URL}/industries`);
    return unwrap(response);
  },

  searchJobs: async (keyword = "", workMode = "", location = "", skillId = "", companyId = "", page = 0, size = 10, level = "") => {
    const params = { 
        keyword,
        page,
        size
    };

    if (workMode && workMode !== "ALL") params.workMode = workMode;
    if (location) params.location = location;
    if (skillId) params.skillId = skillId;
    if (companyId) params.companyId = companyId;
    if (level) params.level = level;

    const response = await apiClient.get(`${JOB_API_URL}/search`, { params });
    return unwrap(response); 
  },

  filterJobs: async (filterPageRequest) => {
    const response = await apiClient.post(`${JOB_API_URL}/getJobPostPage`, filterPageRequest);
    return unwrap(response);
  },

  getJobDetail: async (postId) => {
    const response = await apiClient.get(`${JOB_API_URL}/detail`, {
      params: { postId }
    });
    let jobData = unwrap(response);

    if (jobData && jobData.companyId && !jobData.companyName) {
      try {
        const companyRes = await apiClient.get(`/profile/companies/${jobData.companyId}`);
        const companyData = unwrap(companyRes);
        jobData.companyName = companyData?.name || "Công ty ẩn danh";
      } catch (err) {
        jobData.companyName = "Công ty ẩn danh";
      }
    }
    return jobData;
  },

  getEmployerJobDetail: async (postId) => {
    const response = await apiClient.get(`${JOB_API_URL}/employer/detail`, {
      params: { postId }
    });
    return unwrap(response);
  },

  updateJob: async (postId, jobData) => {
    const response = await apiClient.put(`${JOB_API_URL}/update`, jobData, {
      params: { postId }
    });
    return unwrap(response);
  },

  // filters: { status, keyword }; empty values are left out.
  getMyPosts: (page = 0, size = 10, filters = {}) => {
    const extra = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    return apiClient.get(`${JOB_API_URL}/employer/my-posts`, {
      params: { page, size, ...extra }
    });
  },

  getApplicationDetail: async (applicationId) => {
    const response = await apiClient.get(`/applications/${applicationId}`);
    return unwrap(response);
  },

  getAdminJobDetail: async (postId) => {
    const response = await apiClient.get(`${JOB_API_URL}/admin/detail`, {
      params: { postId }
    });
    
    let jobData = unwrap(response);

    if (jobData && jobData.companyId && !jobData.companyName) {
      try {
        const companyRes = await apiClient.get(`/profile/companies/${jobData.companyId}`);
        const companyData = unwrap(companyRes);
        jobData.companyName = companyData?.name || "Công ty ẩn danh";
        
        if (!jobData.companyLogo && companyData?.logo) {
             jobData.companyLogo = companyData.logo;
        }
      } catch (err) {
        jobData.companyName = "Công ty ẩn danh";
      }
    }
    
    return jobData;
  },

  updateApplicationStatus: async (applicationId, status) => {
    const response = await apiClient.put(`/applications/${applicationId}/status`, null, {
        params: { status }
    });
    return unwrap(response);
  },

  // File JD (pdf/docx/txt): backend đọc chữ (Tika); trả tiêu đề + jdText để nhân viên kiểm tra rồi đăng tin
  readJdFile: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post(`${JOB_API_URL}/employer/jd-file`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return unwrap(response);
  },

  createJob: async (jobData) => {
    const response = await apiClient.post(`${JOB_API_URL}/create`, jobData);
    return unwrap(response);
  },

  getRejectedAndHiddenPosts: async () => {
    const response = await apiClient.get(`${JOB_API_URL}/rejected-hidden`);
    return unwrap(response) || [];
  },

  getCandidatePublicProfile: async (candidateId) => {
    const response = await apiClient.get(`${PROFILE_API_URL}/${candidateId}`);
    return unwrap(response);
  },

  getStudentPublicProfile: async (candidateId) => {
    const response = await apiClient.get(`${PROFILE_API_URL}/${candidateId}`);
    return unwrap(response);
  },


  hidePost: async (postId) => {
    const response = await apiClient.patch(`${JOB_API_URL}/hide`, null, {
      params: { postId }
    });
    return unwrap(response);
  },

  getEmployerJobs: async (page = 0, size = 10, status = "") => {
    const params = { page, size };
    if (status && status !== "ALL") params.status = status;
    const response = await apiClient.get(`${JOB_API_URL}/employer/my-posts`, { params });
    return unwrap(response);
  },

  changeJobStatus: async (postId, status) => {
    const response = await apiClient.patch(`${JOB_API_URL}/employer/posts/${postId}/status`, null, {
      params: { status }
    });
    return unwrap(response);
  },

  deleteJob: async (postId) => {
    const response = await apiClient.delete(`${JOB_API_URL}/employer/posts/${postId}`);
    return unwrap(response);
  },

  duplicateJob: async (postId) => {
    const response = await apiClient.post(`${JOB_API_URL}/employer/posts/${postId}/duplicate`);
    return unwrap(response);
  }
};

export default jobService;
