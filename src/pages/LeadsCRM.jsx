import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Plus, Calendar } from 'lucide-react';
import { StandardModal } from '../components/ui/StandardModal';
import { AppContext } from '../context/AppContext';
import { LEAD_SOURCES, LEAD_STATUSES } from '../lib/apiHelpers';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const columnVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.4, ease: 'easeOut' } },
};

const emptyForm = {
  name: '',
  email: '',
  source: 'Facebook Ads',
  status: 'New Leads',
};

export function LeadsCRM() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { columns, addLead, updateLead } = useContext(AppContext);
  const [formData, setFormData] = useState(emptyForm);

  const openAddModal = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (lead) => {
    setEditingId(lead.id);
    setFormData({
      name: lead.name,
      email: lead.email || '',
      source: lead.source,
      status: lead.status,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      source: formData.source,
      status: formData.status,
    };

    const success = editingId
      ? await updateLead(editingId, payload)
      : await addLead(payload);

    setIsSubmitting(false);

    if (success) {
      setIsModalOpen(false);
      setEditingId(null);
      setFormData(emptyForm);
    }
  };

  return (
    <motion.div
      className="space-y-6 h-full flex flex-col"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">
            Lead Pipeline
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Manage and track your incoming leads
          </p>
        </div>
        <motion.button
          onClick={openAddModal}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-lg text-white transition-colors duration-200 shadow-sm"
        >
          <Plus size={18} />
          <span className="font-medium text-sm">Add New Lead</span>
        </motion.button>
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex space-x-6 min-w-max h-full">
          {columns.map((col) => (
            <motion.div
              key={col.id}
              variants={columnVariants}
              className={`w-80 flex flex-col bg-slate-50 rounded-2xl border border-slate-200 border-t-[3px] ${col.border}`}
            >
              <div className="p-4 flex items-center justify-between border-b border-slate-200">
                <div className="flex items-center space-x-3">
                  <h3 className="font-semibold text-slate-900">{col.title}</h3>
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 text-xs font-medium text-slate-700">
                    {col.count}
                  </span>
                </div>
              </div>

              <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                {col.leads.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">
                    No leads in this stage
                  </p>
                ) : (
                  col.leads.map((lead) => (
                    <motion.div
                      key={lead.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => openEditModal(lead)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openEditModal(lead);
                        }
                      }}
                      whileHover={{
                        scale: 1.01,
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      }}
                      className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm cursor-pointer transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                            <span className="text-xs font-bold text-indigo-700">
                              {lead.initials}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900 leading-none">
                              {lead.name}
                            </h4>
                            {lead.email ? (
                              <span className="text-xs text-slate-500 mt-1 block truncate max-w-[180px]">
                                {lead.email}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400 italic mt-1 block">
                                No email provided
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 mt-4 pt-4 border-t border-slate-100">
                        <div className="flex items-center text-xs text-slate-500">
                          <div className="w-2 h-2 rounded-full bg-slate-300 mr-2 group-hover:bg-indigo-500 transition-colors" />
                          {lead.source}
                        </div>
                        <div className="flex items-center text-xs text-slate-500">
                          <Calendar size={12} className="mr-2 shrink-0" />
                          {lead.date}
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <StandardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Lead' : 'Add New Lead'}
      >
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Lead Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Acme Corp"
              required
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Email Address{' '}
              <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="contact@company.com"
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Source
              </label>
              <select
                value={formData.source}
                onChange={(e) =>
                  setFormData({ ...formData, source: e.target.value })
                }
                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer"
              >
                {LEAD_SOURCES.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer"
              >
                {LEAD_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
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
              disabled={isSubmitting}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-lg text-sm font-medium text-white shadow-sm transition-colors"
            >
              {isSubmitting
                ? 'Saving...'
                : editingId
                  ? 'Save Changes'
                  : 'Save Lead'}
            </motion.button>
          </div>
        </form>
      </StandardModal>
    </motion.div>
  );
}
