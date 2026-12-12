// src/services/skillService.js
import apiClient, { unwrap } from "./apiClient";

const CATEGORY_API_URL = "/skill/v1/categories";
const SKILL_API_URL = "/skill/v1/skills"; 

const skillService = {
  // --- PHẦN PUBLIC (AI CŨNG DÙNG ĐƯỢC) ---

  // Tìm kiếm skill (hỗ trợ phân trang ListDataRes & sắp xếp)
  searchSkills: async (keyword = "", page = 1, size = 1000, categoryId = null, sortBy = "name", sortDir = "asc") => {
    const params = { q: keyword, page, size, sortBy, sortDir };
    if (categoryId) params.categoryId = categoryId;
    const response = await apiClient.get(`${SKILL_API_URL}/search`, { params });
    return unwrap(response);
  },
  
  getSkillById: async (id) => {
    const response = await apiClient.get(`${SKILL_API_URL}/${id}`);
    return unwrap(response);
  },

  getSkillsBatch: async (ids) => {
    const response = await apiClient.post(`${SKILL_API_URL}/batch`, ids);
    return unwrap(response);
  },

  getAllCategories: async (page = 1, size = 1000, keyword = "", sortBy = "name", sortDir = "asc") => {
    const params = { page, size, sortBy, sortDir };
    if (keyword) params.q = keyword;
    const response = await apiClient.get(CATEGORY_API_URL, { params });
    return unwrap(response) || [];
  },

  getCategoryById: async (id) => {
    const response = await apiClient.get(`${CATEGORY_API_URL}/${id}`);
    return unwrap(response);
  },

  getSkillsByCategory: async (categoryId, page = 1, size = 1000) => {
    const response = await apiClient.get(`${SKILL_API_URL}/category/${categoryId}`, {
      params: { page, size }
    });
    return unwrap(response) || [];
  },

  // --- PHẦN ADMIN (CẦN QUYỀN SYSTEM_ADMIN) ---
  // --- QUẢN LÝ CATEGORY ---

  createCategory: async (data) => {
    const response = await apiClient.post(CATEGORY_API_URL, data);
    return unwrap(response);
  },

  updateCategory: async (id, data) => {
    const response = await apiClient.put(`${CATEGORY_API_URL}/${id}`, data);
    return unwrap(response);
  },

  deleteCategory: async (id) => {
    const response = await apiClient.delete(`${CATEGORY_API_URL}/${id}`);
    return unwrap(response);
  },

  // --- QUẢN LÝ SKILL ---

  createSkill: async (data) => {
    const response = await apiClient.post(SKILL_API_URL, data);
    return unwrap(response);
  },

  updateSkill: async (id, data) => {
    const response = await apiClient.put(`${SKILL_API_URL}/${id}`, data);
    return unwrap(response);
  },

  deleteSkill: async (id) => {
    const response = await apiClient.delete(`${SKILL_API_URL}/${id}`);
    return unwrap(response);
  }
};

export default skillService;