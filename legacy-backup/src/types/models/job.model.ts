export interface JobModel {
  id: string;
  title: string;
  companyName: string;
  location: string;
  salaryRange?: string;
  description: string;
  requirements: string[];
  status: 'OPEN' | 'CLOSED';
  createdAt: string;
  updatedAt: string;
}
