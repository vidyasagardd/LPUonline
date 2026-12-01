import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  Code2,
  Eye,
  FileText,
  HelpCircle,
  Highlighter,
  Image as ImageIcon,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Table2,
  Underline,
  Undo2,
  Unlink,
  X,
} from 'lucide-react';
import type { CmsMediaItem } from '../types/cms';
import { stripUnsafeHtmlTags } from '../utils/blogCodec';

interface RichTextEditorProps {
  value: string;
  onChange: (nextHtml: string) => void;
  mediaLibrary?: CmsMediaItem[];
  onInsertFaqBlock?: () => void;
  onOpenPreview?: () => void;
}

const TEXT_COLORS = [
  '#0F172A',
  '#DC2626',
  '#EA580C',
  '#2563EB',
  '#16A34A',
  '#7C3AED',
  '#475569',
];

const HIGHLIGHT_COLORS = [
  'transparent',
  '#FEF08A',
  '#FECACA',
  '#BFDBFE',
  '#BBF7D0',
  '#E9D5FF',
];

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  mediaLibrary = [],
  onInsertFaqBlock,
  onOpenPreview,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<'visual' | 'html'>('visual');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [blockFormat, setBlockFormat] = useState('p');
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [colorPopover, setColorPopover] = useState<'fore' | 'hilite' | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://');
  const [linkText, setLinkText] = useState('');
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [tableDialogOpen, setTableDialogOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [leadFormDialogOpen, setLeadFormDialogOpen] = useState(false);
  const [leadHeadline, setLeadHeadline] = useState('');
  const [leadSubtext, setLeadSubtext] = useState('');
  const [leadButtonText, setLeadButtonText] = useState('');

  // Sync external value changes into contentEditable only when content differs
  useEffect(() => {
    if (mode !== 'visual' || !editorRef.current) return;
    const sanitized = stripUnsafeHtmlTags(value || '');
    if (editorRef.current.innerHTML !== sanitized) {
      editorRef.current.innerHTML = sanitized;
    }
  }, [value, mode]);

  // Close menus on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
        setColorPopover(null);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const wordCount = useMemo(() => {
    const plain = (value || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return plain ? plain.split(' ').length : 0;
  }, [value]);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    } else if (editorRef.current) {
      editorRef.current.focus();
    }
  };

  const emitVisualChange = () => {
    if (!editorRef.current) return;
    const clean = stripUnsafeHtmlTags(editorRef.current.innerHTML);
    onChange(clean);
  };

  const execCmd = (command: string, arg?: string) => {
    if (mode !== 'visual') return;
    restoreSelection();
    document.execCommand(command, false, arg);
    emitVisualChange();
  };

  const insertHtmlAtCursor = (htmlSnippet: string) => {
    if (mode === 'html') {
      onChange(`${value || ''}\n${htmlSnippet}`);
      return;
    }
    restoreSelection();
    if (document.queryCommandSupported?.('insertHTML')) {
      document.execCommand('insertHTML', false, htmlSnippet);
    } else if (editorRef.current) {
      editorRef.current.innerHTML += htmlSnippet;
    }
    emitVisualChange();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const html = e.clipboardData.getData('text/html');
    const plain = e.clipboardData.getData('text/plain');
    if (html) {
      const cleaned = stripUnsafeHtmlTags(html);
      insertHtmlAtCursor(cleaned);
    } else if (plain) {
      const escaped = plain
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br/>');
      insertHtmlAtCursor(escaped);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey && e.key === '0') {
      e.preventDefault();
      setHelpOpen((prev) => !prev);
    }
  };

  const handleBlockChange = (tag: string) => {
    setBlockFormat(tag);
    if (tag === 'p') execCmd('formatBlock', '<p>');
    else if (tag === 'h2') execCmd('formatBlock', '<h2>');
    else if (tag === 'h3') execCmd('formatBlock', '<h3>');
    else if (tag === 'h4') execCmd('formatBlock', '<h4>');
    else if (tag === 'blockquote') execCmd('formatBlock', '<blockquote>');
  };

  const handleInsertLink = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = linkUrl.trim();
    if (!trimmed) return;
    const safeHref =
      trimmed.startsWith('/') ||
      trimmed.startsWith('#') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://')
        ? trimmed
        : `https://${trimmed}`;

    const label = linkText.trim() || safeHref;
    const escapedHref = safeHref.replace(/"/g, '&quot;');
    const escapedLabel = label.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    insertHtmlAtCursor(`<a href="${escapedHref}">${escapedLabel}</a>`);
    setLinkDialogOpen(false);
    setLinkUrl('https://');
    setLinkText('');
  };

  const escapeHtmlText = (raw: string) =>
    raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const openLeadFormModal = () => {
    saveSelection();
    setLeadHeadline('');
    setLeadSubtext('');
    setLeadButtonText('');
    setLeadFormDialogOpen(true);
    setLinkDialogOpen(false);
    setImageDialogOpen(false);
    setTableDialogOpen(false);
    setOpenMenu(null);
  };

  const handleInsertLeadFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalHeading = leadHeadline.trim() || 'Get Free Counseling';
    const finalSubtext = leadSubtext.trim();
    const finalButton = leadButtonText.trim() || 'Apply Now';

    const safeHeading = escapeHtmlText(finalHeading);
    const safeSubtext = escapeHtmlText(finalSubtext);
    const safeButton = escapeHtmlText(finalButton);

    const leadCardHtml = `<div contenteditable="false" data-lead-form="1" data-heading="${safeHeading}" data-subtext="${safeSubtext}" data-button="${safeButton}" class="my-5 rounded-2xl bg-[#0F1F3D] text-white p-6 sm:p-7 relative overflow-hidden shadow-md select-none"><div class="absolute -top-12 -right-10 w-40 h-40 rounded-full bg-rose-500/15 pointer-events-none"></div><span data-remove-lead-form="1" title="Remove Lead Form" class="absolute top-3 right-3 z-20 px-2 py-0.5 text-[10px] font-semibold bg-white/10 hover:bg-red-600 text-slate-200 hover:text-white rounded-md cursor-pointer">Remove</span><div class="relative z-10 text-center mb-5"><div class="font-display text-2xl font-bold text-white leading-tight">${safeHeading}</div>${
      safeSubtext
        ? `<div class="text-sm text-slate-300 mt-1.5">${safeSubtext}</div>`
        : ''
    }</div><div class="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3.5"><div class="bg-[#F8FAFC] text-slate-500 rounded-xl px-4 py-3 text-sm text-left">Your Name *</div><div class="bg-[#F8FAFC] text-slate-500 rounded-xl px-4 py-3 text-sm text-left">Phone Number *</div><div class="bg-[#F8FAFC] text-slate-500 rounded-xl px-4 py-3 text-sm text-left">Email Address *</div><div class="bg-[#F8FAFC] text-slate-800 font-medium rounded-xl px-4 py-3 text-sm flex items-center justify-between"><span>Select Course *</span><span>&#9662;</span></div></div><div class="relative z-10 w-full py-3.5 px-6 bg-[#DC2626] text-white font-bold text-base rounded-xl text-center shadow-sm">${safeButton}</div></div><p><br/></p>`;

    insertHtmlAtCursor(leadCardHtml);
    setLeadFormDialogOpen(false);
  };

  const handleEditorCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const removeTrigger = target?.closest('[data-remove-lead-form="1"]');
    if (removeTrigger) {
      e.preventDefault();
      e.stopPropagation();
      const card = removeTrigger.closest('[data-lead-form="1"]');
      if (card) {
        card.remove();
        emitVisualChange();
      }
    }
  };

  const handleInsertImage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = imageUrl.trim();
    if (!trimmed) return;
    const safeSrc =
      trimmed.startsWith('/') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('data:image/')
        ? trimmed
        : '';
    if (!safeSrc) return;
    const safeAlt = (imageAlt.trim() || 'LPU Online Article Image').replace(/"/g, '&quot;');
    insertHtmlAtCursor(
      `<p><img src="${safeSrc.replace(/"/g, '&quot;')}" alt="${safeAlt}" /></p>`
    );
    setImageDialogOpen(false);
    setImageUrl('');
    setImageAlt('');
  };

  const handleInsertTable = (e: React.FormEvent) => {
    e.preventDefault();
    const rows = Math.max(2, Math.min(10, tableRows));
    const cols = Math.max(2, Math.min(6, tableCols));
    const headerCells = Array.from(
      { length: cols },
      (_, i) => `<th>Header ${i + 1}</th>`
    ).join('');
    const bodyRows = Array.from({ length: rows - 1 }, () => {
      const cells = Array.from({ length: cols }, () => `<td>Details</td>`).join('');
      return `<tr>${cells}</tr>`;
    }).join('');
    insertHtmlAtCursor(
      `<table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table><p></p>`
    );
    setTableDialogOpen(false);
  };

  const insertPresetTable = (rows: number, cols: number) => {
    const headerCells = Array.from(
      { length: cols },
      (_, i) => `<th>Header ${i + 1}</th>`
    ).join('');
    const bodyRows = Array.from({ length: rows - 1 }, () => {
      const cells = Array.from({ length: cols }, () => `<td>Details</td>`).join('');
      return `<tr>${cells}</tr>`;
    }).join('');
    insertHtmlAtCursor(
      `<table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table><p></p>`
    );
    setOpenMenu(null);
  };

  const IconBtn: React.FC<{
    label: string;
    onClick: () => void;
    children: React.ReactNode;
    active?: boolean;
  }> = ({ label, onClick, children, active }) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(e) => {
        e.preventDefault();
        saveSelection();
      }}
      onClick={onClick}
      className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
        active
          ? 'bg-red-50 text-[#DC2626]'
          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
      }`}
    >
      {children}
    </button>
  );

  const MENU_ITEMS: {
    id: string;
    label: string;
    actions: { label: string; onClick: () => void }[];
  }[] = [
    {
      id: 'file',
      label: 'File',
      actions: [
        {
          label: 'Live Article Preview',
          onClick: () => {
            setOpenMenu(null);
            onOpenPreview?.();
          },
        },
        {
          label: 'Clear Document Content',
          onClick: () => {
            onChange('');
            setOpenMenu(null);
          },
        },
      ],
    },
    {
      id: 'edit',
      label: 'Edit',
      actions: [
        { label: 'Undo', onClick: () => { execCmd('undo'); setOpenMenu(null); } },
        { label: 'Redo', onClick: () => { execCmd('redo'); setOpenMenu(null); } },
        {
          label: 'Clear Formatting',
          onClick: () => { execCmd('removeFormat'); setOpenMenu(null); },
        },
      ],
    },
    {
      id: 'view',
      label: 'View',
      actions: [
        {
          label: mode === 'visual' ? 'HTML Source Code' : 'Visual Editor',
          onClick: () => {
            setMode((m) => (m === 'visual' ? 'html' : 'visual'));
            setOpenMenu(null);
          },
        },
        {
          label: isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Editor',
          onClick: () => {
            setIsFullscreen((p) => !p);
            setOpenMenu(null);
          },
        },
        {
          label: 'Keyboard Shortcuts (Alt+0)',
          onClick: () => {
            setHelpOpen((p) => !p);
            setOpenMenu(null);
          },
        },
      ],
    },
    {
      id: 'insert',
      label: 'Insert',
      actions: [
        {
          label: 'Insert Lead Form Block',
          onClick: () => {
            openLeadFormModal();
          },
        },
        {
          label: 'Insert Apply CTA Banner',
          onClick: () => {
            insertHtmlAtCursor('<p>[[APPLY_NOW_CTA]]</p>');
            setOpenMenu(null);
          },
        },
        {
          label: 'Add FAQ Accordion Item',
          onClick: () => {
            setOpenMenu(null);
            onInsertFaqBlock?.();
          },
        },
        {
          label: 'Insert Link',
          onClick: () => {
            saveSelection();
            setLinkDialogOpen(true);
            setOpenMenu(null);
          },
        },
        {
          label: 'Insert Image',
          onClick: () => {
            saveSelection();
            setImageDialogOpen(true);
            setOpenMenu(null);
          },
        },
      ],
    },
    {
      id: 'format',
      label: 'Format',
      actions: [
        { label: 'Bold', onClick: () => { execCmd('bold'); setOpenMenu(null); } },
        { label: 'Italic', onClick: () => { execCmd('italic'); setOpenMenu(null); } },
        { label: 'Underline', onClick: () => { execCmd('underline'); setOpenMenu(null); } },
        {
          label: 'Strikethrough',
          onClick: () => { execCmd('strikeThrough'); setOpenMenu(null); },
        },
        { label: 'Heading 2', onClick: () => { handleBlockChange('h2'); setOpenMenu(null); } },
        { label: 'Heading 3', onClick: () => { handleBlockChange('h3'); setOpenMenu(null); } },
      ],
    },
    {
      id: 'tools',
      label: 'Tools',
      actions: [
        {
          label: `Word Count (${wordCount} words)`,
          onClick: () => setOpenMenu(null),
        },
        {
          label: 'Source HTML View',
          onClick: () => {
            setMode('html');
            setOpenMenu(null);
          },
        },
      ],
    },
    {
      id: 'table',
      label: 'Table',
      actions: [
        { label: 'Insert 3 × 3 Table', onClick: () => insertPresetTable(3, 3) },
        { label: 'Insert 4 × 3 Comparison Table', onClick: () => insertPresetTable(4, 3) },
        {
          label: 'Custom Table Size...',
          onClick: () => {
            saveSelection();
            setTableDialogOpen(true);
            setOpenMenu(null);
          },
        },
      ],
    },
  ];

  return (
    <div
      ref={menuContainerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-white flex flex-col'
          : 'border border-slate-200 rounded-2xl bg-white overflow-hidden'
      }
    >
      {/* Top Editor Menu Strip */}
      <div className="px-3 py-1.5 border-b border-slate-100 flex flex-wrap items-center gap-0.5 text-xs text-slate-700 bg-white relative">
        {MENU_ITEMS.map((menu) => (
          <div key={menu.id} className="relative">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                saveSelection();
              }}
              onClick={() =>
                setOpenMenu((prev) => (prev === menu.id ? null : menu.id))
              }
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                openMenu === menu.id
                  ? 'bg-slate-100 text-slate-950'
                  : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              {menu.label}
            </button>
            {openMenu === menu.id && (
              <div className="absolute left-0 top-full mt-1 w-52 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-30">
                {menu.actions.map((act) => (
                  <button
                    key={act.label}
                    type="button"
                    onClick={act.onClick}
                    className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-950 cursor-pointer"
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Toolbar Row 1: Undo/Redo, Block Format, Bold/Italic/Underline/Strikethrough, Colors */}
      <div className="px-3 py-1.5 border-b border-slate-100 flex flex-wrap items-center gap-1 bg-white">
        <IconBtn label="Undo" onClick={() => execCmd('undo')}>
          <Undo2 className="w-4 h-4" />
        </IconBtn>
        <IconBtn label="Redo" onClick={() => execCmd('redo')}>
          <Redo2 className="w-4 h-4" />
        </IconBtn>

        <span className="w-px h-5 bg-slate-200 mx-1" />

        <div className="relative">
          <select
            aria-label="Block Format"
            value={blockFormat}
            onMouseDown={saveSelection}
            onChange={(e) => handleBlockChange(e.target.value)}
            className="appearance-none bg-white border border-slate-200 rounded-lg pl-2.5 pr-7 py-1 text-xs font-medium text-slate-800 hover:border-slate-300 focus:outline-none focus:ring-1 focus:ring-red-500 cursor-pointer"
          >
            <option value="p">Paragraph</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
            <option value="blockquote">Blockquote</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
        </div>

        <span className="w-px h-5 bg-slate-200 mx-1" />

        <IconBtn label="Bold" onClick={() => execCmd('bold')}>
          <Bold className="w-4 h-4" />
        </IconBtn>
        <IconBtn label="Italic" onClick={() => execCmd('italic')}>
          <Italic className="w-4 h-4" />
        </IconBtn>
        <IconBtn label="Underline" onClick={() => execCmd('underline')}>
          <Underline className="w-4 h-4" />
        </IconBtn>
        <IconBtn label="Strikethrough" onClick={() => execCmd('strikeThrough')}>
          <Strikethrough className="w-4 h-4" />
        </IconBtn>

        <span className="w-px h-5 bg-slate-200 mx-1" />

        {/* Text Color Popover */}
        <div className="relative">
          <button
            type="button"
            title="Text Color"
            onMouseDown={(e) => {
              e.preventDefault();
              saveSelection();
            }}
            onClick={() =>
              setColorPopover((prev) => (prev === 'fore' ? null : 'fore'))
            }
            className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-lg hover:bg-slate-100 text-slate-700 cursor-pointer"
          >
            <span className="text-xs font-bold border-b-2 border-slate-900 leading-none px-0.5">
              A
            </span>
            <ChevronDown className="w-3 h-3 text-slate-500" />
          </button>
          {colorPopover === 'fore' && (
            <div className="absolute left-0 top-full mt-1 p-2 bg-white border border-slate-200 rounded-xl shadow-lg flex items-center gap-1.5 z-30">
              {TEXT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => {
                    execCmd('foreColor', hex);
                    setColorPopover(null);
                  }}
                  style={{ backgroundColor: hex }}
                  aria-label={`Text color ${hex}`}
                  className="w-5 h-5 rounded-full border border-slate-200 cursor-pointer hover:scale-110 transition-transform"
                />
              ))}
            </div>
          )}
        </div>

        {/* Highlight Color Popover */}
        <div className="relative">
          <button
            type="button"
            title="Highlight Color"
            onMouseDown={(e) => {
              e.preventDefault();
              saveSelection();
            }}
            onClick={() =>
              setColorPopover((prev) => (prev === 'hilite' ? null : 'hilite'))
            }
            className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-lg hover:bg-slate-100 text-slate-700 cursor-pointer"
          >
            <Highlighter className="w-3.5 h-3.5" />
            <ChevronDown className="w-3 h-3 text-slate-500" />
          </button>
          {colorPopover === 'hilite' && (
            <div className="absolute left-0 top-full mt-1 p-2 bg-white border border-slate-200 rounded-xl shadow-lg flex items-center gap-1.5 z-30">
              {HIGHLIGHT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => {
                    execCmd('hiliteColor', hex);
                    setColorPopover(null);
                  }}
                  style={{
                    backgroundColor: hex === 'transparent' ? '#FFFFFF' : hex,
                  }}
                  aria-label={`Highlight ${hex}`}
                  className="w-5 h-5 rounded-full border border-slate-300 cursor-pointer hover:scale-110 transition-transform"
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Toolbar Row 2: Alignments, Lists, Indents */}
      <div className="px-3 py-1.5 border-b border-slate-100 flex flex-wrap items-center gap-1 bg-white">
        <IconBtn label="Align Left" onClick={() => execCmd('justifyLeft')}>
          <AlignLeft className="w-4 h-4" />
        </IconBtn>
        <IconBtn label="Align Center" onClick={() => execCmd('justifyCenter')}>
          <AlignCenter className="w-4 h-4" />
        </IconBtn>
        <IconBtn label="Align Right" onClick={() => execCmd('justifyRight')}>
          <AlignRight className="w-4 h-4" />
        </IconBtn>
        <IconBtn label="Justify" onClick={() => execCmd('justifyFull')}>
          <AlignJustify className="w-4 h-4" />
        </IconBtn>

        <span className="w-px h-5 bg-slate-200 mx-1" />

        <IconBtn
          label="Bullet List"
          onClick={() => execCmd('insertUnorderedList')}
        >
          <List className="w-4 h-4" />
        </IconBtn>
        <IconBtn
          label="Numbered List"
          onClick={() => execCmd('insertOrderedList')}
        >
          <ListOrdered className="w-4 h-4" />
        </IconBtn>

        <span className="w-px h-5 bg-slate-200 mx-1" />

        <IconBtn label="Decrease Indent" onClick={() => execCmd('outdent')}>
          <IndentDecrease className="w-4 h-4" />
        </IconBtn>
        <IconBtn label="Increase Indent" onClick={() => execCmd('indent')}>
          <IndentIncrease className="w-4 h-4" />
        </IconBtn>
      </div>

      {/* Toolbar Row 3: Link, Unlink, Image, Table, FAQ Block, Lead Form */}
      <div className="px-3 py-1.5 border-b border-slate-100 flex flex-wrap items-center gap-1.5 bg-white">
        <IconBtn
          label="Insert Link"
          onClick={() => {
            saveSelection();
            const selText = window.getSelection()?.toString() || '';
            setLinkText(selText);
            setLinkDialogOpen((p) => !p);
            setImageDialogOpen(false);
            setTableDialogOpen(false);
          }}
        >
          <Link2 className="w-4 h-4" />
        </IconBtn>
        <IconBtn label="Remove Link" onClick={() => execCmd('unlink')}>
          <Unlink className="w-4 h-4" />
        </IconBtn>

        <span className="w-px h-5 bg-slate-200 mx-0.5" />

        <IconBtn
          label="Insert Image"
          onClick={() => {
            saveSelection();
            setImageDialogOpen((p) => !p);
            setLinkDialogOpen(false);
            setTableDialogOpen(false);
          }}
        >
          <ImageIcon className="w-4 h-4" />
        </IconBtn>
        <IconBtn
          label="Insert Table"
          onClick={() => {
            saveSelection();
            setTableDialogOpen((p) => !p);
            setLinkDialogOpen(false);
            setImageDialogOpen(false);
          }}
        >
          <Table2 className="w-4 h-4" />
        </IconBtn>

        <span className="w-px h-5 bg-slate-200 mx-0.5" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            saveSelection();
          }}
          onClick={() => {
            if (onInsertFaqBlock) {
              onInsertFaqBlock();
            } else {
              insertHtmlAtCursor(
                '<h3>Frequently Asked Questions</h3><p><strong>Q: Question here?</strong><br/>Answer here.</p>'
              );
            }
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950 rounded-lg cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 text-slate-700" />
          <span>FAQ Block</span>
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            saveSelection();
          }}
          onClick={openLeadFormModal}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950 rounded-lg cursor-pointer"
        >
          <FileText className="w-4 h-4 text-slate-700" />
          <span>Lead Form</span>
        </button>
      </div>

      {/* Toolbar Row 4: Source Code, Fullscreen, Preview, Clear Formatting */}
      <div className="px-3 py-1.5 border-b border-slate-200 flex items-center gap-1 bg-white">
        <IconBtn
          label={mode === 'visual' ? 'HTML Source Code' : 'Visual Editor'}
          active={mode === 'html'}
          onClick={() => setMode((m) => (m === 'visual' ? 'html' : 'visual'))}
        >
          <Code2 className="w-4 h-4" />
        </IconBtn>
        <IconBtn
          label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Editor'}
          active={isFullscreen}
          onClick={() => setIsFullscreen((p) => !p)}
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </IconBtn>
        {onOpenPreview && (
          <IconBtn label="Preview Article" onClick={onOpenPreview}>
            <Eye className="w-4 h-4" />
          </IconBtn>
        )}
        <IconBtn
          label="Clear Formatting"
          onClick={() => execCmd('removeFormat')}
        >
          <RemoveFormatting className="w-4 h-4" />
        </IconBtn>
      </div>

      {/* Inline Dialogs (No window.prompt) */}
      {linkDialogOpen && (
        <form
          onSubmit={handleInsertLink}
          className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-end gap-2"
        >
          <div className="flex-1 min-w-[160px]">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Anchor Text
            </label>
            <input
              type="text"
              value={linkText}
              onChange={(e) => setLinkText(e.target.value)}
              placeholder="e.g. Explore Online MBA"
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Destination URL or Path *
            </label>
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="/programs/mba or https://..."
              required
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#DC2626] rounded-lg cursor-pointer"
          >
            Insert Link
          </button>
          <button
            type="button"
            onClick={() => setLinkDialogOpen(false)}
            className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </form>
      )}

      {imageDialogOpen && (
        <div className="p-3 bg-slate-50 border-b border-slate-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Insert Article Image (URL or Media Library)
            </span>
            <button
              type="button"
              onClick={() => setImageDialogOpen(false)}
              className="text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {mediaLibrary.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {mediaLibrary.slice(0, 8).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setImageUrl(item.url);
                    setImageAlt(item.altText || item.title);
                  }}
                  className="shrink-0 w-24 text-left border border-slate-200 rounded-lg overflow-hidden bg-white hover:border-[#DC2626] cursor-pointer"
                >
                  <img
                    src={item.url}
                    alt={item.altText}
                    className="w-full h-12 object-cover"
                  />
                  <p className="text-[10px] px-1.5 py-1 truncate text-slate-700">
                    {item.title}
                  </p>
                </button>
              ))}
            </div>
          )}
          <form onSubmit={handleInsertImage} className="flex flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Image URL *
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or /assets/..."
                required
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
              />
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Alt Text (SEO) *
              </label>
              <input
                type="text"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                placeholder="Descriptive image alt text"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#DC2626] rounded-lg cursor-pointer"
            >
              Insert Image
            </button>
          </form>
        </div>
      )}

      {tableDialogOpen && (
        <form
          onSubmit={handleInsertTable}
          className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-end gap-3"
        >
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Rows
            </label>
            <input
              type="number"
              min={2}
              max={10}
              value={tableRows}
              onChange={(e) => setTableRows(Number(e.target.value))}
              className="w-20 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Columns
            </label>
            <input
              type="number"
              min={2}
              max={6}
              value={tableCols}
              onChange={(e) => setTableCols(Number(e.target.value))}
              className="w-20 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#DC2626] rounded-lg cursor-pointer"
          >
            Insert Table
          </button>
          <button
            type="button"
            onClick={() => setTableDialogOpen(false)}
            className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </form>
      )}

      {helpOpen && (
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
          <span>
            Shortcuts: <strong>Ctrl/Cmd+B</strong> Bold · <strong>Ctrl/Cmd+I</strong> Italic ·{' '}
            <strong>Ctrl/Cmd+U</strong> Underline · <strong>Ctrl/Cmd+Z</strong> Undo ·{' '}
            Use <strong>Lead Form</strong> to embed the dark-navy Apply Now box inline.
          </span>
          <button
            type="button"
            onClick={() => setHelpOpen(false)}
            className="text-slate-500 hover:text-slate-900 font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {/* Editor Canvas */}
      {mode === 'visual' ? (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onClick={handleEditorCanvasClick}
          onInput={emitVisualChange}
          onBlur={() => {
            saveSelection();
            emitVisualChange();
          }}
          onKeyUp={saveSelection}
          onMouseUp={saveSelection}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          className={`${
            isFullscreen ? 'flex-1' : 'min-h-[380px] max-h-[680px]'
          } overflow-y-auto p-5 text-sm text-slate-800 leading-relaxed focus:outline-none [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-5 [&_h2]:mb-2 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mt-4 [&_h3]:mb-2 [&_h4]:font-bold [&_h4]:mt-3 [&_h4]:mb-1.5 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3 [&_blockquote]:border-l-2 [&_blockquote]:border-[#DC2626] [&_blockquote]:bg-slate-50 [&_blockquote]:pl-4 [&_blockquote]:py-2 [&_blockquote]:my-3 [&_a]:text-[#DC2626] [&_a]:underline [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-slate-300 [&_th]:bg-slate-50 [&_th]:p-2 [&_th]:text-left [&_td]:border [&_td]:border-slate-300 [&_td]:p-2 [&_img]:max-h-72 [&_img]:rounded-lg [&_img]:my-3`}
        />
      ) : (
        <textarea
          value={value}
          onChange={(e) => onChange(stripUnsafeHtmlTags(e.target.value))}
          rows={18}
          spellCheck={false}
          placeholder="<h2>Section Heading</h2><p>Write article HTML here...</p>"
          className={`w-full ${
            isFullscreen ? 'flex-1' : 'min-h-[380px]'
          } p-4 font-mono text-xs text-slate-800 bg-slate-50/40 focus:outline-none resize-y`}
        />
      )}

      {/* Bottom Editor Footer Bar */}
      <div className="px-4 py-2 border-t border-slate-100 bg-white flex items-center justify-between text-xs text-slate-500">
        <button
          type="button"
          onClick={() => setHelpOpen((prev) => !prev)}
          className="hover:text-slate-800 cursor-pointer"
        >
          Press Alt+0 for help
        </button>
        <span className="font-medium tabular-nums">
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </span>
      </div>

      {/* Insert Lead Capture Form Modal */}
      {leadFormDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="insert-lead-form-title"
          className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4"
          onClick={() => setLeadFormDialogOpen(false)}
        >
          <form
            onSubmit={handleInsertLeadFormSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-[460px] w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3
                id="insert-lead-form-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Insert Lead Capture Form
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setLeadFormDialogOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Form Headline
                </label>
                <input
                  type="text"
                  autoFocus
                  value={leadHeadline}
                  onChange={(e) => setLeadHeadline(e.target.value)}
                  placeholder="Get Free Counseling"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Subtext (Optional)
                </label>
                <input
                  type="text"
                  value={leadSubtext}
                  onChange={(e) => setLeadSubtext(e.target.value)}
                  placeholder="Fill the form and our team will call you back"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Button Text
                </label>
                <input
                  type="text"
                  value={leadButtonText}
                  onChange={(e) => setLeadButtonText(e.target.value)}
                  placeholder="Apply Now"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setLeadFormDialogOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0066FF] hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
              >
                Insert Form
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
