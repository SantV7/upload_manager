import React from 'react';
import type { Document } from '../../../types/document_types';
import { DocumentRow } from '../DocumentRow/DocumentRow';
import styles from './DocumentTable.module.css';
import { CalendarRange, FilePlus2, Files, LoaderCircle, Search } from 'lucide-react';
import { Button } from '../../UI/Button/Button';

interface DocumentTableProps {
  documents: Document[];
  onSelectDocument: (doc: Document) => void;
  selectedId?: string;
  onDelete: (id: string) => void;
  onEdit: (doc: Document) => void;
  onAddComment: (content: string) => void;
  searchTerm: string;
  onOpenUpload: () => void;
  isLoading: boolean;
}

export const DocumentTable: React.FC<DocumentTableProps> = ({ 
  documents, 
  onSelectDocument, 
  selectedId, 
  onDelete, 
  onEdit,
  onAddComment,
  searchTerm,
  onOpenUpload,
  isLoading
}) => {
  return (
    <div className={styles.table}>
      <div className={styles.header}>
        <span>Arquivo</span>
        <span className={styles.dateHeading}><CalendarRange className={styles.icon_date} size={16}/> Data de envio</span>
      </div>
      <div className={styles.body}>
        {isLoading ? (
          <div className={styles.loadingState}>
            <LoaderCircle size={20} />
            <span>Carregando biblioteca...</span>
          </div>
        ) : documents.length > 0 ? documents.map((doc) => (
          <DocumentRow 
            key={doc.id} 
            document={doc} 
            isSelected={doc.id === selectedId} 
            onSelect={onSelectDocument}
            onDelete={onDelete}
            onEdit={onEdit}
            onAddComment={onAddComment}
          />
        )) : (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>
              {searchTerm ? <Search size={22} /> : <Files size={22} />}
            </span>
            <h3>{searchTerm ? 'Nenhum resultado encontrado' : 'Sua biblioteca está pronta'}</h3>
            <p>
              {searchTerm
                ? `Não encontramos documentos para “${searchTerm}”. Tente outro termo.`
                : 'Envie seu primeiro documento para começar a organizar seus arquivos e comentários.'}
            </p>
            {searchTerm ? (
              <span className={styles.searchHint}>Dica: confira a ortografia ou tente uma busca mais curta.</span>
            ) : (
              <Button variant="primary" onClick={onOpenUpload}>
                <FilePlus2 size={17} />
                Enviar primeiro documento
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
