import db from '@/infrastructure/db/sqlite';
import FinanceDashboard, { Transaction, FinGoal } from '@/components/FinanceDashboard';
import { auth } from '@/auth';
import { getDictionary } from '@/i18n/server';

async function getData(userId: string) {
  const transactions = await db.prepare('SELECT id, type, amount, category, description, date FROM finance_transactions WHERE user_id = ? ORDER BY date DESC, created_at DESC').all(userId) as Transaction[];
  const goals = await db.prepare('SELECT id, name, target_amount, current_amount, color FROM finance_goals WHERE user_id = ? ORDER BY created_at ASC').all(userId) as FinGoal[];
  const budgets = await db.prepare('SELECT id, category, month, amount FROM finance_budgets WHERE user_id = ?').all(userId) as any[];
  
  return { transactions, goals, budgets };
}

export default async function FinanzasPage() {
  const session = await auth();
  const userId = (session?.user as any)?.id;

  if (!userId) return null;

  const { transactions, goals, budgets } = await getData(userId);

  const { t } = await getDictionary();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <header>
        <h1 className="page-title" style={{ fontSize: '3rem', fontWeight: 800 }}>{t('finanzas.title')}</h1>
        <p className="page-subtitle">{t('finanzas.subtitle')}</p>
      </header>

      <FinanceDashboard transactions={transactions} goals={goals} budgets={budgets} />
    </div>
  );
}
