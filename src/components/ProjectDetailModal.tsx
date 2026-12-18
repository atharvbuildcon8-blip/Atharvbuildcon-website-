import { useState } from 'react';
import { ArrowRight, Check, MapPin, X } from 'lucide-react';
import type { ProjectRecord } from '../types/realestate';
import { ResilientImage } from './ResilientImage';

interface ProjectDetailModalProps {
  project: ProjectRecord | null;
  onClose: () => void;
  onEnquire: (project: ProjectRecord) => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  onEnquire,
}: ProjectDetailModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  if (!project) return null;

  const images = [project.imageUrl, project.secondaryImageUrl].filter(
    (u): u is string => Boolean(u)
  );
  const currentImage = images[activeImageIdx] || project.imageUrl;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#081121]/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} project details`}
    >
      <div className="bg-[#FAF9F6] text-[#14171F] w-full max-w-4xl border border-[#C8A258]/40 shadow-2xl overflow-hidden my-auto">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-7 bg-[#0B162B] relative flex flex-col">
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={currentImage}
                alt={`${project.title} in ${project.location}`}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex items-center gap-2 p-3 bg-[#081121] border-t border-white/10">
                {images.map((imgUrl, idx) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      activeImageIdx === idx
                        ? 'bg-[#C8A258] text-[#0B162B]'
                        : 'text-white/75 hover:text-white bg-white/5'
                    }`}
                  >
                    View {idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-5 p-6 md:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs font-medium text-[#C8A258] tracking-wide mb-1">
                    {project.status} · Pune Real Estate
                  </p>
                  <h3 className="font-display text-3xl text-[#0B162B]">
                    {project.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close project details"
                  className="p-1.5 text-[#14171F]/60 hover:text-[#0B162B] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#14171F]/70 mb-5">
                <MapPin className="w-3.5 h-3.5 text-[#C8A258] shrink-0" />
                <span>{project.location}</span>
              </div>

              <p className="text-sm text-[#14171F]/80 leading-relaxed mb-5">
                {project.highlights}
              </p>

              <div className="border-t border-[#0B162B]/10 pt-4 mb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0B162B] mb-2">
                  Configurations & Availability
                </p>
                <p className="text-sm font-medium text-[#0B162B]">
                  {project.configurations.join(' · ')}
                </p>
                <p className="text-xs text-[#14171F]/70 mt-1">
                  {project.availableApartments}
                </p>
              </div>

              {project.amenities && project.amenities.length > 0 && (
                <div className="border-t border-[#0B162B]/10 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0B162B] mb-2.5">
                    Verified Project Amenities
                  </p>
                  <ul className="space-y-1.5">
                    {project.amenities.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-[#14171F]/80"
                      >
                        <Check className="w-3.5 h-3.5 text-[#C8A258] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="pt-6 mt-6 border-t border-[#0B162B]/10">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEnquire(project);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0B162B] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#162749] transition-colors cursor-pointer"
              >
                <span>Enquire or Book Site Visit</span>
                <ArrowRight className="w-4 h-4 text-[#C8A258]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
