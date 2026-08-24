import React, { useState, useEffect } from 'react';

export default function ProfileView() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Cargar datos actuales del perfil
    fetch('http://localhost:8082/profile', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(res => res.json())
      .then(data => {
        if (data.email) setEmail(data.email);
      })
      .catch(err => console.error("Error al cargar perfil:", err));
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const res = await fetch('http://localhost:8082/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage('¡Perfil actualizado con éxito!');
      } else {
        setError(data.error || 'No se pudo actualizar');
      }
    } catch (err) {
      setError('Error de conexión al servidor');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('¿Estás seguro de eliminar tu cuenta? Esta acción no se puede deshacer.')) return;

    try {
      const res = await fetch('http://localhost:8082/profile', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        localStorage.removeItem('token');
        window.location.reload(); // Recarga para volver al login
      } else {
        alert('Error al eliminar la cuenta');
      }
    } catch (err) {
      alert('Error de red al eliminar');
    }
  };

  return (
    <div className="bg-gray-800 border border-gray-700 p-8 rounded-xl shadow-lg max-w-lg mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-white">Configuración de Cuenta</h2>

      {message && <div className="p-3 bg-green-600/20 border border-green-500 text-green-400 rounded-lg text-sm">{message}</div>}
      {error && <div className="p-3 bg-red-600/20 border border-red-500 text-red-400 rounded-lg text-sm">{error}</div>}

      <form onSubmit={handleUpdate} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Correo Electrónico:</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500"
            required
          />
        </div>
        <button 
          type="submit" 
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium p-3 rounded-lg transition-colors"
        >
          Guardar Cambios
        </button>
      </form>

      <div className="pt-6 border-t border-gray-700">
        <h3 className="text-red-400 font-semibold mb-2">Zona de Peligro</h3>
        <p className="text-sm text-gray-400 mb-4">Eliminar tu cuenta borrará todos tus registros y accesos de forma permanente.</p>
        <button 
          type="button" 
          onClick={handleDelete}
          className="w-full bg-red-600/20 border border-red-500/30 hover:bg-red-600 text-red-400 hover:text-white font-medium p-3 rounded-lg transition-colors"
        >
          Eliminar Cuenta Permanentemente
        </button>
      </div>
    </div>
  );
}