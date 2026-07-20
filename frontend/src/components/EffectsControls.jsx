const EffectsControls = ({
  speed,
  setSpeed,
  pitch,
  setPitch,
  linkSpeedAndPitch,
  setLinkSpeedAndPitch,
  reverb,
  setReverb,
  bassBoost,
  setBassBoost,
  format,
  setFormat
}) => {
  const handleSpeedChange = (val) => {
    setSpeed(val);
    if (linkSpeedAndPitch) {
      setPitch(val);
    }
  };

  const handleLinkToggle = (e) => {
    const checked = e.target.checked;
    setLinkSpeedAndPitch(checked);
    if (checked) {
      setPitch(speed);
    }
  };

  const handlePitchChange = (val) => {
    setPitch(val);
    if (linkSpeedAndPitch && val !== speed) {
      setLinkSpeedAndPitch(false);
    }
  };

  return (
    <div style={{ marginBottom: '30px', backgroundColor: '#252525', padding: '20px', borderRadius: '12px' }}>
      {/* Vitesse (Tempo) */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ fontSize: '14px', color: '#aaa' }}>Vitesse (Tempo)</span>
          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#bb86fc' }}>{speed}x</span>
        </div>
        <input
          type="range"
          min="0.5"
          max="1.5"
          step="0.05"
          value={speed}
          onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
          style={{ width: '100%', accentColor: '#bb86fc', cursor: 'pointer' }}
        />
      </div>

      {/* Option de Liaison */}
      <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input
          type="checkbox"
          id="link-speed-pitch"
          checked={linkSpeedAndPitch}
          onChange={handleLinkToggle}
          style={{ accentColor: '#bb86fc', cursor: 'pointer', width: '16px', height: '16px' }}
        />
        <label
          htmlFor="link-speed-pitch"
          style={{ fontSize: '13px', color: '#ccc', cursor: 'pointer', userSelect: 'none' }}
        >
          Lier la hauteur (Pitch) à la vitesse
        </label>
      </div>

      {/* Hauteur des voix (Pitch) */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ fontSize: '14px', color: '#aaa' }}>Hauteur des voix (Pitch)</span>
          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#bb86fc' }}>
            {pitch === 1.0 ? 'Normal (1.0x)' : `${pitch}x`}
          </span>
        </div>
        <input
          type="range"
          min="0.5"
          max="1.5"
          step="0.05"
          value={pitch}
          onChange={(e) => handlePitchChange(parseFloat(e.target.value))}
          style={{ width: '100%', accentColor: '#bb86fc', cursor: 'pointer' }}
        />
      </div>

      {/* Réverbération */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ fontSize: '14px', color: '#aaa' }}>Réverbération</span>
          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#bb86fc' }}>{Math.round(reverb * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={reverb}
          onChange={(e) => setReverb(parseFloat(e.target.value))}
          style={{ width: '100%', accentColor: '#bb86fc', cursor: 'pointer' }}
        />
      </div>

      {/* Bass Boost */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ fontSize: '14px', color: '#aaa' }}>Bass Boost</span>
          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#bb86fc' }}>
            {bassBoost === 0 ? 'Désactivé' : `+${bassBoost} dB`}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="15"
          step="1"
          value={bassBoost}
          onChange={(e) => setBassBoost(parseInt(e.target.value))}
          style={{ width: '100%', accentColor: '#bb86fc', cursor: 'pointer' }}
        />
      </div>

      {/* Format d'exportation */}
      <div>
        <span style={{ display: 'block', fontSize: '14px', color: '#aaa', marginBottom: '10px' }}>
          Format d'exportation
        </span>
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
  );
};

export default EffectsControls;
