import { apiClient } from '../client';
import { ENDPOINTS } from '../endpoints';
import type { CreateCompanyRequest, HrCompanyResponse } from '../../features/auth/types/auth.types';

export const companyService = {
  create: async (data: CreateCompanyRequest): Promise<HrCompanyResponse> => {
    const response = await apiClient.post<HrCompanyResponse>(ENDPOINTS.COMPANY.CREATE, data);
    return response.data;
  },

  getById: async (id: string): Promise<HrCompanyResponse> => {
    const response = await apiClient.get<HrCompanyResponse>(ENDPOINTS.COMPANY.DETAIL(id));
    return response.data;
  },

  getAll: async (page = 0, size = 20): Promise<any> => {
    const response = await apiClient.get(ENDPOINTS.COMPANY.LIST, {
      params: { page, size },
    });
    return response.data;
  },
};
export default companyService;
