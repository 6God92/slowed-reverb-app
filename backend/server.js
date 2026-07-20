const express = require('express');
const cors = require('cors');
const multer = require('multer');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const Preset = require('./models/Preset');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Connexion MongoDB Atlas (Exact Direct Seedlist Hostnames)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://oumjunior92_db_user:5YF5SYlNWVJ35Qkw@ac-erqoudv-shard-00-00.3glvbwk.mongodb.net:27017,ac-erqoudv-shard-00-01.3glvbwk.mongodb.net:27017,ac-erqoudv-shard-00-02.3glvbwk.mongodb.net:27017/slowed_studio?ssl=true&replicaSet=atlas-4qllj7-shard-0&authSource=admin&retryWrites=true&w=majority';

mongoose.connect(MONGO_URI, { family: 4 })
  .then(() => console.log('✅ Connecté avec succès à MongoDB Atlas (slowed_studio)'))
  .catch((err) => console.error('❌ Erreur de connexion MongoDB Atlas :', err.message));

// Routes API pour les Presets
app.get('/api/presets', async (req, res) => {
  try {
    const presets = await Preset.find().sort({ createdAt: -1 });
    res.json(presets);
  } catch (error) {
    console.error('Erreur lors de la récupération des presets :', error.message);
    res.status(500).json({ error: 'Erreur lors de la récupération des presets.' });
  }
});

app.post('/api/presets', async (req, res) => {
  try {
    const { name, speed, pitch, reverb, bassBoost } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Le nom du preset est requis.' });
    }

    const newPreset = new Preset({
      name: name.trim(),
      speed: parseFloat(speed) || 0.85,
      pitch: parseFloat(pitch) || parseFloat(speed) || 0.85,
      reverb: parseFloat(reverb) || 0.5,
      bassBoost: parseFloat(bassBoost) || 0
    });

    const savedPreset = await newPreset.save();
    res.status(201).json(savedPreset);
  } catch (error) {
    console.error('Erreur lors de la création du preset :', error.message);
    res.status(500).json({ error: 'Erreur lors de la création du preset.' });
  }
});

app.delete('/api/presets/:id', async (req, res) => {
  try {
    const deleted = await Preset.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Preset non trouvé.' });
    }
    res.json({ message: 'Preset supprimé avec succès.' });
  } catch (error) {
    console.error('Erreur lors de la suppression du preset :', error.message);
    res.status(500).json({ error: 'Erreur lors de la suppression du preset.' });
  }
});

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

// Fonction utilitaire pour chaîner les filtres atempo de FFmpeg (limités entre 0.5 et 2.0 par défaut)
function getAtempoFilter(tempo) {
    const filters = [];
    let currentTempo = tempo;
    while (currentTempo < 0.5) {
        filters.push('atempo=0.5');
        currentTempo /= 0.5;
    }
    while (currentTempo > 2.0) {
        filters.push('atempo=2.0');
        currentTempo /= 2.0;
    }
    if (currentTempo !== 1.0) {
        filters.push(`atempo=${currentTempo.toFixed(4)}`);
    }
    return filters.join(',');
}

app.post('/api/process', upload.single('audiofile'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Aucun fichier reçu.' });
    }

    const speed = parseFloat(req.body.speed) || 0.85;
    const pitch = parseFloat(req.body.pitch) || speed; // Rétrocompatibilité : utilise speed par défaut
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

    console.log(`Lancement du traitement pour : ${req.file.originalname} (${format.toUpperCase()}) | Vitesse: ${speed} | Pitch: ${pitch}`);

    // Configuration des filtres audio FFmpeg
    // 1. asetrate: modifie le pitch et le tempo ensemble (on assume une base standard de 44100Hz)
    // 2. aresample: remet le fichier à un format standard pour les lecteurs
    // 3. atempo: corrige le tempo pour qu'il soit indépendant du pitch (vitesse finale voulue = speed)
    // 4. bass: égaliseur étagère (shelf) pour booster les basses si activé
    // 5. aecho: applique la réverbération
    // 6. alimiter: limiteur de crête pour éviter la distorsion par saturation (clipping)
    const audioFilters = [
        `asetrate=44100*${pitch}`,
        `aresample=44100`
    ];

    const tempoFactor = speed / pitch;
    const atempoFilter = getAtempoFilter(tempoFactor);
    if (atempoFilter) {
        audioFilters.push(atempoFilter);
    }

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

            // 1. Supprimer immédiatement le fichier source (upload temporaire)
            fs.unlink(inputPath, (unlinkErr) => {
                if (unlinkErr) console.error('Erreur suppression fichier source :', unlinkErr.message);
                else console.log(`Fichier source supprimé : ${inputPath}`);
            });

            // 2. Renvoyer l'URL du fichier final au frontend
            res.json({
                message: 'Effet appliqué avec succès !',
                fileUrl: `http://localhost:${PORT}/processed/${outputFilename}`
            });

            // 3. Nettoyage différé du fichier traité (5 minutes après sa génération)
            // Laisse le temps à l'utilisateur de le télécharger avant suppression
            const CLEANUP_DELAY_MS = 5 * 60 * 1000;
            setTimeout(() => {
                fs.unlink(outputPath, (unlinkErr) => {
                    if (unlinkErr && unlinkErr.code !== 'ENOENT') {
                        console.error('Erreur suppression fichier traité :', unlinkErr.message);
                    } else if (!unlinkErr) {
                        console.log(`Fichier traité auto-supprimé après délai : ${outputFilename}`);
                    }
                });
            }, CLEANUP_DELAY_MS);
        })
        .on('error', (err) => {
            console.error('Erreur FFmpeg :', err.message);
            res.status(500).json({ error: 'Erreur lors du traitement audio.' });

            // Nettoyage du fichier source même en cas d'erreur FFmpeg
            fs.unlink(inputPath, (unlinkErr) => {
                if (unlinkErr && unlinkErr.code !== 'ENOENT') {
                    console.error('Erreur suppression fichier source (post-erreur) :', unlinkErr.message);
                } else {
                    console.log(`Fichier source nettoyé suite à une erreur FFmpeg.`);
                }
            });
        })
        .save(outputPath);
});

app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
});