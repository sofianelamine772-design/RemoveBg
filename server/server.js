const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { removeBackground } = require('@imgly/background-removal-node');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 3001;

// Configuration
app.use(cors());
app.use(express.json());

// Stockage temporaire des uploads
const upload = multer({
    limits: { fileSize: 20 * 1024 * 1024 }, // 20MB max
    storage: multer.memoryStorage()
});

// Endpoint de santé
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'API de détourage active' });
});

// Endpoint principal de détourage
app.post('/remove-bg', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Aucune image fournie' });
        }

        console.log(`[API] Traitement d'une image : ${req.file.originalname} (${req.file.size} octets)`);

        // Traitement par l'IA haute qualité
        const blob = await removeBackground(req.file.buffer, {
            output: {
                format: 'image/png',
                quality: 1.0
            }
        });

        // Conversion du blob en buffer pour l'envoyer via Express
        const arrayBuffer = await blob.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Envoi de l'image traitée
        res.set('Content-Type', 'image/png');
        res.set('Content-Disposition', 'attachment; filename="removed-bg.png"');
        res.send(buffer);

    } catch (error) {
        console.error('[API ERROR]', error);
        res.status(500).json({
            error: 'Erreur lors du détourage',
            details: error.message
        });
    }
});

// Lancement
app.listen(port, () => {
    console.log(`
  🚀 SERVER RUNNING
  -------------------------------
  API : http://localhost:${port}
  Health check : http://localhost:${port}/health
  -------------------------------
  `);
});
