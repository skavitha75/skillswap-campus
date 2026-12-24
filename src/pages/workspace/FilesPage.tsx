import React, { useState, useRef } from 'react';
import {
  FileText,
  Upload,
  Download,
  FileCode,
  FileArchive,
  Image,
  CheckCircle2,
  Trash2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fileService } from '../../services/backendApi';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { SharedFile } from '../../types';

export const FilesPage: React.FC = () => {
  const { files, projects, uploadRealFile, deleteFile, currentUser, backendMode } = useApp();

  const [selectedProjectId, setSelectedProjectId] = useState<string>('All');
  const [filterType, setFilterType] = useState<string>('All');

  // Upload modal
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProject, setUploadProject] = useState(projects[0]?.id || '');
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredFiles = files.filter(f => {
    if (selectedProjectId !== 'All' && f.projectId !== selectedProjectId) return false;
    if (filterType !== 'All' && f.type !== filterType) return false;
    return true;
  });

  const getFileIcon = (type: SharedFile['type']) => {
    switch (type) {
      case 'PDF':
        return <FileText className="w-5 h-5 text-rose-500" />;
      case 'ZIP':
        return <FileArchive className="w-5 h-5 text-amber-500" />;
      case 'IMAGE':
        return <Image className="w-5 h-5 text-indigo-500" />;
      case 'CODE':
        return <FileCode className="w-5 h-5 text-emerald-500" />;
      default:
        return <FileText className="w-5 h-5 text-slate-400" />;
    }
  };

  const handleDownload = async (file: SharedFile) => {
    setErrorMessage(null);
    if (!backendMode || !/^\d+$/.test(file.id)) {
      setToastMessage(`Demo preview: "${file.name}" is only available when connected to the backend.`);
      setTimeout(() => setToastMessage(null), 2500);
      return;
    }
    setDownloadingId(file.id);
    try {
      const { blob, filename } = await fileService.downloadBlob(file.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setToastMessage(`Downloaded "${file.name}".`);
      setTimeout(() => setToastMessage(null), 2500);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to download file.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = async (file: SharedFile) => {
    setErrorMessage(null);
    setDeletingId(file.id);
    try {
      await deleteFile(file.id);
      setToastMessage(`Deleted "${file.name}".`);
      setTimeout(() => setToastMessage(null), 2500);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to delete file.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const targetProjectId = uploadProject || projects[0]?.id;
    if (!selectedFile || !targetProjectId) {
      setErrorMessage('Please choose a file and a project.');
      return;
    }

    setUploading(true);
    try {
      const saved = await uploadRealFile(targetProjectId, selectedFile);
      setIsUploadOpen(false);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setToastMessage(`File "${saved.name}" uploaded to workspace resources.`);
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shared Files & Resources"
        description="Access and exchange architecture blueprints, dataset samples, hardware schematics, and testing reports."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Workspace' },
          { label: 'Files' }
        ]}
        action={
          <Button
            size="sm"
            icon={<Upload className="w-4 h-4" />}
            onClick={() => setIsUploadOpen(true)}
          >
            Upload File
          </Button>
        }
      />

      {toastMessage && (
        <div className="p-3 bg-emerald-500/[0.12] border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 bg-rose-500/[0.12] border border-rose-400/30 text-rose-200 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Filter bar */}
      <div className="glass-surface rounded-2xl p-4  flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-200">Project:</label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] focus:outline-none focus:border-violet-400"
            >
              <option value="All">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title.split(':')[0]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-200">Format:</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] focus:outline-none focus:border-violet-400"
            >
              <option value="All">All Formats</option>
              <option value="PDF">PDF Documents</option>
              <option value="ZIP">ZIP Archives</option>
              <option value="DOCX">Word Docs</option>
              <option value="IMAGE">Images</option>
              <option value="CODE">Source Code</option>
            </select>
          </div>
        </div>

        <span className="text-2xs text-slate-400 font-mono">
          {filteredFiles.length} files available
        </span>
      </div>

      {/* Files Grid / List */}
      <div className="glass-surface rounded-2xl divide-y divide-white/[0.07]  overflow-hidden">
        {filteredFiles.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No files found matching the selected filters.
          </div>
        ) : (
          filteredFiles.map((file) => (
            <div
              key={file.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] shrink-0">
                  {getFileIcon(file.type)}
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-white leading-snug">
                    {file.name}
                  </h4>
                  <div className="flex items-center gap-2 text-2xs text-slate-400 mt-1 flex-wrap font-mono">
                    <span className="font-semibold text-slate-200">{file.type}</span>
                    <span>·</span>
                    <span>{file.size}</span>
                    <span>·</span>
                    <span>Uploaded by {file.uploadedByName}</span>
                    <span>·</span>
                    <span>{file.uploadedAt}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={downloadingId === file.id}
                  onClick={() => handleDownload(file)}
                  icon={
                    downloadingId === file.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )
                  }
                >
                  {downloadingId === file.id ? 'Downloading...' : 'Download'}
                </Button>
                {(file.uploadedBy === currentUser.id ||
                  projects.find((p) => p.id === file.projectId)?.leadId === currentUser.id ||
                  currentUser.role === 'ROLE_ADMIN') && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={deletingId === file.id}
                    onClick={() => handleDelete(file)}
                    icon={<Trash2 className="w-3.5 h-3.5 text-rose-400" />}
                  >
                    Delete
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Modal */}
      {isUploadOpen && (
        <Modal
          isOpen={true}
          onClose={() => {
            setIsUploadOpen(false);
            setSelectedFile(null);
          }}
          title="Share Project Document"
          description="Upload a real technical document, diagram, image, or code archive to the project workspace."
        >
          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Choose File (max 10 MB) *
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt,.md,.csv,.json,.zip,.png,.jpg,.jpeg,.webp,.svg,.py,.js,.ts,.tsx,.java,.sql"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] text-slate-200 file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-violet-600/80 file:text-white hover:file:bg-violet-500 cursor-pointer"
                required
              />
              {selectedFile && (
                <p className="text-2xs text-slate-400 mt-1.5 font-mono">
                  Selected: {selectedFile.name} ({Math.max(1, Math.round(selectedFile.size / 1024))} KB)
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Attach to Project
              </label>
              <select
                value={uploadProject || projects[0]?.id || ''}
                onChange={(e) => setUploadProject(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] text-slate-100 focus:outline-none focus:border-violet-400"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#120d26] text-slate-100">
                    {p.title.split(':')[0]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsUploadOpen(false);
                  setSelectedFile(null);
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={uploading || !selectedFile}
                icon={uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              >
                {uploading ? 'Uploading...' : 'Upload File'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
