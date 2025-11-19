import axiosInstance from "./axios";

export const documentsAPI = {
  // Get all documents for current user
  getDocuments: async (params = {}) => {
    const response = await axiosInstance.get("/documents", {
      params: {
        page: params.page || 1,
        limit: params.limit || 20,
        search: params.search || "",
        category: params.category || "",
        folder_id: params.folder_id || null,
        sort_by: params.sort_by || "created_at",
        sort_order: params.sort_order || "desc",
      },
    });
    return response.data;
  },

  // Get recent uploads
  getRecentUploads: async (limit = 4) => {
    const response = await axiosInstance.get("/documents/recent", {
      params: { limit },
    });
    return response.data;
  },

  // Get document by ID
  getDocument: async (id) => {
    const response = await axiosInstance.get(`/documents/${id}`);
    return response.data;
  },

  // Upload new document
  uploadDocument: async (formData, onUploadProgress = null) => {
    const response = await axiosInstance.post("/documents/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: onUploadProgress
        ? (progressEvent) => {
            const progress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total,
            );
            onUploadProgress(progress);
          }
        : undefined,
    });
    return response.data;
  },

  // Update document metadata
  updateDocument: async (id, documentData) => {
    const response = await axiosInstance.put(`/documents/${id}`, documentData);
    return response.data;
  },

  // Delete document
  deleteDocument: async (id) => {
    const response = await axiosInstance.delete(`/documents/${id}`);
    return response.data;
  },

  // Download document
  downloadDocument: async (id) => {
    const response = await axiosInstance.get(`/documents/${id}/download`, {
      responseType: "blob",
    });
    return response.data;
  },

  // Share document
  shareDocument: async (id, shareData) => {
    const response = await axiosInstance.post(`/documents/${id}/share`, {
      email: shareData.email,
      permissions: shareData.permissions || "view",
      expires_at: shareData.expires_at || null,
      message: shareData.message || "",
    });
    return response.data;
  },

  // Get document categories
  getCategories: async () => {
    const response = await axiosInstance.get("/documents/categories");
    return response.data;
  },

  // Search documents
  searchDocuments: async (query, filters = {}) => {
    const response = await axiosInstance.get("/documents/search", {
      params: {
        q: query,
        category: filters.category || "",
        folder_id: filters.folder_id || null,
        date_from: filters.date_from || "",
        date_to: filters.date_to || "",
        file_type: filters.file_type || "",
      },
    });
    return response.data;
  },
};

export const foldersAPI = {
  // Get all folders
  getFolders: async () => {
    const response = await axiosInstance.get("/folders");
    return response.data;
  },

  // Create new folder
  createFolder: async (folderData) => {
    const response = await axiosInstance.post("/folders", {
      name: folderData.name,
      description: folderData.description || "",
      category: folderData.category || "",
      parent_id: folderData.parent_id || null,
    });
    return response.data;
  },

  // Update folder
  updateFolder: async (id, folderData) => {
    const response = await axiosInstance.put(`/folders/${id}`, folderData);
    return response.data;
  },

  // Delete folder
  deleteFolder: async (id) => {
    const response = await axiosInstance.delete(`/folders/${id}`);
    return response.data;
  },

  // Get folder contents
  getFolderContents: async (id) => {
    const response = await axiosInstance.get(`/folders/${id}/contents`);
    return response.data;
  },

  // Move documents to folder
  moveDocuments: async (documentIds, folderId) => {
    const response = await axiosInstance.post("/folders/move-documents", {
      document_ids: documentIds,
      folder_id: folderId,
    });
    return response.data;
  },
};

export const analyticsAPI = {
  // Get dashboard analytics
  getDashboardStats: async () => {
    const response = await axiosInstance.get("/analytics/dashboard");
    return response.data;
  },

  // Get storage usage
  getStorageUsage: async () => {
    const response = await axiosInstance.get("/analytics/storage");
    return response.data;
  },

  // Get document insights
  getDocumentInsights: async () => {
    const response = await axiosInstance.get("/analytics/insights");
    return response.data;
  },
};

export default {
  documents: documentsAPI,
  folders: foldersAPI,
  analytics: analyticsAPI,
};
