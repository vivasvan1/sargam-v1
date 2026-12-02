import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Search,
  Globe,
  Plus,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Music,
  ArrowRight,
  Upload,
} from 'lucide-react';
import { FaGoogleDrive } from 'react-icons/fa';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  fetchPublicRegistry,
  loadRegistryNotebook,
  type RegistryEntry,
} from '@/lib/googleDrive';
import { GoogleDriveBrowser } from '@/components/google-drive/GoogleDriveBrowser';
import { toast } from 'sonner';

interface FeaturedItem {
  id: string;
  name: string;
  author: string;
  tag: string;
}

const FEATURED_NOTEBOOKS: FeaturedItem[] = [
  {
    id: '1EJRGtBiyk6aU6JKtKN1d8E2Du0rSqhNO',
    name: 'Raag Yaman Composition - Sitar - Ahmedabad',
    author: 'Vivasvan Patel',
    tag: 'Kalyan Thaat',
  },
  {
    id: '1IlPIxmN-hO2wbfyq7mEGVzC_x_SDCSQ3',
    name: 'Raag Durga Sitar Composition - Ahmedabad',
    author: 'Vivasvan Patel',
    tag: 'Bilawal Thaat',
  },
  {
    id: '1e674W-x-tABg3cQkZs0Wt9AXxGPX0iGp',
    name: 'Raag Brindavani Sarang Composition - Ahmedabad',
    author: 'Vivasvan Patel',
    tag: 'Kafi Thaat',
  },
  {
    id: '11rB3kLkS9DmlpqtBPIZblqvez4qANvE5',
    name: 'Raag Khamaj Sitar Composition',
    author: 'Vivasvan Patel',
    tag: 'Khamaj Thaat',
  },
  {
    id: '1_uoMxERzQvAV49D7Odlj81o6K8luvF6_',
    name: 'Raag Tilang Composition - Ahmedabad',
    author: 'Vivasvan Patel',
    tag: 'Khamaj Thaat',
  },
];

interface NotebooksHomeProps {
  onLoadNotebook: (
    notebook: any,
    fileId?: string,
    isReadOnly?: boolean,
    isPublished?: boolean,
    ownerEmail?: string
  ) => void;
  onNewNotebook: () => void;
  onOpenLocal: () => void;
  onResumeEditor?: () => void;
  hasActiveNotebook: boolean;
  googleDriveConnected: boolean;
  onGoogleDriveConnect: () => void;
  currentFileId: string | null;
}

const PAGE_SIZE = 12;

