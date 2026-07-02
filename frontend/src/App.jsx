import { useState, useEffect, useRef } from 'react'

// --- NOUVEAU COMPOSANT : L'Analyseur Visuel ---
const AudioVisualizer = ({ audioUrl }) => {
  const audioRef = useRef(null);
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const animationRef = useRef(null);

  // Nettoyage de la mémoire si l'utilisateur change de piste
  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, [audioUrl]);

  const handlePlay = () => {
    // Les navigateurs exigent qu'un contexte audio soit créé APRÈS une interaction utilisateur (le clic sur Play)
    if (!audioContextRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioContextRef.current = new AudioContext();

      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256; // Contrôle le nombre de barres (ici 128 barres)

      // On connecte la balise <audio> à notre analyseur
      sourceRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
      sourceRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);
    } else if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    drawVisualizer();
  };

  const drawVisualizer = () => {
    if (!canvasRef.current || !analyserRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyserRef.current.getByteFrequencyData(dataArray);

      // 1. On efface l'image précédente avec la couleur de fond
      ctx.fillStyle = '#1e1e1e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. On calcule la largeur de chaque barre selon la taille du canvas
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      // 3. On dessine chaque barre
      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 2; // On divise pour adapter à la hauteur du canvas

        // Effet néon dynamique : plus la fréquence est forte, plus la couleur s'éclaircit
        const r = barHeight + 150 > 255 ? 255 : barHeight + 150;
        ctx.fillStyle = `rgb(${r}, 134, 252)`;

        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 1; // Le "+1" crée l'espace entre les barres
      }
    };
    draw();
  };

  return (
    <div style={{ width: '100%', marginBottom: '15px' }}>
      {/* Le Canvas où l'animation est dessinée */}
      <canvas
        ref={canvasRef}
        width="400"
        height="100"
        style={{
          width: '100%',
          height: '100px',
          backgroundColor: '#1e1e1e',
          borderRadius: '8px',
          marginBottom: '10px'
        }}
      />
      {/* Le lecteur audio. IMPORTANT : crossOrigin="anonymous" permet l'analyse depuis le localhost:3000 */}
      <audio
        ref={audioRef}
        controls
        src={audioUrl}
        crossOrigin="anonymous"
        onPlay={handlePlay}
        style={{ width: '100%', borderRadius: '8px' }}
      />
    </div>
  );
};

// --- COMPOSANT PRINCIPAL ---
function App() {
  const [audioFile, setAudioFile] = useState(null)
  const [speed, setSpeed] = useState(0.85)
  const [reverb, setReverb] = useState(0.5)
  const [bassBoost, setBassBoost] = useState(0)
  const [format, setFormat] = useState('mp3')
  const [isLoading, setIsLoading] = useState(false)
  const [processedFileUrl, setProcessedFileUrl] = useState(null)

  const getDownloadFilename = () => {
    if (!audioFile) return 'slowed_audio';
    const lastDot = audioFile.name.lastIndexOf('.');
    const baseName = lastDot !== -1 ? audioFile.name.substring(0, lastDot) : audioFile.name;
    return `slowed_${baseName}.${format}`;
  };

  const handleFileChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setAudioFile(event.target.files[0])
      setProcessedFileUrl(null)
    }
  }

  const handleApplyEffect = async () => {
    if (!audioFile) return;
    setIsLoading(true);
    setProcessedFileUrl(null);

    const formData = new FormData();
    formData.append('audiofile', audioFile);
    formData.append('speed', speed);
    formData.append('reverb', reverb);
    formData.append('bassBoost', bassBoost);
    formData.append('format', format);

    try {
      const response = await fetch('http://localhost:3000/api/process', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Erreur serveur');

      const data = await response.json();
      setProcessedFileUrl(data.fileUrl);
    } catch (error) {
      console.error('Erreur :', error);
      alert('Erreur lors du traitement.');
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

        <div style={{
          border: `2px dashed ${audioFile ? '#bb86fc' : '#444'}`, backgroundColor: '#252525',
          padding: '30px 20px', borderRadius: '12px', marginBottom: '30px', textAlign: 'center', transition: 'all 0.3s ease'
        }}>
          <input
            type="file" id="file-upload" accept="audio/mp3, audio/wav"
            onChange={handleFileChange} style={{ display: 'none' }}
          />
          <label htmlFor="file-upload" style={{ cursor: 'pointer', display: 'block', color: audioFile ? '#bb86fc' : '#888', fontWeight: audioFile ? '600' : '400' }}>
            {audioFile ? `🎵 ${audioFile.name}` : '📁 Clique ici pour ajouter une piste'}
          </label>
        </div>

        <div style={{ marginBottom: '30px', backgroundColor: '#252525', padding: '20px', borderRadius: '12px' }}>
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '14px', color: '#aaa' }}>Vitesse & Pitch</span>
              <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#bb86fc' }}>{speed}x</span>
            </div>
            <input
              type="range" min="0.5" max="1.5" step="0.05"
              value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#bb86fc', cursor: 'pointer' }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '14px', color: '#aaa' }}>Réverbération</span>
              <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#bb86fc' }}>{Math.round(reverb * 100)}%</span>
            </div>
            <input
              type="range" min="0" max="1" step="0.05"
              value={reverb} onChange={(e) => setReverb(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#bb86fc', cursor: 'pointer' }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '14px', color: '#aaa' }}>Bass Boost</span>
              <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#bb86fc' }}>{bassBoost === 0 ? 'Désactivé' : `+${bassBoost} dB`}</span>
            </div>
            <input
              type="range" min="0" max="15" step="1"
              value={bassBoost} onChange={(e) => setBassBoost(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: '#bb86fc', cursor: 'pointer' }}
            />
          </div>

          <div>
            <span style={{ display: 'block', fontSize: '14px', color: '#aaa', marginBottom: '10px' }}>Format d'exportation</span>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setFormat('mp3')}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  border: format === 'mp3' ? 'none' : '1px solid #444',
                  background: format === 'mp3' ? 'linear-gradient(90deg, #bb86fc, #ff79c6)' : 'transparent',
                  color: format === 'mp3' ? '#121212' : '#aaa',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                MP3 (320 kbps)
              </button>
              <button
                type="button"
                onClick={() => setFormat('wav')}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  border: format === 'wav' ? 'none' : '1px solid #444',
                  background: format === 'wav' ? 'linear-gradient(90deg, #bb86fc, #ff79c6)' : 'transparent',
                  color: format === 'wav' ? '#121212' : '#aaa',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                WAV (Lossless)
              </button>
            </div>
          </div>
        </div>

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

      {/* Remplacement du lecteur basique par notre nouveau Visualiseur */}
      {processedFileUrl && (
        <div style={{
          marginTop: '30px', width: '100%', maxWidth: '500px', backgroundColor: '#1e1e1e',
          padding: '20px', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', animation: 'fadeIn 0.5s ease-in-out'
        }}>
          <h3 style={{ marginTop: 0, textAlign: 'center', color: '#bb86fc', fontSize: '18px', marginBottom: '15px' }}>
            🎧 Prêt à écouter
          </h3>

          <AudioVisualizer audioUrl={processedFileUrl} />

          <a
            href={processedFileUrl} download={getDownloadFilename()}
            style={{
              display: 'block', textAlign: 'center', padding: '12px', backgroundColor: '#252525',
              color: '#fff', textDecoration: 'none', borderRadius: '8px', border: '1px solid #444', fontWeight: '500'
            }}
          >
            Télécharger (.{format.toUpperCase()})
          </a>
        </div>
      )}
    </div>
  )
}

export default App