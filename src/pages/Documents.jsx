import React, { useState, useContext, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, FileText, FileSpreadsheet, Download, UploadCloud, Trash2, Edit } from 'lucide-react';
import { cn } from '../lib/utils';
import { StandardModal } from '../components/ui/StandardModal';
import { AppContext } from '../context/AppContext';

const filters = ['All Files', 'Invoices', 'Contracts', 'Reports'];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.4, ease: 'easeOut' } },
};

export function Documents() {
  const [activeFilter, setActiveFilter] = useState('All Files');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    documents,
    uploadDocument,
    deleteDocument,
    updateDocument,
    downloadDocument,
    isLoadingData,
    showToast,
  } = useContext(AppContext);
  const [formData, setFormData] = useState({ title: '', type: 'Report' });
  const [editingId, setEditingId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFileName, setSelectedFileName] = useState('');
  const fileInputRef = useRef(null);
  const selectedFileRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      selectedFileRef.current = file;
      setSelectedFile(file);
      setSelectedFileName(file.name);
      if (!formData.title) {
        setFormData((prev) => ({
          ...prev,
          title: file.name.replace(/\.[^/.]+$/, ''),
        }));
      }
    } else {
      selectedFileRef.current = null;
      setSelectedFile(null);
      setSelectedFileName('');
    }
  };

  const openNewModal = () => {
    setEditingId(null);
    setFormData({ title: '', type: 'Report' });
    selectedFileRef.current = null;
    setSelectedFile(null);
    setSelectedFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsModalOpen(true);
  };

  const openEditModal = (doc) => {
    setEditingId(doc.id);
    setFormData({ title: doc.title, type: doc.type });
    selectedFileRef.current = null;
    setSelectedFile(null);
    setSelectedFileName('');
    setIsModalOpen(true);
  };

  const resolveSelectedFile = () =>
    selectedFileRef.current ?? fileInputRef.current?.files?.[0] ?? selectedFile;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    let success = false;
    if (editingId) {
      success = await updateDocument(editingId, formData);
    } else {
      const file = resolveSelectedFile();
      if (!file || !(file instanceof File)) {
        showToast('Please select a file to upload.', 'error');
        setIsSubmitting(false);
        return;
      }
      success = await uploadDocument(formData, file);
    }

    setIsSubmitting(false);
    if (success) {
      setIsModalOpen(false);
      selectedFileRef.current = null;
      setSelectedFile(null);
      setSelectedFileName('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async (id) => {
    await deleteDocument(id);
  };

  const filteredDocs =
    activeFilter === 'All Files'
      ? documents
      : documents.filter(
          (doc) =>
            doc.type === activeFilter ||
            (activeFilter === 'Reports' && doc.type === 'Report') ||
            (activeFilter === 'Invoices' && doc.type === 'Invoice') ||
            (activeFilter === 'Contracts' && doc.type === 'Contract')
        );

  return (
    <motion.div
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">
            Document Center
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Securely manage and share client files
          </p>
        </div>
        <motion.button
          onClick={openNewModal}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-lg text-white transition-colors duration-200 shadow-sm"
        >
          <Plus size={18} className="text-white" />
          <span className="font-medium text-sm">Upload File</span>
        </motion.button>
      </div>

      <div className="inline-flex p-1 space-x-1 bg-slate-100 border border-slate-200 rounded-lg">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={cn(
              'px-5 py-2 rounded-md text-sm font-medium transition-all duration-200',
              activeFilter === filter
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            )}
          >
            {filter}
          </button>
        ))}
      </div>

      {isLoadingData ? (
        <p className="text-sm text-slate-500">Loading documents...</p>
      ) : (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredDocs.map((doc) => {
              const Icon = doc.icon || FileText;
              return (
                <motion.div
                  layout
                  initial="hidden"
                  animate="show"
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  key={doc.id}
                  variants={cardVariants}
                  whileHover={{ scale: 1.01 }}
                  className="group relative bg-white border border-slate-200 rounded-2xl p-5 flex flex-col transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div
                      className={`p-3 rounded-xl bg-slate-50 border border-slate-100 ${doc.color}`}
                    >
                      <Icon size={28} />
                    </div>

                    <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-2 absolute top-5 right-5 transition-opacity duration-300">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.1 }}
                        onClick={() => handleDelete(doc.id)}
                        className="p-2 rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 size={16} />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.1 }}
                        onClick={() => openEditModal(doc)}
                        className="p-2 rounded-full text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                      >
                        <Edit size={16} />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.1 }}
                        onClick={() => downloadDocument(doc)}
                        className="p-2 rounded-full text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                      >
                        <Download size={16} />
                      </motion.button>
                    </div>
                  </div>

                  <div className="mt-auto">
                    <h4
                      className="text-slate-900 group-hover:text-indigo-600 font-medium text-base truncate mb-1 transition-colors"
                      title={doc.title}
                    >
                      {doc.title}
                    </h4>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{doc.date}</span>
                      <span>{doc.size}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      <StandardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Document' : 'Upload Document'}
      >
        <form className="space-y-6" onSubmit={handleSubmit}>
          {!editingId && (
            <>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                className="hidden"
              />
              <motion.div
                onClick={() => fileInputRef.current?.click()}
                whileHover={{ scale: 1.01 }}
                className="border-2 border-dashed border-slate-300 bg-slate-50 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-200 hover:border-indigo-400 hover:bg-indigo-50 group"
              >
                <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                  <UploadCloud size={24} className="text-indigo-500" />
                </div>
                {selectedFileName ? (
                  <p className="text-indigo-600 font-medium mb-1 truncate max-w-[250px]">
                    {selectedFileName}
                  </p>
                ) : (
                  <p className="text-slate-900 font-medium mb-1">
                    Click or drag file to this area to upload
                  </p>
                )}
                <p className="text-xs text-slate-500">
                  PDF, Word, JPG or PNG — max 10 MB
                </p>
              </motion.div>
            </>
          )}

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Document Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="e.g. Q3 SEO Strategy"
                required
                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Document Type
              </label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all cursor-pointer"
              >
                <option value="Report">Report</option>
                <option value="Invoice">Invoice</option>
                <option value="Contract">Contract</option>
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
                  : 'Upload File'}
            </motion.button>
          </div>
        </form>
      </StandardModal>
    </motion.div>
  );
}
