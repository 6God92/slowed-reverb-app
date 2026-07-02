const express = require('express');
const cors = require('cors');
const multer = require('multer');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// S'assurer que les dossiers existent
const uploadDir = path.join(__dirname, 'uploads');
const processedDir = path.join(__dirname, 'processed');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
if (!fs.existsSync(processedDir)) fs.mkdirSync(processedDir);

// On expose le dossier 'processed' pour que le frontend puisse lire les fichiers finaux
app.use('/processed', express.static(processedDir));

const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 50 * 1024 * 1024 }
});

app.post('/api/process', upload.single('audiofile'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Aucun fichier reçu.' });
    }

    const speed = parseFloat(req.body.speed) || 0.85;
    // On convertit la valeur de la reverb (0 à 1) pour le filtre aecho de FFmpeg
    // aecho=in_gain:out_gain:delays:decays
    const delay = 60; // millisecondes (taille de la pièce)
    const decay = parseFloat(req.body.reverb) || 0.5; // durée de la réverbération
    const bassBoost = parseFloat(req.body.bassBoost) || 0; // gain en dB pour le bass boost
    const format = req.body.format || 'mp3'; // format d'export ('mp3' ou 'wav')

    const inputPath = req.file.path;
    const ext = format === 'wav' ? 'wav' : 'mp3';
    const outputFilename = `slowed_${Date.now()}.${ext}`;
    const outputPath = path.join(processedDir, outputFilename);

    console.log(`Lancement du traitement pour : ${req.file.originalname} (${format.toUpperCase()})`);

    // Configuration des filtres audio FFmpeg
    // 1. asetrate: modifie le pitch et le tempo ensemble (on assume une base standard de 44100Hz)
    // 2. aresample: remet le fichier à un format standard pour les lecteurs
    // 3. bass: égaliseur étagère (shelf) pour booster les basses si activé
    // 4. aecho: applique la réverbération
    // 5. alimiter: limiteur de crête pour éviter la distorsion par saturation (clipping)
    const audioFilters = [
        `asetrate=44100*${speed}`,
        `aresample=44100`
    ];

    if (bassBoost > 0) {
        audioFilters.push(`bass=g=${bassBoost}`);
    }

    audioFilters.push(`aecho=0.8:0.9:${delay}:${decay}`);
    audioFilters.push('alimiter=limit=-1dB');

    let ffmpegCmd = ffmpeg(inputPath).audioFilters(audioFilters);

    if (format === 'wav') {
        ffmpegCmd = ffmpegCmd.toFormat('wav').audioCodec('pcm_s16le');
    } else {
        ffmpegCmd = ffmpegCmd.toFormat('mp3').audioBitrate('320k');
    }

    ffmpegCmd
        .on('start', (commandLine) => {
            console.log('Spawned FFmpeg with command:', commandLine);
        })
        .on('end', () => {
            console.log('Traitement terminé avec succès !');
            // On peut supprimer le fichier temporaire d'origine pour faire de la place
            fs.unlinkSync(inputPath);

            // On renvoie l'URL du fichier final au frontend
            res.json({
                message: 'Effet appliqué avec succès !',
                fileUrl: `http://localhost:${PORT}/processed/${outputFilename}`
            });
        })
        .on('error', (err) => {
            console.error('Erreur FFmpeg :', err.message);
            res.status(500).json({ error: 'Erreur lors du traitement audio.' });
        })
        .save(outputPath);
});

app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
});