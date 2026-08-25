import React, { useState, useEffect } from 'react';

export default function ProfileView() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Usamos 'jwt_token' que es la clave correcta donde se guarda al hacer login
  const token = localStorage.getItem('jwt_token');

  useEffect(() => {
    fetch('http://localhost:8082/profile', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(data => {
        if (data.email) setEmail(data.email);
      })
      .catch(err => console.error("Error al cargar perfil:", err));
  }, [token]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (newPassword && newPassword !== confirmPassword) {
      setError('Las nuevas contraseñas no coinciden.');
      return;
    }

    try {
      const payload = { email };
      if (newPassword) {
        payload.new_password = newPassword;
      }

      const res = await fetch('http://localhost:8082/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        setMessage('¡Perfil y credenciales actualizados con éxito!');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setError(data.error || 'No se pudo actualizar el perfil');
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
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        localStorage.removeItem('jwt_token');
        window.location.reload();
      } else {
        alert('Error al eliminar la cuenta');
      }
    } catch (err) {
      alert('Error de red al eliminar');
    }
  };

  return (
    <div className="bg-gray-800 border border-gray-700 p-8 rounded-xl shadow-lg max-w-lg mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-white">Configuración y Seguridad de Cuenta</h2>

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

        <div className="pt-2 border-t border-gray-700">
          <h3 className="text-sm font-semibold text-gray-300 mb-2">Cambiar Contraseña (Opcional)</h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Nueva Contraseña:</label>
              <input 
                type="password" 
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Dejar en blanco para no cambiar"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Confirmar Nueva Contraseña:</label>
              <input 
                type="password" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite la nueva contraseña"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 text-sm"
              />
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium p-3 rounded-lg transition-colors mt-4"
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