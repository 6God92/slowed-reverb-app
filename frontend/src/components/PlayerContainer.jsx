import AudioVisualizer from './AudioVisualizer';

const PlayerContainer = ({ processedFileUrl, downloadFilename, format }) => {
  return (
    <div style={{
      marginTop: '30px',
      width: '100%',
      maxWidth: '500px',
      backgroundColor: '#1e1e1e',
      padding: '20px',
      borderRadius: '16px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
      animation: 'fadeIn 0.5s ease-in-out'
    }}>
      <h3 style={{ marginTop: 0, textAlign: 'center', color: '#bb86fc', fontSize: '18px', marginBottom: '15px' }}>
        🎧 Prêt à écouter
      </h3>

      <AudioVisualizer audioUrl={processedFileUrl} />

      <a
        href={processedFileUrl}
        download={downloadFilename}
        style={{
          display: 'block',
          textAlign: 'center',
          padding: '12px',
          backgroundColor: '#252525',
          color: '#fff',
          textDecoration: 'none',
          borderRadius: '8px',
          border: '1px solid #444',
          fontWeight: '500'
        }}
      >
        Télécharger (.{format.toUpperCase()})
      </a>
    </div>
  );
};

export default PlayerContainer;
