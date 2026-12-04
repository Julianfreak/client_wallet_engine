import { useState, useEffect } from 'react';
import { deleteProfile, getProfile, updateProfile } from '../services/api';

export default function ProfileView({ onAccountDeleted }) {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getProfile()
      .then((data) => {
        if (data.email) setEmail(data.email);
      })
      .catch((err) => setError(err.message));
  }, []);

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

      await updateProfile(payload);
      setMessage('¡Perfil y credenciales actualizados con éxito!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('¿Estás seguro de eliminar tu cuenta? Esta acción no se puede deshacer.')) return;

    try {
      await deleteProfile();
      onAccountDeleted();
    } catch (err) {
      setError(err.message);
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