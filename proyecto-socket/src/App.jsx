import { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import './App.css'

function App() {
  const [mensajes, setMensajes] = useState([]);
  const [usuario, setUsuario] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [conectado , setConectado] = useState(false);
  const socketRef = useRef(null);
  const chatEndRef = useRef(null);
  
  //CONECTAMOS A SOCKET IO
  useEffect(() => {
    socketRef.current = io('http://192.168.1.74:3000');


    socketRef.current.on('connect', () => {
      console.log('Conectado al servidor');
      setConectado(true);
    });

    socketRef.current.on('mensajes previos', (msgs) => {
      setMensajes(msgs);
    });

    socketRef.current.on('chat message', (msg) => {
      setMensajes(prev => [...prev, msg]);
    })

    socketRef.current.on('disconnect', () => {
      console.log('Desconectado del servidor');
      setConectado(false);
    })

    return () => {
      socketRef.current.disconnect();
    };

  }, []);


  const enviarMensaje = (e) => {
    e.preventDefault();

    if(mensaje.trim() && conectado){
      socketRef.current.emit('chat message', {
        usuario: usuario,
        mensaje
      });
      setMensaje('');
    }
};

return(

<div className='container'>
  <div className='chat-wrapper'>
    <div className='header'>
      <h1>CHAT EN VIVO</h1>
      <div className={`status ${conectado ? 'conectado' : 'desconectado'}`}>
          {conectado ? '🟢 Conectado' : '🔴 Desconectado'}
      </div>
    </div>
    

    <div className='chat-box'>
      { mensajes.map((msg, index) => (
        <div key={index} className='mensaje'>
          <span className='usuario'>{msg.usuario}</span>
          <p className='texto'>{msg.mensaje}</p>
        </div>
      ))}
    </div>

    <form onSubmit={enviarMensaje} className='input-area'>
      <div className='input-group'>
        <input
          type="text"
          placeholder='Tu nombre...'
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          disabled={!conectado}
          className='input'
        />
        <input
          type='text'
          placeholder='Escribe aqui tu mensaje'
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          disabled={!conectado}
          className='input input-mensaje' 
        />
        <button type='submit' disabled={!conectado} className='btn'>
          Enviar
        </button>
      </div>
    </form>
  </div>
</div>

)}

export default App;