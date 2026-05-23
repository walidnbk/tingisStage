import React, { createContext, useState, useEffect, useMemo } from 'react';
import {
  Globe,
  Search,
  Camera,
  TrendingUp,
  FileText,
  FileSpreadsheet,
} from 'lucide-react';
import api from '../lib/axios';
import { formatRelativeDate, getApiError, getInitials } from '../lib/apiHelpers';

export const AppContext = createContext();

const COLUMN_CONFIG = [
  {
    id: 'new',
    title: 'New Leads',
    status: 'New Leads',
    color: 'bg-blue-500',
    glow: 'shadow-[0_0_15px_rgba(59,130,246,0.3)]',
    border: 'border-t-blue-500',
  },
  {
    id: 'contacted',
    title: 'Contacted',
    status: 'Contacted',
    color: 'bg-amber-500',
    glow: 'shadow-[0_0_15px_rgba(245,158,11,0.3)]',
    border: 'border-t-amber-500',
  },
  {
    id: 'negotiation',
    title: 'In Negotiation',
    status: 'In Negotiation',
    color: 'bg-purple-500',
    glow: 'shadow-[0_0_15px_rgba(168,85,247,0.3)]',
    border: 'border-t-purple-500',
  },
  {
    id: 'converted',
    title: 'Converted',
    status: 'Converted',
    color: 'bg-emerald-500',
    glow: 'shadow-[0_0_15px_rgba(16,185,129,0.3)]',
    border: 'border-t-emerald-500',
  },
];

const PLATFORM_ICONS = {
  'Google Search': Search,
  'Facebook Ads': Globe,
  Instagram: Camera,
  'LinkedIn Ads': TrendingUp,
};

const PLATFORM_COLORS = {
  'Google Search': 'text-emerald-500',
  'Facebook Ads': 'text-blue-500',
  Instagram: 'text-purple-500',
  'LinkedIn Ads': 'text-amber-500',
};

function mapLeadToCard(lead) {
  const email = lead.email?.trim() || null;

  return {
    id: lead.id,
    name: lead.name,
    email,
    source: lead.source,
    status: lead.status,
    date: formatRelativeDate(lead.created_at),
    initials: getInitials(lead.name),
  };
}

function buildColumnsFromLeads(leads) {
  return COLUMN_CONFIG.map((col) => {
    const colLeads = leads
      .filter((lead) => lead.status === col.status)
      .map(mapLeadToCard);

    return {
      ...col,
      count: colLeads.length,
      leads: colLeads,
    };
  });
}

function mapCampaignFromApi(campaign) {
  return {
    id: campaign.id,
    name: campaign.name,
    platform: campaign.platform,
    status: campaign.status,
    budget: Number(campaign.budget),
    spend_progress: Number(campaign.spend_progress),
    spent: Number(campaign.spend_progress),
    icon: PLATFORM_ICONS[campaign.platform] || Globe,
    color: PLATFORM_COLORS[campaign.platform] || 'text-blue-500',
    created_at: campaign.created_at,
    updated_at: campaign.updated_at,
  };
}

function getDocumentPresentation(type) {
  if (type === 'Invoice') {
    return {
      icon: FileSpreadsheet,
      color: 'text-emerald-400',
      glow: 'shadow-[0_0_15px_rgba(52,211,153,0.4)]',
    };
  }
  if (type === 'Contract') {
    return {
      icon: FileText,
      color: 'text-purple-400',
      glow: 'shadow-[0_0_15px_rgba(192,132,252,0.4)]',
    };
  }
  return {
    icon: FileText,
    color: 'text-blue-400',
    glow: 'shadow-[0_0_15px_rgba(96,165,250,0.4)]',
  };
}

function mapDocumentFromApi(document) {
  const presentation = getDocumentPresentation(document.type);

  return {
    id: document.id,
    title: document.title,
    type: document.type,
    file_path: document.file_path,
    file_url: document.file_url,
    date: formatRelativeDate(document.created_at),
    size: document.file_size || '—',
    created_at: document.created_at,
    updated_at: document.updated_at,
    ...presentation,
  };
}

