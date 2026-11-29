
import { Button } from '../../components/UI/Button/Button';
import styles from './Sidebar.module.css';
import { ShipCargo, UploadCloud, FolderOpen, DiamondPlus, ShieldCheck } from 'lucide-react';

interface SidebarProps {
  onOpenUpload: () => void;
  activeTab: 'dashboard' | 'upload' | 'documents';
  setActiveTab: (tab: 'dashboard' | 'upload' | 'documents') => void;
  totalDocuments: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  onOpenUpload, 
  activeTab, 
  setActiveTab, 
  totalDocuments 
}) => {

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.brand}>
          <span className={styles.logoIcon}><ShipCargo size={19} /></span>
          <div className={styles.brandCopy}>
            <h1>DocumentFlow</h1>
            <span>WORKSPACE</span>
          </div>
        </div>
      </div>

      <div className={styles.actionTop}>
        <Button variant="primary" onClick={onOpenUpload}>
          <DiamondPlus size={18} /> Novo documento
        </Button>
      </div>
      
      <nav className={styles.nav}>

        <button 
          onClick={() => {
            setActiveTab('upload');
            onOpenUpload();
          }}
          className={`${styles.navItem} ${activeTab === 'upload' ? styles.active : ''}`}
        >
          <UploadCloud size={18} />
          <span>Enviar Documento</span>
        </button>

        <button 
          onClick={() => setActiveTab('documents')}
          className={`${styles.navItem} ${activeTab === 'documents' ? styles.active : ''}`}
        >
          <FolderOpen size={18} />
          <span>Documentos</span>
          <span className={styles.badge}>{totalDocuments}</span>
        </button>


      </nav>

      <div className={styles.sidebarFooter}>
        <span className={styles.footerIcon}><ShieldCheck size={16} /></span>
        <div>
          <strong>Seus arquivos, em segurança</strong>
          <span>Biblioteca pessoal</span>
        </div>
      </div>
    </aside>
  );
};