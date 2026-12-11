import apiClient from "./apiClient";

const applyingService = {
  // Nộp đơn ứng tuyển
  applyJob: (data) => {
    return apiClient.post("/applying/v1/apply", data);
  },

  // Lấy lịch sử ứng tuyển của Candidate / Student
  getMyApplications: () => {
    return apiClient.get("/applying/v1/candidate/my-applications");
  },

  // Lấy chi tiết đơn ứng tuyển (cho Employer)
  getApplicationDetail: (applicationId) => {
    return apiClient.get(`/applying/v1/employer/applications/${applicationId}`);
  },

  // Lấy danh sách ứng viên theo Job ID
  getApplicationsByJobId: (jobPostId, page = 0, size = 10) => {
    return apiClient.get(`/applying/v1/employer/posts/${jobPostId}/applications`, {
      params: { page, size }
    });
  },

  getApplicationsByPost: (jobPostId, page = 0, size = 10) => {
    return apiClient.get(`/applying/v1/employer/posts/${jobPostId}/applications`, {
      params: { page, size }
    });
  },

  // Lấy tất cả hồ sơ ứng tuyển của công ty (cho trang Quản lý ứng viên tổng hợp)
  getAllEmployerApplications: (page = 0, size = 20, status = "") => {
    const params = { page, size };
    if (status && status !== "ALL") params.status = status;
    return apiClient.get("/applying/v1/employer/applications", { params });
  },
  
  // Cập nhật trạng thái đơn (SUBMITTED -> VIEWED -> SHORTLISTED -> INTERVIEWING -> OFFERED -> HIRED / REJECTED)
  updateStatus: (applicationId, status, note = "") => {
    return apiClient.patch(`/applying/v1/employer/applications/${applicationId}/status`, {
        status: status,
        note: note
    });
  },

  // Lấy thống kê Dashboard
  getDashboardStats: (jobPostIds) => {
    return apiClient.post("/applying/v1/stats", jobPostIds);
  },

  // --- 3. TALENT POOL & SOURCING ---
  getTalentPool: () => {
    return apiClient.get("/applying/v1/employer/talent-pool");
  },

  saveToTalentPool: (candidateData) => {
    return apiClient.post("/applying/v1/employer/talent-pool", candidateData);
  },

  removeFromTalentPool: (candidateId) => {
    return apiClient.delete(`/applying/v1/employer/talent-pool/${candidateId}`);
  },

  sendCandidateInvitation: (data) => {
    return apiClient.post("/applying/v1/employer/talent-pool/invite", data);
  }
};

export default applyingService;