export function AppContextProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem('isLoggedIn') === 'true'
  );
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [toastMessage, setToastMessage] = useState(null);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const [leads, setLeads] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);

  const columns = useMemo(() => buildColumnsFromLeads(leads), [leads]);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const clearDashboardData = () => {
    setLeads([]);
    setCampaigns([]);
    setDocuments([]);
    setDashboardStats(null);
  };

  const fetchDashboardData = async () => {
    setIsLoadingData(true);
    try {
      const [leadsRes, campaignsRes, documentsRes, dashboardRes] =
        await Promise.all([
          api.get('/api/leads'),
          api.get('/api/campaigns'),
          api.get('/api/documents'),
          api.get('/api/dashboard'),
        ]);

      setLeads(leadsRes.data.data || []);
      setCampaigns((campaignsRes.data.data || []).map(mapCampaignFromApi));
      setDocuments((documentsRes.data.data || []).map(mapDocumentFromApi));
      setDashboardStats(dashboardRes.data);
    } catch (error) {
      showToast(getApiError(error, 'Failed to load dashboard data.'), 'error');
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardData();
    } else {
      clearDashboardData();
    }
  }, [isAuthenticated]);

  const login = async (email, password) => {
    try {
      await api.get('/sanctum/csrf-cookie');
      const { data } = await api.post('/api/login', { email, password });

      const userData = {
        ...data.user,
        role: 'Admin',
      };

      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('user', JSON.stringify(userData));
      setIsAuthenticated(true);
      setUser(userData);

      return true;
    } catch (error) {
      showToast(getApiError(error, 'Invalid credentials.'), 'error');
      return false;
    }
  };

  const logout = async () => {
    try {
      await api.post('/api/logout');
    } catch {
      // Clear local session even if the server request fails
    }

    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
    clearDashboardData();
  };

  const addLead = async (leadData) => {
    try {
      const { data } = await api.post('/api/leads', {
        name: leadData.name,
        email: leadData.email?.trim() || null,
        source: leadData.source,
        status: leadData.status || 'New Leads',
      });

      setLeads((prev) => [data.data, ...prev]);
      showToast('Lead created successfully.');
      return true;
    } catch (error) {
      showToast(getApiError(error, 'Failed to create lead.'), 'error');
      return false;
    }
  };

  const updateLead = async (id, updatedData) => {
    try {
      const { data } = await api.put(`/api/leads/${id}`, {
        name: updatedData.name,
        email: updatedData.email?.trim() || null,
        source: updatedData.source,
        status: updatedData.status,
      });

      setLeads((prev) =>
        prev.map((lead) => (lead.id === id ? data.data : lead))
      );
      showToast('Lead updated successfully.');
      return true;
    } catch (error) {
      showToast(getApiError(error, 'Failed to update lead.'), 'error');
      return false;
    }
  };

  const deleteLead = async (id) => {
    try {
      await api.delete(`/api/leads/${id}`);
      setLeads((prev) => prev.filter((lead) => lead.id !== id));
      showToast('Lead deleted successfully.');
      return true;
    } catch (error) {
      showToast(getApiError(error, 'Failed to delete lead.'), 'error');
      return false;
    }
  };

  const addCampaign = async (campaignData) => {
    try {
      const { data } = await api.post('/api/campaigns', {
        name: campaignData.name,
        platform: campaignData.platform,
        status: campaignData.status || 'Active',
        budget: Number(campaignData.budget),
        spend_progress: 0,
      });

      setCampaigns((prev) => [mapCampaignFromApi(data.data), ...prev]);
      showToast('Campaign created successfully.');
      return true;
    } catch (error) {
      showToast(getApiError(error, 'Failed to create campaign.'), 'error');
      return false;
    }
  };

  const updateCampaign = async (id, updatedData) => {
    try {
      const existing = campaigns.find((c) => c.id === id);
      const budget =
        updatedData.budget !== undefined && updatedData.budget !== ''
          ? Number(updatedData.budget)
          : existing?.budget;

      const { data } = await api.put(`/api/campaigns/${id}`, {
        name: updatedData.name ?? existing?.name,
        platform: updatedData.platform ?? existing?.platform,
        status: updatedData.status ?? existing?.status,
        budget,
        spend_progress:
          updatedData.spend_progress !== undefined &&
          updatedData.spend_progress !== ''
            ? Number(updatedData.spend_progress)
            : existing?.spend_progress ?? 0,
      });

      setCampaigns((prev) =>
        prev.map((camp) =>
          camp.id === id ? mapCampaignFromApi(data.data) : camp
        )
      );
      showToast('Campaign updated successfully.');
      return true;
    } catch (error) {
      showToast(getApiError(error, 'Failed to update campaign.'), 'error');
      return false;
    }
  };

  const deleteCampaign = async (id) => {
    try {
      await api.delete(`/api/campaigns/${id}`);
      setCampaigns((prev) => prev.filter((camp) => camp.id !== id));
      showToast('Campaign deleted successfully.');
      return true;
    } catch (error) {
      showToast(getApiError(error, 'Failed to delete campaign.'), 'error');
      return false;
    }
  };

  const uploadDocument = async (docData, file) => {
    if (!file || !(file instanceof File)) {
      showToast('Please select a file to upload.', 'error');
      return false;
    }

    try {
      const formData = new FormData();
      formData.append('title', docData.title);
      formData.append('type', docData.type);
      formData.append('file', file, file.name);

      const { data } = await api.post('/api/documents', formData);

      setDocuments((prev) => [mapDocumentFromApi(data.data), ...prev]);
      showToast('Document uploaded successfully.');
      return true;
    } catch (error) {
      showToast(getApiError(error, 'Failed to upload document.'), 'error');
      return false;
    }
  };

  const updateDocument = async (id, updatedData) => {
    try {
      const { data } = await api.put(`/api/documents/${id}`, {
        title: updatedData.title,
        type: updatedData.type,
      });

      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === id ? mapDocumentFromApi(data.data) : doc
        )
      );
      showToast('Document updated successfully.');
      return true;
    } catch (error) {
      showToast(getApiError(error, 'Failed to update document.'), 'error');
      return false;
    }
  };

  const deleteDocument = async (id) => {
    try {
      await api.delete(`/api/documents/${id}`);
      setDocuments((prev) => prev.filter((doc) => doc.id !== id));
      showToast('Document deleted successfully.');
      return true;
    } catch (error) {
      showToast(getApiError(error, 'Failed to delete document.'), 'error');
      return false;
    }
  };

  const downloadDocument = async (document) => {
    try {
      const response = await api.get(`/api/documents/${document.id}/download`, {
        responseType: 'blob',
      });

      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = window.document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', document.title);
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
      showToast('Download started.');
      return true;
    } catch (error) {
      showToast(getApiError(error, 'Failed to download document.'), 'error');
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        user,
        login,
        logout,
        toastMessage,
        showToast,
        isLoadingData,
        fetchDashboardData,
        dashboardStats,
        leads,
        columns,
        addLead,
        updateLead,
        deleteLead,
        campaigns,
        addCampaign,
        updateCampaign,
        deleteCampaign,
        documents,
        uploadDocument,
        updateDocument,
        deleteDocument,
        downloadDocument,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
