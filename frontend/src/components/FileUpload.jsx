import { useState } from 'react';
import { toast } from 'react-toastify';

const FileUpload = ({ audioFile, onFileSelect }) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const validateAndSelectFile = (file) => {
    const validExtensions = ['.mp3', '.wav', '.ogg', '.flac', '.m4a', '.aac'];
    const fileNameLower = file.name.toLowerCase();
    const isValidExtension = validExtensions.some(ext => fileNameLower.endsWith(ext));
    const isValidType = file.type ? file.type.startsWith('audio/') : isValidExtension;

    if (isValidType || isValidExtension) {
      onFileSelect(file);
      toast.success(`Fichier "${file.name}" sélectionné !`, { theme: 'dark' });
    } else {
      toast.error(`Format non supporté (${file.name.substring(file.name.lastIndexOf('.'))}). Choisissez un fichier audio (MP3, WAV, FLAC, OGG, M4A).`, {
        theme: 'dark'
      });
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSelectFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSelectFile(e.target.files[0]);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        border: `2px dashed ${isDragOver ? '#ff79c6' : audioFile ? '#bb86fc' : '#444'}`,
        backgroundColor: isDragOver ? '#2d2d2d' : '#252525',
        padding: '30px 20px',
        borderRadius: '12px',
        marginBottom: '30px',
        textAlign: 'center',
        transition: 'all 0.3s ease',
        transform: isDragOver ? 'scale(1.02)' : 'none'
      }}
    >
      <input
        type="file"
        id="file-upload"
        accept="audio/mp3, audio/wav"
        onChange={handleInputChange}
        style={{ display: 'none' }}
      />
      <label
        htmlFor="file-upload"
        style={{
          cursor: 'pointer',
          display: 'block',
          color: audioFile ? '#bb86fc' : '#888',
          fontWeight: audioFile ? '600' : '400'
        }}
      >
        {isDragOver 
          ? '📥 Déposez le fichier ici !' 
          : audioFile 
            ? `🎵 ${audioFile.name}` 
            : '📁 Clique ici ou glisse un fichier pour l\'ajouter'}
      </label>
    </div>
  );
};

export default FileUpload;
