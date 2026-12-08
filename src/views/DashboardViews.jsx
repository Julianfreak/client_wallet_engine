import { useState, useEffect } from 'react';
import { getDashboardData } from '../services/api';
import { formatMinorUnits } from '../utils/money';

export default function DashboardView() {
  const [balance, setBalance] = useState('0');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadData() {
      setLoading(true);
      setError('');

      try {
        // Obtenemos los datos del dashboard (que ya traen 'accounts' y 'transactions')
        const dashboardData = await getDashboardData();
        if (!isCurrent) return;

        // 1. Extraemos la primera cuenta del arreglo para sacar su Balance real
        const primaryAccount = dashboardData.accounts && dashboardData.accounts.length > 0 
          ? dashboardData.accounts[0] 
          : null;

        const currentBalance = primaryAccount?.balance ?? primaryAccount?.Balance ?? '0';

        // 2. Actualizamos los estados
        setBalance(currentBalance);
        setTransactions(Array.isArray(dashboardData.transactions) ? dashboardData.transactions : []);
      } catch {
        if (isCurrent) setError('No se pudo cargar la información de tu cuenta. Inténtalo de nuevo.');
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    loadData();
    return () => {
      isCurrent = false;
    };
  }, [retryCount]);

  if (loading) {
    return <div role="status" aria-live="polite" className="text-gray-400 text-center py-10">Cargando información financiera...</div>;
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-white">Resumen de Cuenta</h2>
        <div role="alert" className="rounded-lg border border-red-500 bg-red-500/10 p-4 text-sm text-red-300">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-3 rounded-md border border-red-400/50 px-3 py-2 font-medium text-white transition-colors hover:bg-red-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Resumen de Cuenta</h2>

      {/* Tarjeta de Saldo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg">
          <p className="text-sm text-gray-400">Saldo Disponible</p>
          <p className="text-3xl font-extrabold text-white mt-2">
            {formatMinorUnits(balance)}
          </p>
        </div>
      </div>

      {/* Historial de Movimientos Recientes */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-white mb-4">Últimos Movimientos</h3>
        
        {transactions.length === 0 ? (
          <p className="text-gray-400 text-sm">Aún no registras movimientos en tu billetera.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="border-b border-gray-700 text-xs uppercase text-gray-400">
                <tr>
                  <th className="py-3 px-4">Tipo</th>
                  <th className="py-3 px-4">Descripción</th>
                  <th className="py-3 px-4">Monto</th>
                  <th className="py-3 px-4">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx, index) => {
                  // Manejo seguro de propiedades por si vienen en minúscula o mayúscula desde Go
                  const txType = tx.type || tx.Type || 'transfer';
                  const txDesc = tx.description || tx.Description || 'Sin descripción';
                  const txAmount = tx.amount ?? tx.Amount ?? '0';
                  const txDate = tx.created_at || tx.CreatedAt;

                  return (
                    <tr key={index} className="border-b border-gray-700/50 hover:bg-gray-700/20">
                      <td className="py-3 px-4 font-medium text-white capitalize">{txType}</td>
                      <td className="py-3 px-4">{txDesc}</td>
                      <td className={`py-3 px-4 font-semibold ${txType === 'deposit' ? 'text-green-400' : 'text-red-400'}`}>
                        {txType === 'deposit' ? '+' : '-'}{formatMinorUnits(txAmount)}
                      </td>
                      <td className="py-3 px-4 text-gray-400">{txDate ? new Date(txDate).toLocaleDateString() : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}