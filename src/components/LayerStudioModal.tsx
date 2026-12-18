import { useEffect, useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import type { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Layers,
  Palette,
  Save,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import { LAYER_TEMPLATES } from '../data/verifiedPortfolio';
import { createCleanId, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { BLUEPRINT_LIMITS } from '../types/realestate';

interface LayerStudioModalProps {
  isOpen: boolean;
  initialCategory?: '2 BHK' | '3 BHK' | '4 BHK';
  user: User | null;
  onRequireSignIn: () => Promise<void>;
  onClose: () => void;
}

interface ParsedLayer {
  index: number;
  id: string;
  label: string;
  visible: boolean;
  color: string;
}

interface ParsedTextNode {
  index: number;
  content: string;
}

const STUDIO_PALETTES = [
  { name: 'Midnight Navy', color: '#0B162B' },
  { name: 'Champagne Gold', color: '#C8A258' },
  { name: 'Warm Sand', color: '#EAE6DC' },
  { name: 'Alabaster', color: '#FAF9F6' },
  { name: 'Slate Mist', color: '#E8EEF6' },
  { name: 'Charcoal', color: '#14171F' },
];

function sanitizeSvg(rawSvg: string): string {
  return DOMPurify.sanitize(rawSvg, {
    USE_PROFILES: { svg: true },
  });
}

function parseSvgStructure(cleanSvg: string): {
  layers: ParsedLayer[];
  texts: ParsedTextNode[];
} {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(cleanSvg, 'image/svg+xml');
    const svgEl = xmlDoc.querySelector('svg');
    if (!svgEl) return { layers: [], texts: [] };

    const groupNodes = Array.from(svgEl.children).filter(
      (el) => el.tagName.toLowerCase() === 'g'
    );

    const layers: ParsedLayer[] = groupNodes.map((g, index) => {
      const id = g.getAttribute('id') || `Layer-${index + 1}`;
      const label = id.replace(/[-_]/g, ' ');
      const displayAttr = g.getAttribute('display');
      const styleAttr = g.getAttribute('style') || '';
      const visible =
        displayAttr !== 'none' && !styleAttr.includes('display:none') && !styleAttr.includes('display: none');
      const firstShape = g.querySelector('rect, path, circle, polygon, line');
      const color =
        firstShape?.getAttribute('fill') && firstShape.getAttribute('fill') !== 'none'
          ? firstShape.getAttribute('fill') || '#0B162B'
          : firstShape?.getAttribute('stroke') || '#0B162B';
      return { index, id, label, visible, color };
    });

    const textNodes = Array.from(svgEl.querySelectorAll('text'));
    const texts: ParsedTextNode[] = textNodes.map((t, index) => ({
      index,
      content: t.textContent || '',
    }));

    return { layers, texts };
  } catch {
    return { layers: [], texts: [] };
  }
}

export function LayerStudioModal({
  isOpen,
  initialCategory = '3 BHK',
  user,
  onRequireSignIn,
  onClose,
}: LayerStudioModalProps) {
  const [category, setCategory] = useState<'2 BHK' | '3 BHK' | '4 BHK' | 'Custom'>(initialCategory);
  const [svgMarkup, setSvgMarkup] = useState<string>(() =>
    sanitizeSvg(LAYER_TEMPLATES[initialCategory])
  );
  const [layoutTitle, setLayoutTitle] = useState<string>(`${initialCategory} Residence Layout`);
  const [aiPrompt, setAiPrompt] = useState<string>(
    'Modern luxury 3 BHK Pune apartment floor plan with wide balcony terrace and master suite'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(
    null
  );

  useEffect(() => {
    if (isOpen) {
      setCategory(initialCategory);
      setSvgMarkup(sanitizeSvg(LAYER_TEMPLATES[initialCategory]));
      setLayoutTitle(`${initialCategory} Residence Layout`);
      setFeedback(null);
    }
  }, [isOpen, initialCategory]);

  const sanitizedPreview = useMemo(() => sanitizeSvg(svgMarkup), [svgMarkup]);
  const { layers, texts } = useMemo(
    () => parseSvgStructure(sanitizedPreview),
    [sanitizedPreview]
  );

  if (!isOpen) return null;

  const mutateSvg = (mutator: (svgEl: SVGSVGElement) => void) => {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(sanitizedPreview, 'image/svg+xml');
    const svgEl = xmlDoc.querySelector('svg');
    if (!svgEl) return;
    mutator(svgEl);
    const serialized = new XMLSerializer().serializeToString(svgEl);
    setSvgMarkup(sanitizeSvg(serialized));
  };

  const handleToggleLayer = (layerIndex: number) => {
    mutateSvg((svgEl) => {
      const groups = Array.from(svgEl.children).filter(
        (el) => el.tagName.toLowerCase() === 'g'
      );
      const target = groups[layerIndex];
      if (!target) return;
      const isHidden = target.getAttribute('display') === 'none';
      if (isHidden) {
        target.removeAttribute('display');
      } else {
        target.setAttribute('display', 'none');
      }
    });
  };

  const handleMoveLayer = (layerIndex: number, direction: -1 | 1) => {
    mutateSvg((svgEl) => {
      const groups = Array.from(svgEl.children).filter(
        (el) => el.tagName.toLowerCase() === 'g'
      );
      const target = groups[layerIndex];
      const swapWith = groups[layerIndex + direction];
      if (!target || !swapWith) return;
      if (direction === -1) {
        svgEl.insertBefore(target, swapWith);
      } else {
        svgEl.insertBefore(swapWith, target);
      }
    });
  };

  const handleRecolorLayer = (layerIndex: number, newColor: string) => {
    mutateSvg((svgEl) => {
      const groups = Array.from(svgEl.children).filter(
        (el) => el.tagName.toLowerCase() === 'g'
      );
      const target = groups[layerIndex];
      if (!target) return;
      const shapes = target.querySelectorAll('rect, path, circle, polygon, line, text');
      shapes.forEach((shape) => {
        const currentFill = shape.getAttribute('fill');
        const currentStroke = shape.getAttribute('stroke');
        if (currentFill && currentFill !== 'none') {
          shape.setAttribute('fill', newColor);
        } else if (currentStroke && currentStroke !== 'none') {
          shape.setAttribute('stroke', newColor);
        }
      });
    });
  };

  const handleEditText = (textIndex: number, newValue: string) => {
    mutateSvg((svgEl) => {
      const textNodes = Array.from(svgEl.querySelectorAll('text'));
      const target = textNodes[textIndex];
      if (target) {
        target.textContent = newValue;
      }
    });
  };

  const handleSelectTemplate = (preset: '2 BHK' | '3 BHK' | '4 BHK') => {
    setCategory(preset);
    setLayoutTitle(`${preset} Residence Layout`);
    setSvgMarkup(sanitizeSvg(LAYER_TEMPLATES[preset]));
    setFeedback(null);
  };

  const handleGenerateAiLayers = async () => {
    setFeedback(null);
    setIsGenerating(true);
    try {
      const response = await fetch('/api/studio/generate-layers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt, aspectRatio: '4:3' }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to generate editable SVG layers.');
      }
      const cleanSvg = sanitizeSvg(data.svg);
      setSvgMarkup(cleanSvg);
      setCategory('Custom');
      setLayoutTitle('Custom AI Residence Concept');
      setFeedback({
        type: 'success',
        message: 'Generated editable SVG layers via Nano Banana 3.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'AI layer generation failed. You can continue customizing the architectural templates below.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportSvg = () => {
    const blob = new Blob([sanitizedPreview], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${layoutTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveToCloud = async () => {
    setFeedback(null);
    if (!user) {
      await onRequireSignIn();
      return;
    }
    if (sanitizedPreview.length > BLUEPRINT_LIMITS.SVG_MAX) {
      setFeedback({
        type: 'error',
        message: 'Layout exceeds maximum allowed SVG size (200 KB).',
      });
      return;
    }
    setIsSaving(true);
    const layoutId = createCleanId('layout');
    try {
      await setDoc(doc(db, 'savedLayouts', layoutId), {
        ownerUid: user.uid,
        title: layoutTitle.trim().slice(0, 120) || 'Custom Residence Layout',
        category,
        svgContent: sanitizedPreview,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setFeedback({
        type: 'success',
        message: 'Layout saved to your Atharv Buildcon account.',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `savedLayouts/${layoutId}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#081121]/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Floor Plan & Editable Layer Studio"
    >
      <div className="bg-[#FAF9F6] text-[#14171F] w-full max-w-6xl border border-[#C8A258]/40 shadow-2xl overflow-hidden my-auto">
        <div className="bg-[#0B162B] text-white px-6 py-4 flex items-center justify-between border-b border-[#C8A258]/30">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#C8A258] font-medium">
              Architectural Layer Studio
            </p>
            <h3 className="font-display text-2xl text-white">
              Interactive Residence Layout & SVG Customizer
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close layer studio"
            className="p-2 text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Canvas Preview */}
          <div className="lg:col-span-7 p-6 bg-[#F1EDE5] border-b lg:border-b-0 lg:border-r border-[#0B162B]/10 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 bg-white p-1 border border-[#0B162B]/10">
                {(['2 BHK', '3 BHK', '4 BHK'] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectTemplate(preset)}
                    className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      category === preset
                        ? 'bg-[#0B162B] text-white'
                        : 'text-[#14171F]/70 hover:text-[#0B162B]'
                    }`}
                  >
                    {preset} Plan
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveToCloud}
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-white border border-[#0B162B]/20 text-[#0B162B] hover:border-[#C8A258] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  {isSaving ? 'Saving...' : user ? 'Save Layout' : 'Sign In to Save'}
                </button>
                <button
                  type="button"
                  onClick={handleExportSvg}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-[#0B162B] text-white hover:bg-[#162749] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#C8A258]" />
                  Export SVG
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#0B162B]/12 p-4 flex items-center justify-center min-h-[360px] overflow-hidden">
              <div
                className="w-full max-w-[720px] [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[440px]"
                dangerouslySetInnerHTML={{ __html: sanitizedPreview }}
              />
            </div>

            {/* AI Layer Generation Bar (Nano Banana 3 server-side) */}
            <div className="bg-white border border-[#0B162B]/12 p-4">
              <label
                htmlFor="ai-layer-prompt"
                className="block text-xs font-semibold uppercase tracking-wider text-[#0B162B] mb-2"
              >
                Generate Custom Layered SVG Concept (Nano Banana 3)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="ai-layer-prompt"
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  maxLength={500}
                  placeholder="Describe an architectural layout or elevation..."
                  className="flex-1 px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6] focus:outline-none focus:border-[#C8A258]"
                />
                <button
                  type="button"
                  onClick={handleGenerateAiLayers}
                  disabled={isGenerating}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-[#C8A258] text-[#0B162B] hover:bg-[#DEC284] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isGenerating ? 'Generating...' : 'Generate AI Layers'}
                </button>
              </div>
              {feedback && (
                <p
                  className={`mt-2 text-xs leading-relaxed ${
                    feedback.type === 'error' ? 'text-red-700' : 'text-emerald-800'
                  }`}
                >
                  {feedback.message}
                </p>
              )}
            </div>
          </div>

          {/* Right Layer, Typography & Color Controls */}
          <div className="lg:col-span-5 p-6 space-y-6 max-h-[680px] overflow-y-auto">
            <div>
              <label
                htmlFor="layout-title-input"
                className="block text-xs font-semibold uppercase tracking-wider text-[#14171F]/70 mb-1.5"
              >
                Layout Name
              </label>
              <input
                id="layout-title-input"
                type="text"
                value={layoutTitle}
                onChange={(e) => setLayoutTitle(e.target.value)}
                maxLength={120}
                className="w-full px-3 py-2 text-sm border border-[#0B162B]/20 bg-white focus:outline-none focus:border-[#C8A258]"
              />
            </div>

            {/* Layer Order, Visibility & Color Restyling */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Layers className="w-4 h-4 text-[#C8A258]" />
                <h4 className="text-sm font-semibold text-[#0B162B]">
                  Architectural Layers ({layers.length})
                </h4>
              </div>
              <div className="space-y-2">
                {layers.length === 0 ? (
                  <p className="text-xs text-[#14171F]/60">
                    No grouped &lt;g&gt; layers detected in this SVG.
                  </p>
                ) : (
                  layers.map((layer) => (
                    <div
                      key={`${layer.id}-${layer.index}`}
                      className="bg-white border border-[#0B162B]/12 p-3 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#0B162B] truncate">
                          {layer.label}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveLayer(layer.index, -1)}
                            disabled={layer.index === 0}
                            title="Move layer down in SVG stack"
                            className="p-1.5 text-[#14171F]/70 hover:text-[#0B162B] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveLayer(layer.index, 1)}
                            disabled={layer.index === layers.length - 1}
                            title="Move layer up in SVG stack"
                            className="p-1.5 text-[#14171F]/70 hover:text-[#0B162B] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleLayer(layer.index)}
                            title={layer.visible ? 'Hide layer' : 'Show layer'}
                            className="p-1.5 text-[#0B162B] hover:text-[#C8A258] cursor-pointer"
                          >
                            {layer.visible ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 opacity-45" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Palette className="w-3 h-3 text-[#14171F]/50 mr-1" />
                        {STUDIO_PALETTES.map((swatch) => (
                          <button
                            key={swatch.color}
                            type="button"
                            title={`Apply ${swatch.name}`}
                            onClick={() => handleRecolorLayer(layer.index, swatch.color)}
                            className="w-4 h-4 border border-[#0B162B]/25 cursor-pointer transition-transform hover:scale-110"
                            style={{ backgroundColor: swatch.color }}
                          />
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Live Text Copy Editing */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Type className="w-4 h-4 text-[#C8A258]" />
                <h4 className="text-sm font-semibold text-[#0B162B]">
                  Live Blueprint Labels ({texts.length})
                </h4>
              </div>
              <div className="space-y-2">
                {texts.map((txt) => (
                  <input
                    key={txt.index}
                    type="text"
                    value={txt.content}
                    onChange={(e) => handleEditText(txt.index, e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-[#0B162B]/15 bg-white focus:outline-none focus:border-[#C8A258]"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
