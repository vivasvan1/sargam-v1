import React from 'react';
import { Music2, ChevronRight, Trash2, Link2 } from 'lucide-react';
import { MusicCell } from './MusicCell';
import { MarkdownCell } from './MarkdownCell';
import { Button } from './ui/button';
import { toast } from 'sonner';
import type { NotebookCell } from '@/types/notebook';
import { usePlaybackStore } from '@/store/usePlaybackStore';

interface CellProps {
  cell: NotebookCell;
  onChange: (newCell: any) => void;
  onDelete: () => void;
  theme: string;
  onFocus?: () => void;
}

export const Cell = React.memo(function Cell({
  cell,
  onChange,
  onDelete,
  theme,
  onFocus,
}: CellProps) {
  const isMusic = cell.cell_type === 'music';

  const handleShareLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('cellId', cell.id);
    navigator.clipboard.writeText(url.toString());
    toast.success('Cell link copied to clipboard');
  };

  const handleHeaderClick = () => {
    if (isMusic) {
      const { isPlayingAll, activeCellId, seekPlayAll } = usePlaybackStore.getState();
      if (isPlayingAll && activeCellId !== cell.id) {
        seekPlayAll(cell.id, 0);
      }
    }
  };

  return (
    <div className="group/cell relative bg-card border border-border rounded-xl overflow-clip shadow-sm hover:shadow-md hover:border-border/80 transition-shadow duration-200 max-w-full h-full">
      <div
        onClick={handleHeaderClick}
        className={`px-3 md:px-4 py-0.5 border-b border-border bg-muted/30 flex items-center justify-between min-w-0 ${
          isMusic ? 'cursor-pointer' : ''
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {isMusic ? (
            <Music2 className="w-3 h-3 shrink-0" />
          ) : (
            <ChevronRight className="w-3 h-3 shrink-0" />
          )}
          <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground truncate">
            {cell.cell_type}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            onClick={handleShareLink}
            variant="ghost"
            size="icon-sm"
            className="opacity-100 md:opacity-0 md:group-hover/cell:opacity-100 text-muted-foreground hover:text-primary shrink-0 min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 touch-manipulation"
            aria-label="Copy cell link"
          >
            <Link2 className="w-4 h-4 md:w-3.5 md:h-3.5" />
          </Button>
          <Button
            onClick={onDelete}
            variant="ghost"
            size="icon-sm"
            className="opacity-100 md:opacity-0 md:group-hover/cell:opacity-100 hover:bg-destructive/10 text-muted-foreground hover:text-destructive shrink-0 min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 touch-manipulation"
            aria-label="Delete cell"
          >
            <Trash2 className="w-4 h-4 md:w-3.5 md:h-3.5" />
          </Button>
        </div>
      </div>

      <div className="p-0 overflow-x-auto max-w-full">
        {isMusic ? (
          <MusicCell
            cell={cell}
            theme={theme}
            onChange={onChange}
            onFocus={onFocus}
          />
        ) : (
          <MarkdownCell
            cell={cell}
            theme={theme}
            onChange={onChange}
            onFocus={onFocus}
          />
        )}
      </div>
    </div>
  );
});
