import { useState } from 'react'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import FileUpload from './components/FileUpload'
import EffectsControls from './components/EffectsControls'
import PlayerContainer from './components/PlayerContainer'
import PresetsControl from './components/PresetsControl'

function App() {
  const [audioFile, setAudioFile] = useState(null)
  const [speed, setSpeed] = useState(0.85)
  const [pitch, setPitch] = useState(0.85)
  const [linkSpeedAndPitch, setLinkSpeedAndPitch] = useState(true)
  const [reverb, setReverb] = useState(0.5)
  const [bassBoost, setBassBoost] = useState(0)
  const [format, setFormat] = useState('mp3')
  const [isLoading, setIsLoading] = useState(false)
  const [processedFileUrl, setProcessedFileUrl] = useState(null)

  const handleSelectPreset = (preset) => {
    if (preset.speed !== undefined) setSpeed(preset.speed);
    if (preset.pitch !== undefined) setPitch(preset.pitch);
    if (preset.reverb !== undefined) setReverb(preset.reverb);
    if (preset.bassBoost !== undefined) setBassBoost(preset.bassBoost);
    if (preset.speed !== undefined && preset.pitch !== undefined) {
      setLinkSpeedAndPitch(preset.speed === preset.pitch);
    }
  };

  const getDownloadFilename = () => {
    if (!audioFile) return 'slowed_audio';
    const lastDot = audioFile.name.lastIndexOf('.');
    const baseName = lastDot !== -1 ? audioFile.name.substring(0, lastDot) : audioFile.name;
    return `slowed_${baseName}.${format}`;
  };

  const handleFileSelect = (file) => {
    setAudioFile(file)
    setProcessedFileUrl(null)
  }

  const handleApplyEffect = async () => {
    if (!audioFile) {
      toast.warn('Veuillez sélectionner un fichier audio avant de lancer la génération.', { theme: 'dark' });
      return;
    }

    setIsLoading(true);
    setProcessedFileUrl(null);
    const toastId = toast.loading('🎛️ Traitement audio FFmpeg en cours...', { theme: 'dark' });

    const formData = new FormData();
    formData.append('audiofile', audioFile);
    formData.append('speed', speed);
    formData.append('pitch', pitch);
    formData.append('reverb', reverb);
    formData.append('bassBoost', bassBoost);
    formData.append('format', format);

    try {
      const response = await fetch('http://localhost:3000/api/process', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erreur lors du traitement audio sur le serveur.');
      }

      const data = await response.json();
      setProcessedFileUrl(data.fileUrl);
      toast.update(toastId, {
        render: '✨ Traitement audio terminé avec succès !',
        type: 'success',
        isLoading: false,
        autoClose: 3500,
        theme: 'dark'
      });
    } catch (error) {
      console.error('Erreur :', error);
      toast.update(toastId, {
        render: error.message || 'Erreur lors de la connexion au serveur audio.',
        type: 'error',
        isLoading: false,
        autoClose: 4500,
        theme: 'dark'
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#121212',
      color: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '40px 20px'
    }}>

      <div style={{
        width: '100%',
        maxWidth: '500px',
        backgroundColor: '#1e1e1e',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
      }}>

        <h1 style={{
          textAlign: 'center', margin: '0 0 30px 0', fontSize: '28px', letterSpacing: '-0.5px',
          background: 'linear-gradient(90deg, #bb86fc, #ff79c6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
        }}>
          SLOWED + REVERB
        </h1>

        <FileUpload audioFile={audioFile} onFileSelect={handleFileSelect} />

        <PresetsControl
          currentSettings={{ speed, pitch, reverb, bassBoost }}
          onSelectPreset={handleSelectPreset}
        />

        <EffectsControls
          speed={speed}
          setSpeed={setSpeed}
          pitch={pitch}
          setPitch={setPitch}
          linkSpeedAndPitch={linkSpeedAndPitch}
          setLinkSpeedAndPitch={setLinkSpeedAndPitch}
          reverb={reverb}
          setReverb={setReverb}
          bassBoost={bassBoost}
          setBassBoost={setBassBoost}
          format={format}
          setFormat={setFormat}
        />

        <button
          onClick={handleApplyEffect} disabled={!audioFile || isLoading}
          style={{
            width: '100%', padding: '16px', backgroundColor: !audioFile || isLoading ? '#333' : '#bb86fc',
            color: !audioFile || isLoading ? '#666' : '#121212', border: 'none', borderRadius: '8px',
            cursor: !audioFile || isLoading ? 'not-allowed' : 'pointer', fontSize: '16px', fontWeight: 'bold',
            transition: 'background-color 0.2s', boxShadow: audioFile && !isLoading ? '0 4px 15px rgba(187, 134, 252, 0.4)' : 'none'
          }}
        >
          {isLoading ? '🎛️ Traitement en cours...' : 'GÉNÉRER LA PISTE'}
        </button>

      </div>

      {processedFileUrl && (
        <PlayerContainer
          processedFileUrl={processedFileUrl}
          downloadFilename={getDownloadFilename()}
          format={format}
        />
      )}

      <ToastContainer position="top-right" autoClose={3500} theme="dark" />
    </div>
  )
}

export default App