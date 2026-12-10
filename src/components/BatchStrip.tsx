import { Plus, X } from 'lucide-react';
import type { UploadedImage } from '../types/editor';
import { formatBytes } from '../utils/imageMath';

interface BatchStripProps {
  images: UploadedImage[];
  activeImageId: string | null;
  onSelectImage: (id: string) => void;
  onRemoveImage: (id: string) => void;
  onAddMore: () => void;
}

export function BatchStrip({
  images,
  activeImageId,
  onSelectImage,
  onRemoveImage,
  onAddMore,
}: BatchStripProps) {
  return (
    <section
      aria-label="Uploaded images queue"
      data-testid="batch-strip"
      className="bg-white dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#1E293B]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3 overflow-x-auto">
        {images.map((img) => {
          const isActive = img.id === activeImageId;
          return (
            <div
              key={img.id}
              className={`relative shrink-0 rounded-xl border transition-colors flex items-center pr-8 ${
                isActive
                  ? 'border-[#2563EB] dark:border-[#3B82F6] bg-[#EFF6FF]/60 dark:bg-[#1E3A8A]/35 ring-1 ring-[#2563EB]/20 dark:ring-[#3B82F6]/30'
                  : 'border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#111827] hover:border-[#CBD5E1] dark:hover:border-[#334155] hover:bg-[#F8FAFC] dark:hover:bg-[#162033]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectImage(img.id)}
                aria-current={isActive ? 'true' : undefined}
                className="flex items-center gap-2.5 p-2 text-left rounded-l-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#E2E8F0] dark:border-[#243247] checkerboard-bg shrink-0 flex items-center justify-center">
                  <img
                    src={img.previewUrl}
                    alt={img.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 max-w-[155px]">
                  <p
                    className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate"
                    title={img.name}
                  >
                    {img.name}
                  </p>
                  <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] tabular-nums font-mono mt-0.5 whitespace-nowrap">
                    {img.width} × {img.height} px
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-[#64748B] tabular-nums whitespace-nowrap">
                    {formatBytes(img.size)}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onRemoveImage(img.id)}
                aria-label={`Remove ${img.name}`}
                title={`Remove ${img.name}`}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}

        <button
          type="button"
          onClick={onAddMore}
          className="shrink-0 h-[62px] px-4 rounded-xl border-2 border-dashed border-[#93C5FD] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#111827] hover:bg-[#EFF6FF] dark:hover:bg-[#162033] hover:border-[#2563EB] dark:hover:border-[#3B82F6] text-[#2563EB] dark:text-[#60A5FA] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Add More Images</span>
        </button>
      </div>
    </section>
  );
}
