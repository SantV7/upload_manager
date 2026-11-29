import React, { useEffect, useState } from 'react';
import type { Document } from '../../types/document_types';
import { api } from '../../services/API';
import { Sidebar } from '../../app/sidebar/Sidebar';
import { DocumentTable } from '../../components/Documents/DocumentTable/DocumentTable';
import { UploadDocumentModal } from '../../components/Upload/UploadDocumentModal';
import { Button } from '../../components/UI/Button/Button';
import { AlertCircle, Download, FileText, MessageSquareText, Search, Upload, Files, CalendarDays, RotateCw } from 'lucide-react';
import styles from './Documents.module.css';

export const DocumentsPage: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'upload' | 'documents'>('documents');

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Document | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const filteredDocuments = documents.filter((doc) =>
    `${doc.title} ${getCleanFileName(doc.filePath)}`
      .toLocaleLowerCase('pt-BR')
      .includes(searchTerm.trim().toLocaleLowerCase('pt-BR'))
  );
  const totalComments = documents.reduce((total, doc) => total + (doc.comments?.length ?? 0), 0);
  const latestDocument = documents.reduce<Document | null>((latest, doc) =>
    !latest || new Date(doc.createdAt) > new Date(latest.createdAt) ? doc : latest
  , null);
  const visibleSelectedDoc = filteredDocuments.find((doc) => doc.id === selectedDoc?.id) ?? null;

  const loadDocuments = async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await api.getDocuments();
      setDocuments(data);
      if (data.length > 0) {
        const currentSelectedId = selectedDoc?.id || data[0].id;
        const found = data.find(d => d.id === currentSelectedId) || data[0];
        const fullDoc = await api.getDocumentById(found.id);
        setSelectedDoc(fullDoc);
      } else {
        setSelectedDoc(null);
      }
    } catch (error) {
      console.error(error);
      setLoadError('Não foi possível carregar os documentos. Verifique se a API está disponível e tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const loadInitialDocuments = async () => {
      try {
        const data = await api.getDocuments();
        setDocuments(data);

        if (data.length > 0) {
          const fullDoc = await api.getDocumentById(data[0].id);
          setSelectedDoc(fullDoc);
        }
        setLoadError('');
      } catch (error) {
        console.error(error);
        setLoadError('Não foi possível carregar os documentos. Verifique se a API está disponível e tente novamente.');
      } finally {
        setIsLoading(false);
      }
    };

    void loadInitialDocuments();
  }, []);

  const handleSelectDoc = async (doc: Document) => {
    try {
      const fullDoc = await api.getDocumentById(doc.id);
      setSelectedDoc(fullDoc);
      setDocuments((currentDocuments) => currentDocuments.map((item) =>
        item.id === fullDoc.id ? { ...item, comments: fullDoc.comments } : item
      ));
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteDocument(id);
      const remaining = documents.filter(doc => doc.id !== id);
      setDocuments(remaining);
      if (selectedDoc?.id === id) {
        if (remaining.length > 0) {
          const fullDoc = await api.getDocumentById(remaining[0].id);
          setSelectedDoc(fullDoc);
        } else {
          setSelectedDoc(null);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditClick = (doc: Document) => {
    setEditingDoc(doc);
    setNewTitle(doc.title);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc || !newTitle.trim()) return;

    try {
      await api.updateDocument(editingDoc.id, newTitle);
      const fullDoc = await api.getDocumentById(editingDoc.id);
      setDocuments(documents.map(d => d.id === editingDoc.id ? fullDoc : d));
      if (selectedDoc?.id === editingDoc.id) {
        setSelectedDoc(fullDoc);
      }
      setIsEditModalOpen(false);
      setEditingDoc(null);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddComment = async (content: string) => {
    if (!selectedDoc) return;
    try {
      await api.addComment(selectedDoc.id, content);
      const fullDoc = await api.getDocumentById(selectedDoc.id);
      setSelectedDoc(fullDoc);
      setDocuments((currentDocuments) => currentDocuments.map((item) =>
        item.id === fullDoc.id ? { ...item, comments: fullDoc.comments } : item
      ));
    } catch (error) {
      console.error(error);
    }
  };

  function getCleanFileName(filePath?: string) {
    if (!filePath) return 'Desconhecido';
    const parts = filePath.split(/[/\\]/);
    const fullName = parts[parts.length - 1];
    const cleanName = fullName.replace(/^\d+-\d+-/, '');
    return cleanName;
  }

  return (
    <div className={styles.container}>
      <Sidebar 
        onOpenUpload={() => setIsModalOpen(true)} 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        totalDocuments={documents.length}
      />
      
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <span className={styles.eyebrow}>ESPAÇO DE TRABALHO / BIBLIOTECA</span>
            <h1>Seus documentos</h1>
            <p>Todos os seus arquivos importantes, organizados em um só lugar.</p>
          </div>
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            <Upload size={17} />
            Enviar documento
          </Button>
        </header>

        <section className={styles.statsGrid} aria-label="Resumo dos documentos">
          <article className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.blueIcon}`}><Files size={19} /></span>
            <div className={styles.statCopy}>
              <span className={styles.statLabel}>Total de documentos</span>
              <strong>{loadError ? '—' : documents.length}</strong>
            </div>
            <span className={styles.statHint}>na biblioteca</span>
          </article>
          <article className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.violetIcon}`}><MessageSquareText size={19} /></span>
            <div className={styles.statCopy}>
              <span className={styles.statLabel}>Comentários</span>
              <strong>{loadError ? '—' : totalComments}</strong>
            </div>
            <span className={styles.statHint}>em todos os arquivos</span>
          </article>
          <article className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.amberIcon}`}><CalendarDays size={19} /></span>
            <div className={styles.statCopy}>
              <span className={styles.statLabel}>Envio mais recente</span>
              <strong className={styles.latestDate}>
                {loadError
                  ? '—'
                  : latestDocument
                  ? new Date(latestDocument.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
                  : '—'}
              </strong>
            </div>
            <span className={styles.statHint}>{loadError ? 'dados indisponíveis' : latestDocument ? latestDocument.title : 'nenhum arquivo ainda'}</span>
          </article>
        </section>

        <div className={styles.libraryHeading}>
          <div>
            <h2>Biblioteca</h2>
            <p>Visualize e gerencie seus arquivos enviados.</p>
          </div>
          <label className={styles.searchBox}>
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar documento..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Buscar documentos"
            />
            {searchTerm && (
              <button type="button" onClick={() => setSearchTerm('')} aria-label="Limpar busca">
                Limpar
              </button>
            )}
          </label>
        </div>

        {loadError ? (
          <div className={styles.errorCard} role="alert">
            <span className={styles.errorIcon}><AlertCircle size={20} /></span>
            <div>
              <h2>Não foi possível carregar sua biblioteca</h2>
              <p>{loadError}</p>
            </div>
            <Button variant="outline" onClick={() => void loadDocuments()}>
              <RotateCw size={15} />
              Tentar novamente
            </Button>
          </div>
        ) : (
        <div className={styles.contentGrid}>
          <div className={styles.tableWrapper}>
            <DocumentTable 
              documents={filteredDocuments}
              onSelectDocument={handleSelectDoc} 
              selectedId={visibleSelectedDoc?.id}
              onDelete={handleDelete}
              onEdit={handleEditClick}
              onAddComment={handleAddComment}
              searchTerm={searchTerm}
              onOpenUpload={() => setIsModalOpen(true)}
              isLoading={isLoading}
            />
          </div>

          <div className={styles.detailsPanel}>
            {visibleSelectedDoc ? (
              <div className={styles.previewCard}>
                <div className={styles.previewIcon}><FileText size={23} /></div>
                <span className={styles.detailEyebrow}>DOCUMENTO SELECIONADO</span>
                <strong className={styles.previewTitle}>{visibleSelectedDoc.title}</strong>
                <div className={styles.fileDetails}>
                  <span className={styles.fileName}>{getCleanFileName(visibleSelectedDoc.filePath)}</span>
                  <span><span>Formato</span><strong>{visibleSelectedDoc.filePath?.split('.').pop()?.toUpperCase() ?? 'ARQUIVO'}</strong></span>
                  <span><span>Adicionado em</span><strong>{new Date(visibleSelectedDoc.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</strong></span>
                  <span><span>Comentários</span><strong>{visibleSelectedDoc.comments?.length ?? 0}</strong></span>
                </div>
                <a className={styles.downloadLink} href={api.getDownloadUrl(visibleSelectedDoc.id)}>
                  <Button variant="outline">
                    <Download size={18} />
                    Baixar arquivo
                  </Button>
                </a>
              </div>
            ) : (
              <div className={styles.noSelection}>
                <span className={styles.emptyPreviewIcon}><FileText size={22} /></span>
                <h3>Nenhum documento selecionado</h3>
                <p>Escolha um arquivo na biblioteca para ver os detalhes e acompanhar os comentários.</p>
                <span className={styles.selectionTip}>Seus detalhes aparecem aqui</span>
              </div>
            )}
          </div>
        </div>
        )}
      </main>

      <UploadDocumentModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={loadDocuments} 
      />

      {isEditModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Editar Título do Documento</h3>
            <form onSubmit={handleSaveEdit}>
              <input 
                type="text" 
                value={newTitle} 
                onChange={(e) => setNewTitle(e.target.value)} 
                className={styles.modalInput}
                autoFocus
              />
              <div className={styles.modalActions}>
                <Button type="button" variant="secondary" onClick={() => setIsEditModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" variant="primary">
                  Salvar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
