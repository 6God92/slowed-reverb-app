import { useEffect, useRef } from 'react';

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

export default AudioVisualizer;