export const NotebooksHome: React.FC<NotebooksHomeProps> = ({
  onLoadNotebook,
  onNewNotebook,
  onOpenLocal,
  onResumeEditor,
  hasActiveNotebook,
  googleDriveConnected,
  onGoogleDriveConnect,
  currentFileId,
}) => {
  const [files, setFiles] = useState<RegistryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalFiles, setTotalFiles] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const loadRegistry = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchPublicRegistry(
        debouncedSearch,
        currentPage,
        PAGE_SIZE
      );
      setFiles(result.files);
      setTotalFiles(result.total);
    } catch (error) {
      console.error('Error loading notebooks:', error);
      toast.error('Failed to load community notebooks');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, currentPage]);

  useEffect(() => {
    loadRegistry();
  }, [loadRegistry]);

  const handleOpenRegistryNotebook = async (fileId: string) => {
    setOpeningId(fileId);
    try {
      const { notebook, entry } = await loadRegistryNotebook(fileId);
      onLoadNotebook(notebook, fileId, true, true, entry?.ownerEmail);
    } catch (error: any) {
      console.error('Error loading notebook:', error);
      toast.error(error?.message || 'Failed to open notebook');
    } finally {
      setOpeningId(null);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return '';
    }
  };

  const totalPages = Math.ceil(totalFiles / PAGE_SIZE);

  return (
    <div className="flex flex-1 flex-col min-h-0 bg-muted/5">
      {/* Top Bar */}
      <header className="h-12 sm:h-14 border-b border-border bg-card flex items-center justify-between px-3 sm:px-6 md:px-8 sticky top-0 z-10 shrink-0 shadow-sm gap-2">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <SidebarTrigger
            variant="outline"
            className="-ml-1 size-8 sm:size-9 shrink-0 [&_svg]:size-5"
          />
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary flex items-center justify-center shrink-0 overflow-hidden">
            <img src="/logo.png" alt="Speede Sargam" className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-base sm:text-lg tracking-tight truncate">
              Speede Sargam
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {hasActiveNotebook && onResumeEditor && (
            <Button
              variant="outline"
              size="sm"
              onClick={onResumeEditor}
              className="h-8 sm:h-9 gap-1.5 text-xs sm:text-sm"
            >
              <span className="hidden sm:inline">Back to Editor</span>
              <span className="sm:hidden">Editor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenLocal}
            className="h-8 sm:h-9 gap-1.5 text-xs sm:text-sm hidden sm:inline-flex"
          >
            <Upload className="w-3.5 h-3.5" />
            Open File
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={onNewNotebook}
            className="h-8 sm:h-9 gap-1.5 text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New</span>
          </Button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8">
        <div className="mx-auto max-w-5xl space-y-8">
          {/* Featured Section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h2 className="text-base sm:text-lg font-semibold tracking-tight">
                  Featured
                </h2>
              </div>
              <span className="text-xs text-muted-foreground">
                Curated compositions
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {FEATURED_NOTEBOOKS.map((item) => {
                const isOpening = openingId === item.id;
                const isActive = currentFileId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={openingId !== null}
                    onClick={() => handleOpenRegistryNotebook(item.id)}
                    className={`group text-left rounded-xl border p-4 transition-all hover:shadow-md hover:border-primary/50 bg-card flex flex-col justify-between gap-3 ${
                      isActive ? 'border-primary ring-1 ring-primary/30' : 'border-border'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                          <Music className="w-3 h-3" />
                          {item.tag}
                        </span>
                        {isOpening && (
                          <Loader2 className="w-4 h-4 animate-spin text-primary shrink-0" />
                        )}
                      </div>
                      <h3 className="font-semibold text-sm sm:text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                        {item.name}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/50">
                      <span className="truncate">By {item.author}</span>
                      <span className="text-primary font-medium opacity-80 group-hover:opacity-100 flex items-center gap-1 shrink-0">
                        Open <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* All Notebooks Section */}
          <section className="space-y-4">
            <Tabs defaultValue="community" className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="text-base sm:text-lg font-semibold tracking-tight">
                    All Notebooks
                  </h2>
                  <TabsList className="h-8 p-0.5">
                    <TabsTrigger value="community" className="text-xs h-7 px-3">
                      Community
                    </TabsTrigger>
                    <TabsTrigger value="drive" className="text-xs h-7 px-3">
                      My Drive
                    </TabsTrigger>
                  </TabsList>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search notebooks..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 h-9 text-sm"
                  />
                </div>
              </div>

              <TabsContent value="community" className="m-0 space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                  </div>
                ) : files.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {files.map((file) => {
                      const isOpening = openingId === file.id;
                      const isActive = currentFileId === file.id;
                      return (
                        <button
                          key={file.id}
                          type="button"
                          disabled={openingId !== null}
                          onClick={() => handleOpenRegistryNotebook(file.id)}
                          className={`group text-left rounded-xl border p-4 transition-all hover:shadow-sm hover:border-primary/40 bg-card flex flex-col justify-between gap-3 ${
                            isActive ? 'border-primary ring-1 ring-primary/30' : 'border-border'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <Globe className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                            <h3 className="font-medium text-sm leading-snug line-clamp-2 flex-1 group-hover:text-primary transition-colors">
                              {file.name}
                            </h3>
                            {isOpening && (
                              <Loader2 className="w-4 h-4 animate-spin text-primary shrink-0" />
                            )}
                          </div>
                          <div className="flex items-center justify-between text-xs text-muted-foreground pl-6">
                            <span className="truncate max-w-[160px]">
                              by {file.author || 'Anonymous'}
                            </span>
                            <span>{formatDate(file.date)}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-border py-12 text-center text-muted-foreground">
                    <Globe className="w-8 h-8 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">No notebooks found</p>
                  </div>
                )}

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-4 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1 || loading}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Prev
                    </Button>
                    <span className="text-xs text-muted-foreground">
                      Page {currentPage} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === totalPages || loading}
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="drive" className="m-0">
                {!googleDriveConnected ? (
                  <div className="rounded-xl border border-dashed border-border p-8 text-center flex flex-col items-center gap-3 bg-card/50">
                    <FaGoogleDrive className="w-8 h-8 text-muted-foreground opacity-60" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        Connect your Google Drive
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Access and manage your personal Sargam notebooks.
                      </p>
                    </div>
                    <Button onClick={onGoogleDriveConnect} size="sm">
                      <FaGoogleDrive className="w-3.5 h-3.5 mr-2" />
                      Connect Google Drive
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-border bg-card p-3">
                    <GoogleDriveBrowser
                      onLoadFile={onLoadNotebook}
                      currentFileId={currentFileId}
                    />
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </section>
        </div>
      </main>
    </div>
  );
};
