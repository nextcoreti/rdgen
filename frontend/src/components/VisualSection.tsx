'use client';

import { useRef, useState, useEffect } from 'react';
import { BuildConfig, ThemeMode, PermissionMode } from '@/types';

interface VisualSectionProps {
  config: BuildConfig;
  onChange: (updates: Partial<BuildConfig>) => void;
}

// Helper to ensure base64 has proper data URL prefix
function toDataUrl(base64: string | undefined): string | null {
  if (!base64) return null;
  if (base64.startsWith('data:')) return base64;
  return `data:image/png;base64,${base64}`;
}

const HEX = /^#[0-9a-fA-F]{6}$/;
const pick = (v: string | undefined, stock: string) => (HEX.test(v || '') ? (v as string) : stock);

// One theme color: picker + hex text; '' keeps the stock RustDesk color.
function ColorField({ label, stock, value, onChange }: {
  label: string; stock: string; value?: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <span className="text-xs text-gray-300">{label}</span>
      <div className="flex items-center gap-2 mt-1">
        <input type="color" value={pick(value, stock)} onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-8 w-12 rounded cursor-pointer bg-transparent border border-[#333] p-0" aria-label={label} />
        <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value.trim())}
          placeholder={`${stock} (original)`} className="input-field flex-1 text-xs" />
        {value && (
          <button type="button" onClick={() => onChange('')} className="text-red-500 hover:text-red-400 text-xs px-1"
            aria-label={`Limpar ${label}`}>
            <i className="fas fa-times"></i>
          </button>
        )}
      </div>
    </div>
  );
}

