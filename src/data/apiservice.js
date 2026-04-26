import api from './api';

// Article endpoints
export const articleService = {
    getAll: async () => {
        const response = await api.get('articles/');
        return response.data;
    },
    getById: async (id) => {
        const response = await api.get(`articles/${id}/`);
        return response.data;
    },
    getLowStock: async () => {
        const response = await api.get('articles/low_stock/');
        return response.data;
    },
    getAlerts: async () => {
        const response = await api.get('articles/alerts/');
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('articles/', data);
        return response.data;
    },
    update: async (id, data) => {
        const response = await api.put(`articles/${id}/`, data);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`articles/${id}/`);
        return response.data;
    }
};

// Lot endpoints
export const lotService = {
    getAll: async () => {
        const response = await api.get('lots/');
        return response.data;
    },
    getByArticle: async (articleId) => {
        const response = await api.get(`lots/?article=${articleId}`);
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('lots/', data);
        return response.data;
    }
};

// Emplacement endpoints
export const emplacementService = {
    getAll: async () => {
        const response = await api.get('emplacements/');
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('emplacements/', data);
        return response.data;
    }
};

// Movement endpoints
export const movementService = {
    getInternal: async () => {
        const response = await api.get('sorties/');
        return response.data;
    },
    getExternal: async () => {
        const response = await api.get('sorties-externes/');
        return response.data;
    },
    getEntrees: async () => {
        const response = await api.get('entrees/');
        return response.data;
    },
    createInternal: async (data) => {
        const response = await api.post('sorties/', data);
        return response.data;
    },
    createExternal: async (data) => {
        const response = await api.post('sorties-externes/', data);
        return response.data;
    },
    createEntree: async (data) => {
        const response = await api.post('entrees/', data);
        return response.data;
    }
};

// Inventory endpoints
export const inventoryService = {
    getAll: async () => {
        const response = await api.get('inventaires/');
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('inventaires/', data);
        return response.data;
    },
    getCounts: async (inventoryId) => {
        const response = await api.get(`inventaires/${inventoryId}/counts/`);
        return response.data;
    },
    addCount: async (data) => {
        const response = await api.post('comptages/', data);
        return response.data;
    }
};

// Dashboard statistics
export const dashboardService = {
    getStats: async () => {
        const response = await api.get('dashboard/stats/');
        return response.data;
    },
    getTopArticles: async () => {
        const response = await api.get('dashboard/top-articles/');
        return response.data;
    },
    getRecentMovements: async () => {
        const response = await api.get('dashboard/recent-movements/');
        return response.data;
    }
};

// History
export const historyService = {
    getAll: async () => {
        const response = await api.get('historique/');
        return response.data;
    }
};