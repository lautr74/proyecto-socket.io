//IMPORTACIONES

import express from 'express';
import path from 'path';
import morgan from 'morgan';
import Database from 'better-sqlite3';
import { Server } from 'socket.io'
import { createServer } from 'http'


//BASE DE DATOS
const db = new Database('chat.db');

//CREANDO TABLAS 
db.exec(`
    CREATE TABLE IF NOT EXISTS mensajes(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario TEXT NOT NULL,
        mensaje TEXT NOT NULL
    )
`)
 
const insertMensage = db.prepare('INSERT INTO mensajes (usuario, mensaje) VALUES(?,?)');
const obtenerMensajes = db.prepare('SELECT * FROM mensajes ORDER BY id ASC LIMIT 50');





//SERVIDOR HTTP
const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { 
    origin: "*",  // ← El puerto de tu Vite
    methods: ["GET", "POST"]
  }
});


//MIDDLEWARE
const port = process.env.PORT || 3000;
app.use(morgan('dev'))
app.use(express.static('public'));


//SOCKET IO
io.on('connection', (socket) => {
    console.log('nuevo usuario conectado', socket.id);

    //monstrar mensajes previos
    const mensajes = obtenerMensajes.all();
    console.log(mensajes);
    socket.emit('mensajes previos', mensajes);

    socket.on('chat message', (data) => {
        const info = insertMensage.run(data.usuario, data.mensaje);
        const mensajeNuevo = {
            id: info.lastInsertRowid,
            usuario: data.usuario,
            mensaje: data.mensaje
        }
        io.emit('chat message', mensajeNuevo)
    })

    socket.on('disconnect', () => {
        console.log('usuario desconectado');
    })
})



server.listen(port, () => {
    console.log(`Servidor escuchando en el puerto ${port}`)
})