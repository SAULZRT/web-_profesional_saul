const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '../frontend')));

const WEBHOOK_URL = process.env.WEBHOOK_URL;
const WEBHOOK_TODO = process.env.WEBHOOK_TODO;

app.post('/api/proposal', async (req, res) => {
  try {
    const { projectName, projectDescription, projectEmail, projectContact } = req.body;

    if (!projectName || !projectDescription || !projectEmail) {
      return res.status(400).json({ error: 'Datos incompletos' });
    }

    const timestamp = new Date().toLocaleString('es-ES', { 
      timeZone: 'Europe/Madrid',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [{
          title: '💡 Nueva Propuesta de Proyecto',
          description: projectDescription,
          color: 0x00ff64,
          fields: [
            { name: '📋 Nombre del Proyecto', value: projectName, inline: true },
            { name: '📧 Email', value: projectEmail, inline: true },
            { name: '👤 Contacto', value: projectContact || 'No proporcionado', inline: true },
            { name: '📝 Descripción', value: projectDescription, inline: false }
          ],
          footer: { text: `DarKlinca Services | ${timestamp}` }
        }]
      })
    });

    if (!response.ok) throw new Error('Discord error');
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al enviar' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Datos incompletos' });
    }

    const timestamp = new Date().toLocaleString('es-ES', { 
      timeZone: 'Europe/Madrid',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [{
          title: '📨 Nuevo Mensaje de Contacto',
          description: message,
          color: 0x00ffff,
          fields: [
            { name: '👤 Nombre', value: name, inline: true },
            { name: '📧 Email', value: email, inline: true },
            { name: '📱 Teléfono', value: phone || 'No proporcionado', inline: true },
            { name: '💬 Mensaje', value: message, inline: false }
          ],
          footer: { text: `DarKlinca Services | ${timestamp}` }
        }]
      })
    });

    if (!response.ok) throw new Error('Discord error');
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al enviar' });
  }
});

app.post('/api/todo', async (req, res) => {
  try {
    const { title, category, priority } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Título requerido' });
    }

    const timestamp = new Date().toLocaleString('es-ES', { 
      timeZone: 'Europe/Madrid',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    const priorityColors = { 'Alta': 0xff0000, 'Media': 0xffff00, 'Baja': 0x00ff00 };

    const response = await fetch(WEBHOOK_TODO, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [{
          title: '📋 Nueva Tarea Agregada',
          description: title,
          color: priorityColors[priority] || 0xffff00,
          fields: [
            { name: '📂 Categoría', value: category || 'Personal', inline: true },
            { name: '⚡ Prioridad', value: priority || 'Media', inline: true },
            { name: '⏰ Hora', value: timestamp, inline: false }
          ]
        }]
      })
    });

    if (!response.ok) throw new Error('Discord error');
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al enviar' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✓ Servidor corriendo en puerto ${PORT}`);
});
