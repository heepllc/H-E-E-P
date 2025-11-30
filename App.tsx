import React, { useState, useCallback, useEffect } from 'react';
import { generateNecklaceSet } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import { Spinner } from './components/Spinner';
import { UploadIcon, DownloadIcon, PhotoIcon } from './components/Icon';

type GenItem = { dataUrl: string; name: string };

export default function App() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [results, setResults] = useState<GenItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);

  useEffect(() => {
    const checkKey = async () => {
      // Check if the AI Studio environment has a selected key
      if ((window as any).aistudio && (window as any).aistudio.hasSelectedApiKey) {
        const has = await (window as any).aistudio.hasSelectedApiKey();
        setHasApiKey(has);
      } else {
        // Fallback for local dev or environments where aistudio is not injected
        // Assume env var is set if this check fails
        setHasApiKey(true);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    try {
      if ((window as any).aistudio && (window as any).aistudio.openSelectKey) {
        await (window as any).aistudio.openSelectKey();
        setHasApiKey(true);
      }
    } catch (e) {
      console.error("Key selection failed", e);
      // Reset state if needed or show error
      setHasApiKey(false);
    }
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedImage(file);
    setResults([]);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreviewUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleGenerateClick = useCallback(async () => {
    if (!selectedImage) {
      setError('Lütfen bir kolye görseli yükleyin.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResults([]);
    setProgress(0);

    try {
      const { base64Data, mimeType } = await fileToBase64(selectedImage);
      // Ensure we have the latest key context before calling
      const outs = await generateNecklaceSet(base64Data, mimeType, (i, total) => {
        setProgress(Math.round((i / total) * 100));
      });
      setResults(outs);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Beklenmeyen bir hata oluştu.');
      
      // If error indicates missing key/entity, might prompt user again
      if (err instanceof Error && err.message.includes("Requested entity was not found")) {
         setHasApiKey(false);
      }
    } finally {
      setIsLoading(false);
    }
  }, [selectedImage]);

  // ZIP istemiyorsun: sırayla tek tek indirme
  const handleDownloadAll = async () => {
    for (const r of results) {
      const a = document.createElement('a');
      a.href = r.dataUrl;
      a.download = r.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      await new Promise(res => setTimeout(res, 120)); // tarayıcıyı boğmamak için minik gecikme
    }
  };

  const canGenerate = !!selectedImage && !isLoading;

  if (!hasApiKey) {
    return (
      <div className="min-h-screen bg-base-100 flex flex-col items-center justify-center p-6 text-center">
         <div className="max-w-lg bg-base-200 p-8 rounded-2xl shadow-xl space-y-6">
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">
              API Anahtarı Gerekli
            </h1>
            <p className="text-gray-300 text-lg">
              Yüksek kaliteli <b>Gemini 3 Pro (Nano Banana Pro)</b> modelini kullanmak için lütfen faturalı bir Google Cloud projesinden API anahtarı seçin.
            </p>
            <div className="pt-2">
              <button 
                onClick={handleSelectKey}
                className="w-full py-3 px-6 rounded-lg text-white font-bold bg-brand-primary hover:bg-brand-secondary transition-all shadow-lg hover:shadow-brand-primary/50"
              >
                API Anahtarı Seç
              </button>
            </div>
            <p className="text-sm text-gray-500 pt-4">
              Daha fazla bilgi için: <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-brand-light">Google AI Faturalandırma Dokümantasyonu</a>
            </p>
         </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-light">
            Necklace Mockup – 10 Scenes (Auto)
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Tek seferde 5 Gerçekçi Model + 5 Detay (El ile), otomatik prompt, 2000×2000 JPEG. <span className="text-brand-light text-xs uppercase tracking-wide border border-brand-light px-2 py-0.5 rounded-full ml-2">Nano Banana Pro</span>
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls */}
          <div className="bg-base-200 p-6 rounded-2xl shadow-lg flex flex-col space-y-6">
            <div>
              <label htmlFor="file-upload" className="text-lg font-semibold mb-2 block">1. Kolyeyi Yükle</label>
              <label
                htmlFor="file-upload"
                className="group relative flex justify-center w-full h-32 px-6 pt-5 pb-6 border-2 border-dashed border-gray-500 rounded-md cursor-pointer hover:border-brand-primary transition-colors"
              >
                <div className="space-y-1 text-center">
                  <UploadIcon className="mx-auto h-12 w-12 text-gray-400 group-hover:text-brand-primary transition-colors" />
                  <p className="text-sm text-gray-400">
                    <span className="font-medium text-brand-secondary group-hover:text-brand-light">Dosya yükle</span> veya sürükle-bırak
                  </p>
                  <p className="text-xs text-gray-500">PNG / JPG / WEBP • 10MB</p>
                </div>
                <input id="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
              </label>
            </div>

            {/* Prompt alanı YOK */}

            <button
              onClick={handleGenerateClick}
              disabled={!canGenerate}
              className={`w-full flex justify-center items-center py-3 px-4 rounded-md text-base font-medium text-white ${
                canGenerate ? 'bg-brand-primary hover:bg-brand-secondary' : 'bg-base-300 cursor-not-allowed'
              } transition-all duration-300`}
            >
              {isLoading ? (
                <>
                  <Spinner />
                  {progress ? `Üretiliyor… ${progress}%` : 'Üretiliyor…'}
                </>
              ) : (
                '10 Görsel Üret (5 model + 5 detay)'
              )}
            </button>

            {results.length > 0 && (
              <button
                onClick={handleDownloadAll}
                className="w-full flex justify-center items-center py-3 px-4 rounded-md text-base font-medium text-white bg-green-600 hover:bg-green-700 transition"
              >
                <DownloadIcon className="w-5 h-5 mr-2" />
                Toplu İndir (tek tek)
              </button>
            )}
          </div>

          {/* Preview */}
          <div className="bg-base-200 p-6 rounded-2xl shadow-lg flex flex-col min-h-[400px]">
            <div className="w-full flex-1">
              {isLoading && (
                <div className="w-full h-full min-h-[300px] bg-black/40 flex flex-col items-center justify-center rounded-lg">
                  <Spinner />
                  <p className="mt-2 text-white">Görseller oluşturuluyor…</p>
                </div>
              )}

              {error && !isLoading && (
                <div className="text-center text-red-400 p-4 border border-dashed border-red-400 rounded-md">
                  <p className="font-semibold">Hata</p>
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {!isLoading && !error && results.length === 0 && (
                <div className="text-center text-gray-500">
                  {imagePreviewUrl ? (
                    <>
                      <img src={imagePreviewUrl} alt="Selected preview" className="mx-auto max-h-[420px] object-contain rounded-lg" />
                      <p className="mt-2 opacity-70">Yukarıdan “10 Görsel Üret”e tıkla.</p>
                    </>
                  ) : (
                    <>
                      <PhotoIcon className="mx-auto h-24 w-24" />
                      <p>Görsel yüklediğinde burada önizleme görünür.</p>
                    </>
                  )}
                </div>
              )}

              {!isLoading && results.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  {results.map((r, i) => (
                    <figure key={i} className="bg-base-300 p-2 rounded-lg">
                      <img src={r.dataUrl} alt={r.name} className="w-full h-auto rounded-md" />
                      <figcaption className="mt-1 text-xs opacity-70 truncate">{r.name}</figcaption>
                      <a
                        href={r.dataUrl}
                        download={r.name}
                        className="mt-2 inline-flex w-full items-center justify-center text-sm py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-white"
                      >
                        İndir
                      </a>
                    </figure>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}