import React, { useState, useContext, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Globe, Search, Camera, TrendingUp, MoreVertical, Edit2, Play, Pause, Trash2 } from 'lucide-react';
import { StandardModal } from '../components/ui/StandardModal';
import { AppContext } from '../context/AppContext';



const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const rowVariants = {
  hidden: { y: 10, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.3 } }
};

const getStatusStyles = (status) => {
  switch(status) {
    case 'Active': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Paused': return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Completed': return 'bg-slate-100 text-slate-600 border-slate-200';
    default: return 'bg-slate-50 text-slate-900 border-slate-200';
  }
};

export function Campaigns() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { campaigns, addCampaign, deleteCampaign, updateCampaign } = useContext(AppContext);
  const [formData, setFormData] = useState({
    name: '',
    platform: 'Google Search',
    budget: '',
    spend_progress: '',
    status: 'Active',
  });
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const tableRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (tableRef.current && !tableRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const openNewModal = () => {
    setEditingId(null);
    setFormData({
      name: '',
      platform: 'Google Search',
      budget: '',
      spend_progress: '',
      status: 'Active',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (campaign) => {
    setEditingId(campaign.id);
    setFormData({
      name: campaign.name,
      platform: campaign.platform,
      budget: campaign.budget,
      spend_progress: campaign.spend_progress ?? campaign.spent ?? 0,
      status: campaign.status,
    });
    setIsModalOpen(true);
    setActiveDropdown(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = editingId
      ? await updateCampaign(editingId, formData)
      : await addCampaign(formData);

    if (success) {
      setIsModalOpen(false);
    }
  };

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Campaign Management</h2>
        <motion.button 
          onClick={openNewModal}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-lg text-white transition-colors duration-200 shadow-sm"
        >
          <Plus size={18} className="text-white" />
          <span className="font-medium text-sm">New Campaign</span>
        </motion.button>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 p-5 border-b border-slate-200 bg-slate-50 text-sm font-medium text-slate-500 uppercase tracking-wider">
          <div className="col-span-4">Campaign Name</div>
          <div className="col-span-2">Platform</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-3">Spend Progress</div>
          <div className="col-span-1 text-right">Actions</div>
        </div>

        {/* Table Body */}
        <div className="divide-y divide-slate-100 pb-24" ref={tableRef}>
          <AnimatePresence>
            {campaigns.map((campaign) => {
              const budget = Number(campaign.budget) || 0;
              const spendProgress = Number(campaign.spend_progress) || 0;
              const percentage =
                budget > 0
                  ? Math.min((spendProgress / budget) * 100, 100)
                  : 0;

              return (
                <motion.div 
                  key={campaign.id}
                  variants={rowVariants}
                  exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                  whileHover={{ backgroundColor: '#f8fafc' }}
                  className="grid grid-cols-12 gap-4 p-5 items-center transition-colors duration-200 group relative"
                >
                {/* Name */}
                <div className="col-span-4 flex items-center space-x-3">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 opacity-50 group-hover:opacity-100 transition-opacity" />
                  <span className="font-semibold text-slate-900 truncate">{campaign.name}</span>
                </div>

                {/* Platform */}
                <div className="col-span-2 flex items-center space-x-2 text-slate-600">
                  <campaign.icon size={16} />
                  <span className="text-sm">{campaign.platform}</span>
                </div>

                {/* Status */}
                <div className="col-span-2">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getStatusStyles(campaign.status)}`}>
                    {campaign.status}
                  </span>
                </div>

                {/* Progress */}
                <div className="col-span-3 pr-6">
                  <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                    <span>${spendProgress.toLocaleString()}</span>
                    <span>${budget.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-[width] duration-500 ease-out"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="col-span-1 flex justify-end">
                  <button 
                    onClick={() => setActiveDropdown(activeDropdown === campaign.id ? null : campaign.id)}
                    className="text-slate-400 hover:text-slate-900 transition-colors p-2 rounded-full hover:bg-slate-100"
                  >
                    <MoreVertical size={18} />
                  </button>

                  <AnimatePresence>
                    {activeDropdown === campaign.id && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-8 top-10 mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-[100] overflow-hidden"
                      >
                        <button 
                          onClick={() => openEditModal(campaign)}
                          className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                        >
                          <Edit2 size={16} />
                          <span>Edit Campaign</span>
                        </button>
                        <button 
                          onClick={async () => {
                            await updateCampaign(campaign.id, {
                              status: campaign.status === 'Active' ? 'Paused' : 'Active',
                            });
                            setActiveDropdown(null);
                          }}
                          className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                        >
                          {campaign.status === 'Active' ? <Pause size={16} /> : <Play size={16} />}
                          <span>{campaign.status === 'Active' ? 'Pause' : 'Activate'}</span>
                        </button>
                        <div className="h-px bg-slate-100 my-1" />
                        <button 
                          onClick={async () => {
                            await deleteCampaign(campaign.id);
                            setActiveDropdown(null);
                          }}
                          className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 size={16} />
                          <span>Delete</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

              </motion.div>
            );
          })}
          </AnimatePresence>
        </div>
      </div>

      {/* Standard Form Modal */}
      <StandardModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingId ? "Edit Campaign" : "Create New Campaign"}
      >
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Campaign Name</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="e.g. Q4 Holiday Promo"
              required
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Platform</label>
              <select 
                value={formData.platform}
                onChange={(e) => setFormData({...formData, platform: e.target.value})}
                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer"
              >
                <option value="Google Search">Google Search</option>
                <option value="Facebook Ads">Facebook Ads</option>
                <option value="Instagram">Instagram</option>
                <option value="LinkedIn Ads">LinkedIn Ads</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Budget ($)</label>
              <input 
                type="number" 
                min="0"
                step="0.01"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                placeholder="5000"
                required
                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              />
            </div>
            {editingId && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Spend Progress ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.spend_progress}
                    onChange={(e) =>
                      setFormData({ ...formData, spend_progress: e.target.value })
                    }
                    placeholder="0"
                    required
                    className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Paused">Paused</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </>
            )}
          </div>
          
          <div className="pt-4 flex justify-end space-x-3 border-t border-slate-200">
            <button 
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <motion.button 
              whileHover={{ scale: 1.01 }}
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm font-medium text-white shadow-sm transition-all"
            >
              {editingId ? "Save Changes" : "Launch Campaign"}
            </motion.button>
          </div>
        </form>
      </StandardModal>

    </motion.div>
  );
}
