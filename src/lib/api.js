import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('studio_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Let the browser set multipart boundary for uploads
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    if (config.headers && typeof config.headers.set === 'function') {
      config.headers.set('Content-Type', undefined);
    } else {
      delete config.headers['Content-Type'];
    }
  }

  return config;
});

export const getProjects = (params = {}) => api.get('/projects', { params });
export const getFeaturedProjects = () => api.get('/projects', { params: { featured: true } });
export const getProjectBySlug = (slug) => api.get(`/projects/${slug}`);
export const getHome = () => api.get('/home');
export const createProject = (payload) => api.post('/projects', payload);
export const updateProject = (id, payload) => api.put(`/projects/${id}`, payload);
export const deleteProject = (id) => api.delete(`/projects/${id}`);

export const getTeam = () => api.get('/team');
export const createTeamMember = (payload) => api.post('/team', payload);
export const updateTeamMember = (id, payload) => api.put(`/team/${id}`, payload);
export const deleteTeamMember = (id) => api.delete(`/team/${id}`);

export const getServices = () => api.get('/services');
export const createService = (payload) => api.post('/services', payload);
export const updateService = (id, payload) => api.put(`/services/${id}`, payload);
export const deleteService = (id) => api.delete(`/services/${id}`);

export const getPrinciples = () => api.get('/principles');
export const createPrinciple = (payload) => api.post('/principles', payload);
export const updatePrinciple = (id, payload) => api.put(`/principles/${id}`, payload);
export const deletePrinciple = (id) => api.delete(`/principles/${id}`);

export const getAwards = () => api.get('/awards');
export const createAward = (payload) => api.post('/awards', payload);
export const updateAward = (id, payload) => api.put(`/awards/${id}`, payload);
export const deleteAward = (id) => api.delete(`/awards/${id}`);

export const getPartners = () => api.get('/partners');
export const createPartner = (payload) => api.post('/partners', payload);
export const updatePartner = (id, payload) => api.put(`/partners/${id}`, payload);
export const deletePartner = (id) => api.delete(`/partners/${id}`);

export const getTestimonials = () => api.get('/testimonials');
export const createTestimonial = (payload) => api.post('/testimonials', payload);
export const updateTestimonial = (id, payload) => api.put(`/testimonials/${id}`, payload);
export const deleteTestimonial = (id) => api.delete(`/testimonials/${id}`);

export const getPosts = () => api.get('/posts');
export const createPost = (payload) => api.post('/posts', payload);
export const updatePost = (id, payload) => api.put(`/posts/${id}`, payload);
export const deletePost = (id) => api.delete(`/posts/${id}`);

export const getSettings = () => api.get('/settings');
export const updateSettings = (payload) => api.put('/settings', payload);

export const sendContact = (payload) => api.post('/contact', payload);
export const getContactMessages = () => api.get('/contact');

export const uploadFile = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/upload', formData);
};

/** Turn /uploads/... into an absolute URL for previews */
export function mediaUrl(path) {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('blob:')) return path;
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const origin = apiBase.replace(/\/api\/?$/, '');
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

export default api;
