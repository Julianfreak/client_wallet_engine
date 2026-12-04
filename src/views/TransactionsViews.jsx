import { useState, useEffect } from 'react';
import { createTransaction, getTransactions, getDashboardData, getAvailableAccounts } from '../services/api';
import { formatMinorUnits, parseAmountToMinorUnits } from '../utils/money';

export default function TransactionsView() {
  const [formData, setFormData] = useState({
    fromAccountId: '',
    toAccountId: '',
    amount: ''
  });
  
  const [transactions, setTransactions] = useState([]);
  const [destAccounts, setDestAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // 1. Obtenemos el dashboard para extraer la cuenta del usuario actual
        const dashboardData = await getDashboardData();
        let userAccountId = '';

        if (dashboardData && dashboardData.accounts && dashboardData.accounts.length > 0) {
          const primaryAccount = dashboardData.accounts[0];
          userAccountId = primaryAccount.id || primaryAccount.ID || '';

          setFormData(prev => ({
            ...prev,
            fromAccountId: userAccountId 
          }));
        }

        // 2. Cargamos transacciones y cuentas destino en paralelo
        const [txs, accounts] = await Promise.all([
          getTransactions(),
          getAvailableAccounts()
        ]);

        setTransactions(Array.isArray(txs) ? txs : []);

        // 3. Filtramos las cuentas destino excluyendo estrictamente la cuenta del usuario actual
        const validDestinations = (accounts || []).filter(acc => {
          const accId = acc.id || acc.ID;
          return accId !== userAccountId;
        });

        setDestAccounts(validDestinations);

      } catch (err) {
        console.error("Error al cargar los datos iniciales:", err);
        setFeedback({ type: 'error', message: 'No se pudo sincronizar la información del usuario.' });
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    const amountMinorUnits = parseAmountToMinorUnits(formData.amount);
    if (!amountMinorUnits) {
      setFeedback({ type: 'error', message: 'Ingresa un monto positivo con máximo dos decimales.' });
      return;
    }

    if (!formData.fromAccountId) {
      setFeedback({ type: 'error', message: 'No se ha detectado la cuenta de origen del usuario.' });
      return;
    }

    setLoading(true);

    try {
      await createTransaction({
        from_account_id: formData.fromAccountId,
        to_account_id: formData.toAccountId,
        amount_minor_units: amountMinorUnits
      });

      setFeedback({ type: 'success', message: '¡Transferencia procesada con éxito!' });
      setFormData(prev => ({ ...prev, amount: '', toAccountId: '' }));
      
      const data = await getTransactions();
      setTransactions(data || []);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-6">
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg">
        <h2 className="text-xl font-bold text-white mb-4">Nueva Transferencia</h2>

        {feedback.message && (
          <div className={`p-3 rounded-lg text-sm mb-4 ${
            feedback.type === 'error' ? 'bg-red-500/10 border border-red-500 text-red-400' : 'bg-green-500/10 border border-green-500 text-green-400'
          }`}>
            {feedback.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Cuenta Origen (Tu Cuenta)</label>
              <input 
                type="text"
                name="fromAccountId"
                value={formData.fromAccountId} 
                readOnly
                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-gray-400 text-sm cursor-not-allowed font-mono"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Cuenta Destino</label>
              <select 
                name="toAccountId"
                value={formData.toAccountId} 
                onChange={handleChange}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white text-sm"
                required
              >
                <option value="">Selecciona un destinatario</option>
                {destAccounts.map((acc) => {
                  const id = acc.id || acc.ID;
                  const owner = acc.owner || acc.Owner;
                  return (
                    <option key={id} value={id}>
                      {owner} ({id})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Monto (COP)</label>
            <input
              type="text"
              inputMode="decimal"
              maxLength={20}
              name="amount"
              placeholder="0,00"
              value={formData.amount}
              onChange={handleChange}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white text-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || !formData.fromAccountId}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Procesando...' : 'Confirmar Transferencia'}
          </button>
        </form>
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg">
        <h2 className="text-xl font-bold text-white mb-4">Historial de Movimientos</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-gray-900 text-gray-400 uppercase text-xs">
              <tr>
                <th className="p-3">ID Origen</th>
                <th className="p-3">ID Destino</th>
                <th className="p-3">Monto</th>
                <th className="p-3">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {transactions.length > 0 ? (
                transactions.map((tx, index) => (
                  <tr key={index} className="hover:bg-gray-750">
                    <td className="p-3 font-mono text-white">{tx.from_account_id || tx.FromAccountID}</td>
                    <td className="p-3 font-mono text-white">{tx.to_account_id || tx.ToAccountID}</td>
                    <td className="p-3 text-green-400 font-semibold">{formatMinorUnits(tx.amount ?? tx.Amount ?? '0')}</td>
                    <td className="p-3 text-gray-400">{tx.created_at || tx.CreatedAt || 'Reciente'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-gray-500">No hay transacciones registradas aún.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}