export default function VisualSection({ config, onChange }: VisualSectionProps) {
  const iconInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const privacyInputRef = useRef<HTMLInputElement>(null);
  const [iconPreview, setIconPreview] = useState<string | null>(toDataUrl(config.iconBase64));
  const [logoPreview, setLogoPreview] = useState<string | null>(toDataUrl(config.logoBase64));
  const [privacyPreview, setPrivacyPreview] = useState<string | null>(toDataUrl(config.privacyBase64));
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>('dark');
  const isNextcore = (config.version || '').endsWith('-nextcore');

  // Update previews when config changes (e.g., when loading a saved config)
  useEffect(() => {
    setIconPreview(toDataUrl(config.iconBase64));
  }, [config.iconBase64]);

  useEffect(() => {
    setLogoPreview(toDataUrl(config.logoBase64));
  }, [config.logoBase64]);

  useEffect(() => {
    setPrivacyPreview(toDataUrl(config.privacyBase64));
  }, [config.privacyBase64]);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'icon' | 'logo' | 'privacy'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('png')) {
      alert('Please upload a PNG file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (type === 'icon') {
        setIconPreview(base64);
        onChange({ iconBase64: base64 });
      } else if (type === 'logo') {
        setLogoPreview(base64);
        onChange({ logoBase64: base64 });
      } else {
        setPrivacyPreview(base64);
        onChange({ privacyBase64: base64 });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="section">
      <h2 className="section-title">
        <i className="fas fa-paint-brush text-sm"></i>
        Visual
      </h2>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="input-label">App Icon (PNG)</label>
          <input
            ref={iconInputRef}
            type="file"
            accept="image/png"
            onChange={(e) => handleFileChange(e, 'icon')}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => iconInputRef.current?.click()}
            className="btn-secondary w-full text-xs"
          >
            <i className="fas fa-upload mr-1"></i>
            Upload Icon
          </button>
          {iconPreview && (
            <div className="mt-1 p-1 bg-[#222] rounded inline-flex items-center">
              <img src={iconPreview} alt="Icon" className="max-h-10 max-w-10" />
              <button
                type="button"
                onClick={() => { setIconPreview(null); onChange({ iconBase64: undefined }); }}
                className="ml-1 text-red-500 hover:text-red-400 text-xs"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
          )}
        </div>

        <div>
          <label className="input-label">App Logo (PNG)</label>
          <input
            ref={logoInputRef}
            type="file"
            accept="image/png"
            onChange={(e) => handleFileChange(e, 'logo')}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => logoInputRef.current?.click()}
            className="btn-secondary w-full text-xs"
          >
            <i className="fas fa-upload mr-1"></i>
            Upload Logo
          </button>
          {logoPreview && (
            <div className="mt-1 p-1 bg-[#222] rounded inline-flex items-center">
              <img src={logoPreview} alt="Logo" className="max-h-10" />
              <button
                type="button"
                onClick={() => { setLogoPreview(null); onChange({ logoBase64: undefined }); }}
                className="ml-1 text-red-500 hover:text-red-400 text-xs"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mb-3">
        <label className="input-label">Custom Privacy Screen (PNG)</label>
        <input
          ref={privacyInputRef}
          type="file"
          accept="image/png"
          onChange={(e) => handleFileChange(e, 'privacy')}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => privacyInputRef.current?.click()}
          className="btn-secondary w-full text-xs"
        >
          <i className="fas fa-upload mr-1"></i>
          Upload Privacy Screen
        </button>
        {privacyPreview && (
          <div className="mt-1 p-1 bg-[#222] rounded inline-flex items-center">
            <img src={privacyPreview} alt="Privacy Screen" className="max-h-10" />
            <button
              type="button"
              onClick={() => { setPrivacyPreview(null); onChange({ privacyBase64: undefined }); }}
              className="ml-1 text-red-500 hover:text-red-400 text-xs"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="input-label">Theme</label>
          <select
            value={config.theme}
            onChange={(e) => onChange({ theme: e.target.value as ThemeMode })}
            className="input-field"
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <div>
          <label className="input-label">Mode</label>
          <select
            value={config.themeMode}
            onChange={(e) => onChange({ themeMode: e.target.value as PermissionMode })}
            className="input-field"
          >
            <option value="default">Default</option>
            <option value="override">Override</option>
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label className="input-label">Theme colors</label>
        <p className="text-xs text-gray-500 mb-2">
          Opcional: vazio mantém a cor original do RustDesk. Vale para Windows 64-bit, macOS, Linux e Android
          (não para o Windows 32-bit).
          {isNextcore && ' No tema NextCore só a cor de destaque é usada.'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ColorField label="Accent (destaque)" stock="#0071FF" value={config.accentColor}
            onChange={(v) => onChange({ accentColor: v })} />
          {!isNextcore && (
            <>
              <ColorField label="Light surface (fundo claro)" stock="#EFEFF2" value={config.themeSurfaceLight}
                onChange={(v) => onChange({ themeSurfaceLight: v })} />
              <ColorField label="Dark surface (fundo escuro)" stock="#18191E" value={config.themeSurfaceDark}
                onChange={(v) => onChange({ themeSurfaceDark: v })} />
              <ColorField label='ID / "me"' stock="#21790B" value={config.themeMeColor}
                onChange={(v) => onChange({ themeMeColor: v })} />
            </>
          )}
        </div>
        {config.platform === 'windows-x86' && (
          <p className="text-yellow-500 text-xs mt-2">O Windows 32-bit usa a interface antiga: as cores não são aplicadas.</p>
        )}

        <div className="mt-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="input-label mb-0">Prévia do cliente</span>
            {(['light', 'dark'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setPreviewMode(m)}
                className={`text-xs px-2 py-0.5 rounded border ${previewMode === m ? 'border-primary text-white' : 'border-[#333] text-gray-400'}`}>
                {m}
              </button>
            ))}
          </div>
          {(() => {
            const accent = pick(config.accentColor, '#0071FF');
            const light = previewMode === 'light';
            const surface = light ? pick(isNextcore ? '' : config.themeSurfaceLight, '#EFEFF2') : pick(isNextcore ? '' : config.themeSurfaceDark, '#18191E');
            const card = light ? '#FFFFFF' : '#24252B';
            const me = pick(isNextcore ? '' : config.themeMeColor, '#21790B');
            const text = light ? '#222' : '#ddd';
            return (
              <div className="rounded border border-[#333] p-3" style={{ background: surface }}>
                <div className="flex items-center gap-2 text-xs font-semibold mb-2" style={{ color: text }}>
                  <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: accent }}></span>
                  {config.appName || 'App'}
                </div>
                <div className="rounded p-3" style={{ background: card }}>
                  <div className="font-mono text-lg font-bold tracking-wider" style={{ color: me }}>1 234 567</div>
                  <div className="text-xs mb-2" style={{ color: light ? '#666' : '#999' }}>ready to connect</div>
                  <span className="inline-block text-xs text-white font-semibold px-3 py-1 rounded" style={{ background: accent }}>Connect</span>
                </div>
              </div>
            );
          })()}
          <p className="text-xs text-gray-500 mt-1">Prévia aproximada; as cores são compiladas no cliente durante o build.</p>
        </div>
      </div>
    </div>
  );
}
