import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const PresetsControl = ({ currentSettings, onSelectPreset }) => {
  const [presets, setPresets] = useState([]);
  const [presetName, setPresetName] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchPresets = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/presets');
      if (res.ok) {
        const data = await res.json();
        setPresets(data);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des presets :', err);
    }
  };

  useEffect(() => {
    fetchPresets();
  }, []);

  const handleSelectPresetInternal = (preset) => {
    onSelectPreset(preset);
    toast.info(`Preset "${preset.name}" appliqué !`, { theme: 'dark' });
  };

  const handleSavePreset = async (e) => {
    e.preventDefault();
    if (!presetName.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/api/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: presetName,
          speed: currentSettings.speed,
          pitch: currentSettings.pitch,
          reverb: currentSettings.reverb,
          bassBoost: currentSettings.bassBoost,
        }),
      });

      if (res.ok) {
        toast.success(`Preset "${presetName}" sauvegardé avec succès !`, { theme: 'dark' });
        setPresetName('');
        fetchPresets();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erreur lors de la sauvegarde du preset.', { theme: 'dark' });
      }
    } catch (err) {
      console.error('Erreur lors de la sauvegarde :', err);
      toast.error('Impossible de se connecter au serveur backend.', { theme: 'dark' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePreset = async (e, preset) => {
    e.stopPropagation();
    try {
      const res = await fetch(`http://localhost:3000/api/presets/${preset._id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.info(`Preset "${preset.name}" supprimé.`, { theme: 'dark' });
        fetchPresets();
      } else {
        toast.error('Erreur lors de la suppression.', { theme: 'dark' });
      }
    } catch (err) {
      console.error('Erreur lors de la suppression :', err);
      toast.error('Erreur réseau lors de la suppression.', { theme: 'dark' });
    }
  };

  return (
    <div style={{ marginBottom: '25px', backgroundColor: '#252525', padding: '20px', borderRadius: '12px' }}>
      <h3 style={{ fontSize: '15px', color: '#bb86fc', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
        🎛️ Préréglages (Presets)
      </h3>

      {/* Formulaire de sauvegarde */}
      <form onSubmit={handleSavePreset} style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <input
          type="text"
          placeholder="Nom de votre preset (ex: Deep Chill)..."
          value={presetName}
          onChange={(e) => setPresetName(e.target.value)}
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: '8px',
            border: '1px solid #444',
            backgroundColor: '#1e1e1e',
            color: '#ffffff',
            fontSize: '14px',
            outline: 'none',
            transition: 'border-color 0.2s'
          }}
        />
        <button
          type="submit"
          disabled={loading || !presetName.trim()}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: 'none',
            background: loading || !presetName.trim() ? '#333' : 'linear-gradient(90deg, #bb86fc, #ff79c6)',
            color: loading || !presetName.trim() ? '#666' : '#121212',
            fontWeight: 'bold',
            cursor: loading || !presetName.trim() ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            transition: 'opacity 0.2s'
          }}
        >
          Sauvegarder
        </button>
      </form>

      {/* Liste des presets existants */}
      {presets.length === 0 ? (
        <p style={{ fontSize: '13px', color: '#888', margin: 0, fontStyle: 'italic' }}>
          Aucun preset sauvegardé. Ajustez les curseurs et enregistrez vos réglages favoris !
        </p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {presets.map((preset) => (
            <div
              key={preset._id}
              onClick={() => handleSelectPresetInternal(preset)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: '20px',
                border: '1px solid #bb86fc',
                backgroundColor: 'rgba(187, 134, 252, 0.1)',
                color: '#bb86fc',
                fontSize: '13px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <span>{preset.name}</span>
              <button
                type="button"
                onClick={(e) => handleDeletePreset(e, preset)}
                title="Supprimer ce preset"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ff79c6',
                  cursor: 'pointer',
                  fontSize: '14px',
                  lineHeight: '1',
                  padding: '0 2px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PresetsControl;
