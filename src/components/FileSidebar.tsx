import React, { useState } from 'react';
import {
  Folder,
  FolderOpen,
  FileText,
  FileCode,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw
} from 'lucide-react';

export interface DirectoryFileItem {
  id: string;
  name: string;
  relativePath?: string;
  nativePath?: string;
  handle?: FileSystemFileHandle;
  file?: File;
  isMarkdown: boolean;
  size?: number;
  mtime?: Date | null;
  birthtime?: Date | null;
}

interface FileSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  dirName: string | null;
  files: DirectoryFileItem[];
  activeFileId: string | null;
  onSelectFile: (fileItem: DirectoryFileItem) => void;
  onOpenDirectory: () => void;
  onRefresh?: () => void;
}

function formatFileSize(bytes?: number): string {
  if (bytes === undefined || bytes === null || isNaN(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb >= 10 ? Math.round(kb) : kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

function formatFileDate(date?: Date | null): string {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';

  const now = new Date();
  const isSameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  const pad = (n: number) => n.toString().padStart(2, '0');
  const timeStr = `${pad(d.getHours())}:${pad(d.getMinutes())}`;

  if (isSameDay) {
    return timeStr;
  }

  const isSameYear = d.getFullYear() === now.getFullYear();
  const dateStr = isSameYear
    ? `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  return `${dateStr} ${timeStr}`;
}

export const FileSidebar: React.FC<FileSidebarProps> = ({
  isOpen,
  onToggle,
  dirName,
  files,
  activeFileId,
  onSelectFile,
  onOpenDirectory,
  onRefresh
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFiles = files.filter((f) =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) {
    return (
      <aside
        style={{
          width: '42px',
          borderRight: '1px solid var(--border)',
          backgroundColor: 'var(--bg-toolbar)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '10px 0',
          gap: '8px',
          transition: 'width 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          flexShrink: 0,
          userSelect: 'none',
        }}
      >
        <button
          onClick={onToggle}
          style={{
            width: '30px',
            height: '30px',
            borderRadius: '6px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--btn-bg)',
            color: 'var(--text-main)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
          title="Open Files Sidebar"
        >
          <ChevronRight size={16} />
        </button>
        <button
          onClick={onOpenDirectory}
          style={{
            width: '30px',
            height: '30px',
            borderRadius: '6px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--btn-bg)',
            color: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
          title="Choose Directory"
        >
          <FolderOpen size={16} />
        </button>
      </aside>
    );
  }

  return (
    <aside
      style={{
        width: '280px',
        borderRight: '1px solid var(--border)',
        backgroundColor: 'var(--bg-toolbar)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        flexShrink: 0,
        userSelect: 'none',
        transition: 'width 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Sidebar Header */}
      <div
        style={{
          padding: '10px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
          <Folder size={17} style={{ color: 'var(--accent)', flexShrink: 0 }} />
          <span
            style={{
              fontSize: '13px',
              fontWeight: 700,
              color: 'var(--text-main)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
            title={dirName || 'No Folder Selected'}
          >
            {dirName || 'Workspace'}
          </span>
          {files.length > 0 && (
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: '10px',
                backgroundColor: 'var(--accent-glow, rgba(2, 132, 199, 0.12))',
                color: 'var(--accent, #0284c7)',
                border: '1px solid var(--border)',
                flexShrink: 0,
                lineHeight: '1.4',
              }}
              title={`${files.length} document${files.length === 1 ? '' : 's'}`}
            >
              {files.length}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {onRefresh && (
            <button
              onClick={onRefresh}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
              }}
              title="Refresh Directory"
            >
              <RefreshCw size={13} />
            </button>
          )}
          <button
            onClick={onToggle}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Collapse Sidebar"
          >
            <ChevronLeft size={16} />
          </button>
        </div>
      </div>

      {/* Directory Actions bar */}
      <div
        style={{
          padding: '8px 12px',
          display: 'flex',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <button
          onClick={onOpenDirectory}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '12px',
            padding: '6px 8px',
            borderRadius: '6px',
            backgroundColor: 'var(--btn-bg)',
            border: '1px solid var(--border)',
            color: 'var(--text-main)',
            cursor: 'pointer',
            fontWeight: 500,
          }}
          title="Select Directory / Folder"
        >
          <FolderOpen size={14} style={{ color: 'var(--accent)' }} />
          <span>Select Folder</span>
        </button>
      </div>

      {/* Search Filter */}
      {files.length > 0 && (
        <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'var(--btn-bg)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              padding: '4px 8px',
              gap: '6px',
            }}
          >
            <Search size={13} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search files..."
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-main)',
                fontSize: '12px',
              }}
            />
          </div>
        </div>
      )}

      {/* File List */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '6px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
        }}
      >
        {files.length === 0 ? (
          <div
            style={{
              padding: '32px 16px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <FolderOpen size={28} style={{ opacity: 0.4 }} />
            <span>No folder opened</span>
            <button
              onClick={onOpenDirectory}
              style={{
                fontSize: '12px',
                padding: '6px 12px',
                borderRadius: '6px',
                backgroundColor: 'var(--btn-bg)',
                border: '1px solid var(--border)',
                color: 'var(--accent)',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Open Directory
            </button>
          </div>
        ) : filteredFiles.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
            No matching files
          </div>
        ) : (
          filteredFiles.map((f, index) => {
            const isActive = f.id === activeFileId;
            const sizeStr = formatFileSize(f.size);
            const dateStr = formatFileDate(f.mtime || f.birthtime);
            const hasMeta = Boolean(sizeStr || dateStr);

            const tooltip = [
              f.name,
              sizeStr ? `Size: ${sizeStr}` : '',
              f.mtime ? `Modified: ${new Date(f.mtime).toLocaleString()}` : '',
              f.birthtime ? `Created: ${new Date(f.birthtime).toLocaleString()}` : '',
            ]
              .filter(Boolean)
              .join('\n');

            return (
              <button
                key={f.id}
                onClick={() => onSelectFile(f)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 8px',
                  borderRadius: '6px',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  backgroundColor: isActive ? 'var(--accent-glow)' : 'transparent',
                  color: isActive ? 'var(--accent)' : 'var(--text-main)',
                  fontWeight: isActive ? 600 : 400,
                  fontSize: '12px',
                  width: '100%',
                  outline: 'none',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.04)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                }}
                title={tooltip}
              >
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    minWidth: '20px',
                    height: '20px',
                    padding: '0 4px',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isActive ? 'var(--accent)' : 'var(--btn-bg)',
                    color: isActive ? '#ffffff' : 'var(--text-muted)',
                    border: '1px solid var(--border)',
                    flexShrink: 0,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                  title={`#${index + 1}`}
                >
                  {index + 1}
                </span>
                {f.isMarkdown ? (
                  <FileText size={15} style={{ flexShrink: 0, color: isActive ? 'var(--accent)' : 'var(--text-muted)' }} />
                ) : (
                  <FileCode size={15} style={{ flexShrink: 0, color: 'var(--text-muted)' }} />
                )}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: 0,
                    flex: 1,
                    gap: '1px',
                  }}
                >
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontSize: '12px',
                      lineHeight: '1.3',
                    }}
                  >
                    {f.name}
                  </span>
                  {hasMeta && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px',
                        fontSize: '10.5px',
                        color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                        opacity: isActive ? 0.9 : 0.75,
                        lineHeight: '1.2',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        marginTop: '1px',
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', fontVariantNumeric: 'tabular-nums' }}>
                        {dateStr || '--'}
                      </span>
                      {sizeStr && (
                        <span style={{ flexShrink: 0, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                          {sizeStr}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      {files.length > 0 && (
        <div
          style={{
            padding: '6px 12px',
            borderTop: '1px solid var(--border)',
            fontSize: '11px',
            color: 'var(--text-muted)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>{files.length} items</span>
          <span>{files.filter((f) => f.isMarkdown).length} markdown</span>
        </div>
      )}
    </aside>
  );
};
