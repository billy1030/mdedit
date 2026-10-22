/**
 * tableResizer.ts
 * Attaches interactive column resize handles to Markdown tables rendered in DOM,
 * restores column widths from directive comments, and notifies on resize change.
 */

export interface TableResizeCallback {
  (table: HTMLTableElement): void;
}

/**
 * Parses `<!-- table-widths: 120px, 200px, 150px -->` comment or dataset
 * and restores them onto the <th> cells.
 */
export function restoreTableColumnWidths(container: HTMLElement) {
  const tables = container.querySelectorAll<HTMLTableElement>('table');

  tables.forEach((table) => {
    // Check if preceded by a table-widths comment in DOM
    let prev = table.previousSibling;
    while (prev && prev.nodeType === Node.TEXT_NODE && !prev.textContent?.trim()) {
      prev = prev.previousSibling;
    }

    let widths: string[] = [];

    if (prev && prev.nodeType === Node.COMMENT_NODE) {
      const match = prev.textContent?.match(/table-widths:\s*([0-9px,\s%]+)/i);
      if (match && match[1]) {
        widths = match[1].split(',').map((w) => w.trim()).filter(Boolean);
      }
    }

    // Also check if data-col-widths is already on table
    if (widths.length === 0 && table.dataset.colWidths) {
      widths = table.dataset.colWidths.split(',').map((w) => w.trim()).filter(Boolean);
    }

    if (widths.length > 0) {
      table.style.borderCollapse = 'collapse';
      table.dataset.colWidths = widths.join(', ');
      const ths = Array.from(table.querySelectorAll<HTMLTableCellElement>('thead th, tr:first-child th, tr:first-child td'));
      ths.forEach((th, i) => {
        if (widths[i]) {
          th.style.width = widths[i];
          th.style.minWidth = widths[i];
        }
      });
    }
  });
}

/**
 * Attaches resize handles to table headers.
 * Invokes onResizeEnd when user finishes resizing a column.
 */
export function enableTableColumnResize(
  container: HTMLElement,
  onResizeEnd?: TableResizeCallback
) {
  // First restore any existing widths from comments
  restoreTableColumnWidths(container);

  const tables = container.querySelectorAll<HTMLTableElement>('table');

  tables.forEach((table) => {
    // Avoid duplicate handle initialization
    if (table.hasAttribute('data-resizable-init')) return;
    table.setAttribute('data-resizable-init', 'true');

    table.style.borderCollapse = 'collapse';

    const ths = Array.from(table.querySelectorAll<HTMLTableCellElement>('thead th, tr:first-child th, tr:first-child td'));
    if (ths.length <= 1) return;

    ths.forEach((th, colIndex) => {
      // Don't put a handle on the very last column
      if (colIndex === ths.length - 1) return;

      th.style.position = 'relative';

      // Check if handle already exists
      if (th.querySelector('.table-col-resizer')) return;

      const handle = document.createElement('div');
      handle.className = 'table-col-resizer';
      handle.title = 'Drag to adjust column width (Double-click to reset)';

      let startX = 0;
      let startWidth = 0;
      let nextTh: HTMLTableCellElement | null = null;
      let nextStartWidth = 0;

      const onMouseDown = (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        startX = e.pageX;
        startWidth = th.offsetWidth;
        nextTh = th.nextElementSibling as HTMLTableCellElement | null;
        if (nextTh) {
          nextStartWidth = nextTh.offsetWidth;
        }

        handle.classList.add('resizing');
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';

        let didMove = false;
        const onMouseMove = (moveEvent: MouseEvent) => {
          const diff = moveEvent.pageX - startX;
          if (Math.abs(diff) > 1) {
            didMove = true;
          }
          const newWidth = Math.max(startWidth + diff, 40);
          th.style.width = `${newWidth}px`;
          th.style.minWidth = `${newWidth}px`;

          if (nextTh && nextStartWidth) {
            const nextNewWidth = Math.max(nextStartWidth - diff, 40);
            nextTh.style.width = `${nextNewWidth}px`;
            nextTh.style.minWidth = `${nextNewWidth}px`;
          }
        };

        const onMouseUp = () => {
          handle.classList.remove('resizing');
          document.body.style.cursor = '';
          document.body.style.userSelect = '';
          document.removeEventListener('mousemove', onMouseMove);
          document.removeEventListener('mouseup', onMouseUp);

          if (didMove) {
            // Record new widths in table dataset
            recordTableWidthsDataset(table);

            if (onResizeEnd) {
              onResizeEnd(table);
            }
          }
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
      };

      const onDoubleClick = (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        th.style.width = '';
        th.style.minWidth = '';
        const sibling = th.nextElementSibling as HTMLTableCellElement | null;
        if (sibling) {
          sibling.style.width = '';
          sibling.style.minWidth = '';
        }

        recordTableWidthsDataset(table);

        if (onResizeEnd) {
          onResizeEnd(table);
        }
      };

      handle.addEventListener('mousedown', onMouseDown);
      handle.addEventListener('dblclick', onDoubleClick);

      th.appendChild(handle);
    });
  });
}

function recordTableWidthsDataset(table: HTMLTableElement) {
  const ths = Array.from(table.querySelectorAll<HTMLTableCellElement>('thead th, tr:first-child th, tr:first-child td'));
  const widths = ths.map((t) => t.style.width || (t.offsetWidth ? `${t.offsetWidth}px` : 'auto'));
  const hasCustom = ths.some((t) => Boolean(t.style.width));
  if (hasCustom) {
    table.dataset.colWidths = widths.join(', ');
  } else {
    delete table.dataset.colWidths;
  }
}
